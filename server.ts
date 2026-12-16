import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ZipArchive } from 'archiver';
import { GoogleGenAI, Type } from '@google/genai';
import {
  BLOG_POSTS,
  BUSINESS_INFO,
  FAQ_PAGE_ITEMS,
  findRedirectTarget,
  getRouteSeoMeta,
  normalizePathname,
  REDIRECT_RULES,
  SERVICES,
} from './src/data/siteData.ts';
import { LOCATIONS } from './src/data/locationsData.ts';
import {
  BRAND_PROFILES,
  type BrandContext,
  normalizeBrandEdition,
  resolveBrandFromHost,
} from './src/lib/brandConfig.ts';
import {
  resolveCrmSiteFromBrand,
  sendBookingToCrmIntake,
} from './src/lib/crmIntake.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Google Business Profile link for Tidyups Cleaning Service Inc., Edmonton, AB
const FALLBACK_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/EyW8hc4kkFQ2CeVg8';

// Clearly marked Place ID config for "Tidyups Cleaning Service Inc, Edmonton, AB".
// Set GOOGLE_PLACE_ID in environment secrets (do not guess or hardcode an unverified Place ID).
const GOOGLE_PLACE_ID_CONFIG = (process.env.GOOGLE_PLACE_ID || '').trim();

const REVIEWS_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CachedGoogleReview {
  authorFirstName: string;
  authorUri?: string;
  rating: number;
  relativePublishTimeDescription: string;
  text: string;
  publishTime?: string;
  googleMapsUri?: string;
}

interface GoogleReviewsPayload {
  configured: boolean;
  status: 'live' | 'fallback';
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string;
  reviews: CachedGoogleReview[];
  fetchedAt: string;
  cachedUntil: string;
  message?: string;
}

interface PlacesApiReviewRaw {
  rating?: unknown;
  relativePublishTimeDescription?: unknown;
  publishTime?: unknown;
  googleMapsUri?: unknown;
  text?: { text?: unknown } | null;
  originalText?: { text?: unknown } | null;
  authorAttribution?: {
    displayName?: unknown;
    uri?: unknown;
  } | null;
}

interface PlacesApiDetailsResponse {
  rating?: unknown;
  userRatingCount?: unknown;
  googleMapsUri?: unknown;
  reviews?: PlacesApiReviewRaw[];
}

let reviewsCache: {
  cacheKey: string;
  expiresAt: number;
  payload: GoogleReviewsPayload;
} | null = null;
let lastReviewsConfigLogKey = '';

function sanitizeExternalHttpUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function extractReviewerFirstName(displayName: unknown): string {
  if (typeof displayName !== 'string') return 'Google Reviewer';
  const cleaned = displayName.trim();
  if (!cleaned) return 'Google Reviewer';
  const firstToken = cleaned.split(/\s+/)[0];
  return firstToken || cleaned;
}

function buildFallbackReviewsPayload(reason: string): GoogleReviewsPayload {
  const now = new Date();
  return {
    configured: false,
    status: 'fallback',
    rating: null,
    userRatingCount: null,
    googleMapsUri: FALLBACK_GOOGLE_MAPS_URL,
    reviews: [],
    fetchedAt: now.toISOString(),
    cachedUntil: now.toISOString(),
    message: reason,
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isKnownTidyupsHost(host: string): boolean {
  const clean = (host || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  return (
    clean === 'tidyups.ca' ||
    clean.endsWith('.tidyups.ca') ||
    clean === 'tidyupscleaning.com' ||
    clean.endsWith('.tidyupscleaning.com') ||
    clean === '833tidyups.com' ||
    clean === 'www.833tidyups.com'
  );
}

function getRequestBrandContext(req: express.Request): BrandContext {
  const forwardedHost =
    typeof req.headers['x-forwarded-host'] === 'string'
      ? req.headers['x-forwarded-host']
      : Array.isArray(req.headers['x-forwarded-host'])
        ? req.headers['x-forwarded-host'][0]
        : undefined;
  const rawHost = forwardedHost || req.headers.host || '';
  const envEdition = process.env.BRAND_EDITION || process.env.VITE_BRAND_EDITION;
  if (isKnownTidyupsHost(rawHost)) {
    return resolveBrandFromHost(rawHost, envEdition);
  }

  for (const headerVal of [req.headers.origin, req.headers.referer]) {
    if (typeof headerVal === 'string' && headerVal.trim()) {
      try {
        const parsedHost = new URL(headerVal).host;
        if (isKnownTidyupsHost(parsedHost)) {
          return resolveBrandFromHost(parsedHost, envEdition);
        }
      } catch {
        // ignore malformed header URLs
      }
    }
  }

  return resolveBrandFromHost(rawHost, envEdition);
}

function rewriteStaticHtmlForTidyupsCa(html: string): string {
  const ca = BRAND_PROFILES['tidyups.ca'];
  return html
    .replace(/https:\/\/tidyupscleaning\.com/g, ca.primaryDomain)
    .replace(/https:\/\/833tidyups\.com\//g, `${ca.secondaryDomain}/`)
    .replace(/https:\/\/833tidyups\.com/g, ca.secondaryDomain)
    .replace(/https:\/\/app\.tidyupscleaning\.com\/booking/g, ca.bookingPortalUrl)
    .replace(/https:\/\/app\.tidyupscleaning\.com/g, ca.appDomain)
    .replace(/support@tidyupscleaning\.com/g, ca.supportEmail)
    .replace(/booking@tidyupscleaning\.com/g, ca.bookingEmail);
}

function injectRouteSeo(html: string, pathname: string, brandCtx: BrandContext): string {
  const normalizedInput = normalizePathname(pathname);
  const effectivePath =
    normalizedInput === '/' && brandCtx.role === 'app'
      ? '/booking'
      : normalizedInput === '/' && brandCtx.role === 'hub'
        ? '/owner'
        : normalizedInput;

  const meta = getRouteSeoMeta(effectivePath, brandCtx.edition);
  const canonicalOrigin =
    brandCtx.role === 'app' && effectivePath === '/booking'
      ? brandCtx.profile.appDomain
      : brandCtx.profile.primaryDomain;
  const canonicalUrl = `${canonicalOrigin}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`;
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const shouldNoIndex = brandCtx.isNoIndex || effectivePath === '/owner';

  let out = brandCtx.edition === 'tidyups.ca' ? rewriteStaticHtmlForTidyupsCa(html) : html;

  out = out
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${meta.ogType}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );

  if (effectivePath === '/faq') {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_PAGE_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };
    const jsonLd = JSON.stringify(faqSchema).replace(/</g, '\\u003c');
    out = out.replace(
      /<\/head>/i,
      `    <script id="faqpage-jsonld" type="application/ld+json">${jsonLd}</script>\n  </head>`
    );
  }

  if (shouldNoIndex && !/<meta\s+name="robots"/i.test(out)) {
    out = out.replace(
      /<\/head>/i,
      '    <meta name="robots" content="noindex, nofollow" />\n  </head>'
    );
  }

  return out;
}

function buildTidyupsCaCloudBuildYaml(): string {
  return `# Google Cloud Build configuration for the independent tidyups.ca edition
# Serves tidyups.ca, app.tidyups.ca, pre.tidyups.ca, and hub.tidyups.ca from Cloud Run
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '--build-arg'
      - 'VITE_BRAND_EDITION=tidyups.ca'
      - '-t'
      - 'gcr.io/$PROJECT_ID/tidyups-ca-web:$COMMIT_SHA'
      - '-t'
      - 'gcr.io/$PROJECT_ID/tidyups-ca-web:latest'
      - '.'

  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/tidyups-ca-web:$COMMIT_SHA'

  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'tidyups-ca-web'
      - '--image'
      - 'gcr.io/$PROJECT_ID/tidyups-ca-web:$COMMIT_SHA'
      - '--region'
      - 'us-east1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'
      - '--set-env-vars'
      - 'NODE_ENV=production,BRAND_EDITION=tidyups.ca,VITE_BRAND_EDITION=tidyups.ca'

images:
  - 'gcr.io/$PROJECT_ID/tidyups-ca-web:$COMMIT_SHA'
  - 'gcr.io/$PROJECT_ID/tidyups-ca-web:latest'
`;
}

function buildTidyupsCaDeployGuide(): string {
  return `# Tidyups.ca — Standalone Google Cloud Run Deployment Guide

This standalone package is pre-configured exclusively for **tidyups.ca** and is completely decoupled from \`tidyupscleaning.com\` and \`833tidyups.com\`.

## Automatic Google Cloud Subdomain Routing

Point your existing Google Cloud Run domain mappings to this single \`tidyups-ca-web\` service (or separate Cloud Run services running this exact image):

| Mapped Domain | Automatic Behavior | Search Indexing |
|---|---|---|
| \`https://tidyups.ca\` (and \`www.tidyups.ca\`) | Full marketing website, 16 services, 10 locations, blog, contact, support, legal | Indexable (\`canonical: https://tidyups.ca/...\`) |
| \`https://app.tidyups.ca\` | Opens the bright Voice-Active & Text Booking App directly at \`/\` | Indexable (\`canonical: https://app.tidyups.ca/booking\`) |
| \`https://pre.tidyups.ca\` | Full staging preview site with top preview banner | Protected (\`X-Robots-Tag: noindex, nofollow\` + \`Disallow: /\`) |
| \`https://hub.tidyups.ca\` | Opens the authenticated Owner Hub, Drive & Sheets, private AI Estimator & ZIP exporter directly at \`/\` | Protected (\`X-Robots-Tag: noindex, nofollow\` + \`Disallow: /\`) |

## Quick Deploy to Google Cloud Run

\`\`\`bash
# 1. Authenticate & select your Cloud project
gcloud config set project bookmycleaning-tidyups-v001

# 2. Build & deploy directly from this unzipped folder
gcloud run deploy tidyups-ca-web \\
  --source . \\
  --region us-east1 \\
  --allow-unauthenticated \\
  --set-env-vars "NODE_ENV=production,BRAND_EDITION=tidyups.ca,VITE_BRAND_EDITION=tidyups.ca" \\
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest,VITE_GOOGLE_MAPS_API_KEY=VITE_GOOGLE_MAPS_API_KEY:latest"
\`\`\`

*(If you store \`GEMINI_API_KEY\` and \`VITE_GOOGLE_MAPS_API_KEY\` as Cloud Run environment variables instead of Secret Manager, pass them inside \`--set-env-vars\`.)*

## Required One-Time Google Cloud & Firebase Checklist

1. **Cloud Run Domain Mappings**: Confirm \`tidyups.ca\`, \`app.tidyups.ca\`, \`pre.tidyups.ca\`, and \`hub.tidyups.ca\` are mapped to \`tidyups-ca-web\` (Cloud Run automatically forwards the domain in \`Host\` / \`X-Forwarded-Host\`).
2. **Firebase Authentication → Settings → Authorized Domains**: Add:
   - \`tidyups.ca\`
   - \`app.tidyups.ca\`
   - \`pre.tidyups.ca\`
   - \`hub.tidyups.ca\`
3. **Google Cloud Console → APIs & Services → Credentials (Maps Browser Key)**: Add HTTP referrer restrictions for:
   - \`https://tidyups.ca/*\`
   - \`https://app.tidyups.ca/*\`
   - \`https://pre.tidyups.ca/*\`
   - \`https://hub.tidyups.ca/*\`
4. **Google OAuth Client (Owner Hub Drive/Sheets/Picker)**: Add \`https://hub.tidyups.ca\`, \`https://pre.tidyups.ca\`, and \`https://tidyups.ca\` to Authorized JavaScript Origins if you sign into Owner Hub on those custom domains.
`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // 0. Automatic noindex header for pre.tidyups.ca (staging) & hub.tidyups.ca (owner portal)
  app.use((req, res, next) => {
    const brandCtx = getRequestBrandContext(req);
    if (brandCtx.isNoIndex || req.path === '/owner') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // 1. Live HTTP 301 Permanent Redirect middleware for legacy WordPress slugs
  app.use((req, res, next) => {
    if (
      (req.method !== 'GET' && req.method !== 'HEAD') ||
      req.path.startsWith('/api/') ||
      req.path.startsWith('/src/') ||
      req.path.startsWith('/@') ||
      req.path.startsWith('/assets/') ||
      req.path.includes('.')
    ) {
      return next();
    }

    const queryIndex = req.originalUrl.indexOf('?');
    const querySuffix = queryIndex !== -1 ? req.originalUrl.slice(queryIndex) : '';

    // Normalize legacy WordPress trailing slashes (except root) via 301 while preserving query parameters
    if (req.path.length > 1 && req.path.endsWith('/')) {
      const stripped = req.path.replace(/\/+$/, '');
      const matched = findRedirectTarget(stripped);
      return res.redirect(301, `${matched ? matched.toPath : stripped}${querySuffix}`);
    }

    const matchedRule = findRedirectTarget(req.path);
    if (matchedRule) {
      return res.redirect(301, `${matchedRule.toPath}${querySuffix}`);
    }

    next();
  });

  // 2. Dynamic Host-Aware SEO sitemap.xml & robots.txt for Google Search Console
  app.get('/sitemap.xml', (req, res) => {
    const brandCtx = getRequestBrandContext(req);
    const baseDomain = brandCtx.profile.primaryDomain;
    const today = new Date().toISOString().split('T')[0];
    const urls = [
      { loc: `${baseDomain}/`, priority: '1.0', changefreq: 'weekly' },
      { loc: `${baseDomain}/booking`, priority: '0.95', changefreq: 'weekly' },
      ...(brandCtx.edition === 'tidyups.ca'
        ? [{ loc: `${brandCtx.profile.appDomain}/booking`, priority: '0.95', changefreq: 'weekly' }]
        : []),
      { loc: `${baseDomain}/services`, priority: '0.95', changefreq: 'weekly' },
      ...SERVICES.map((s) => ({
        loc: `${baseDomain}${s.slug}`,
        priority: '0.9',
        changefreq: 'monthly',
      })),
      { loc: `${baseDomain}/locations`, priority: '0.9', changefreq: 'weekly' },
      ...LOCATIONS.map((l) => ({
        loc: `${baseDomain}${l.slug}`,
        priority: '0.85',
        changefreq: 'monthly',
      })),
      { loc: `${baseDomain}/blog`, priority: '0.8', changefreq: 'weekly' },
      ...BLOG_POSTS.map((p) => ({
        loc: `${baseDomain}${p.slug}`,
        priority: '0.75',
        changefreq: 'monthly',
      })),
      { loc: `${baseDomain}/contact`, priority: '0.85', changefreq: 'monthly' },
      { loc: `${baseDomain}/reviews`, priority: '0.85', changefreq: 'daily' },
      { loc: `${baseDomain}/faq`, priority: '0.85', changefreq: 'monthly' },
      { loc: `${baseDomain}/support`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${baseDomain}/terms`, priority: '0.5', changefreq: 'yearly' },
      { loc: `${baseDomain}/privacy`, priority: '0.5', changefreq: 'yearly' },
      { loc: `${baseDomain}/data-deletion`, priority: '0.5', changefreq: 'yearly' },
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const brandCtx = getRequestBrandContext(req);
    if (brandCtx.isNoIndex) {
      return res
        .type('text/plain')
        .send(
          `# ${brandCtx.detectedHost || brandCtx.profile.previewHost} — non-indexed ${brandCtx.role} environment\nUser-agent: *\nDisallow: /\n`
        );
    }

    return res
      .type('text/plain')
      .send(
        `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /owner\n\nSitemap: ${brandCtx.profile.primaryDomain}/sitemap.xml\n`
      );
  });

  // 3. SEO Redirect Verification Endpoint
  app.post('/api/seo/test-redirect', (req, res) => {
    const rawInput = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawInput) {
      return res.status(400).json({ error: 'Please provide a URL or path to test.' });
    }

    let domain = 'tidyups.ca';
    let pathname = rawInput;

    try {
      if (rawInput.startsWith('http://') || rawInput.startsWith('https://')) {
        const parsed = new URL(rawInput);
        domain = parsed.hostname.replace(/^www\./, '').toLowerCase();
        pathname = parsed.pathname || '/';
      } else if (rawInput.toLowerCase().includes('833tidyups.com')) {
        domain = '833tidyups.com';
        pathname = rawInput.replace(/^.*833tidyups\.com/i, '') || '/';
      } else if (rawInput.toLowerCase().includes('tidyupscleaning.com')) {
        domain = 'tidyupscleaning.com';
        pathname = rawInput.replace(/^.*tidyupscleaning\.com/i, '') || '/';
      }
    } catch {
      pathname = rawInput.startsWith('/') ? rawInput : `/${rawInput}`;
    }

    const normalized = normalizePathname(pathname);

    if (domain === '833tidyups.com') {
      const exact833 = REDIRECT_RULES.find(
        (r) => r.sourceDomain === '833tidyups.com' && normalizePathname(r.fromPath) === normalized
      );
      if (exact833) {
        return res.json({
          input: rawInput,
          statusCode: 301,
          statusLabel: '301 Moved Permanently (Domain Consolidated)',
          resolvedTarget: exact833.toPath.startsWith('http')
            ? exact833.toPath
            : `${BUSINESS_INFO.primaryDomain}${exact833.toPath}`,
          linkEquityPreserved: '100% single-hop permanent transfer',
          explanation: exact833.notes,
        });
      }

      const matchedLegacy = findRedirectTarget(normalized);
      const finalPath = matchedLegacy ? matchedLegacy.toPath : normalized === '/' ? '/' : normalized;
      return res.json({
        input: rawInput,
        statusCode: 301,
        statusLabel: '301 Moved Permanently (833tidyups.com → tidyups.ca)',
        resolvedTarget: `${BUSINESS_INFO.primaryDomain}${finalPath}`,
        linkEquityPreserved: '100% single-hop permanent transfer',
        explanation:
          'Wildcard 301 domain rule forwards every legacy backlink directly to its canonical equivalent on tidyups.ca so ranking signals combine cleanly.',
      });
    }

    const legacyMatch = findRedirectTarget(normalized);
    if (legacyMatch) {
      return res.json({
        input: rawInput,
        statusCode: 301,
        statusLabel: '301 Moved Permanently (WordPress Legacy Slug)',
        resolvedTarget: `${BUSINESS_INFO.primaryDomain}${legacyMatch.toPath}`,
        linkEquityPreserved: '100% single-hop permanent transfer',
        explanation: legacyMatch.notes,
      });
    }

    const knownRoutes = new Set([
      '/',
      '/booking',
      '/contact',
      '/reviews',
      '/faq',
      '/support',
      '/privacy',
      '/terms',
      '/t&c',
      '/data-deletion',
      '/delete-data',
      '/services',
      '/locations',
      '/blog',
      '/seo-migration',
      '/owner',
      ...SERVICES.map((s) => normalizePathname(s.slug)),
      ...LOCATIONS.map((l) => normalizePathname(l.slug)),
      ...BLOG_POSTS.map((p) => normalizePathname(p.slug)),
    ]);

    if (knownRoutes.has(normalized)) {
      return res.json({
        input: rawInput,
        statusCode: 200,
        statusLabel: '200 OK (Direct Canonical Slug Match)',
        resolvedTarget: `${BUSINESS_INFO.primaryDomain}${normalized === '/' ? '/' : normalized}`,
        linkEquityPreserved: '100% direct match (zero redirect hop needed)',
        explanation:
          'Exact URL slug parity preserved from WordPress. Backlinks and search listings land directly on the updated page with matching canonical metadata.',
      });
    }

    return res.json({
      input: rawInput,
      statusCode: 404,
      statusLabel: 'Needs Custom 301 Mapping Before Launch',
      resolvedTarget: `${BUSINESS_INFO.primaryDomain}/`,
      linkEquityPreserved: 'Action required: add to redirects map',
      explanation:
        'This custom WordPress slug is not yet in the redirect map. Paste it into the AI Migration Assistant below to generate its exact 301 rule before switching DNS.',
    });
  });

  // 4. Gemini AI Cleaning Quote & Custom Room-by-Room Plan
  app.post('/api/ai/quote', async (req, res) => {
    try {
      const {
        propertyType = 'Detached Home',
        serviceType = 'Deep Cleaning',
        bedrooms = 3,
        bathrooms = 2,
        sqft = 1650,
        condition = 'Average buildup',
        frequency = 'One-time',
        hasPets = false,
        neighbourhood = 'Edmonton',
        notes = '',
        photoBase64,
        photoMimeType,
      } = req.body ?? {};

      const ai = getGeminiClient();

      const promptText = `You are the senior operations estimator for Tidyups Cleaning Service Inc. in Edmonton, Alberta, Canada.
Calculate a realistic, honest Edmonton CAD estimate and customized cleaning checklist for the following inquiry:
- Property Type: ${propertyType}
- Requested Service: ${serviceType}
- Bedrooms: ${bedrooms}
- Bathrooms: ${bathrooms}
- Approximate Size: ${sqft} sq ft
- Current Condition: ${condition}
- Frequency: ${frequency}
- Pets in Home: ${hasPets ? 'Yes (prioritize HEPA hair extraction & pet-safe biodegradable products)' : 'No'}
- Area: ${neighbourhood}, AB
- Special Notes: ${notes || 'None provided'}
${photoBase64 ? '- A room photo is attached. Inspect the photo carefully for surfaces, clutter, grease/mineral areas, and flooring type, and reflect your specific visual observations in photoObservation and the checklist.' : ''}

Pricing calibration for Edmonton, AB (CAD):
- Standard Upkeep: roughly $155–$290 depending on size (apply 10% savings note for bi-weekly, 15% for weekly)
- Deep Cleaning: roughly $245–$490 depending on size & condition
- Move-In / Move-Out Cleaning: roughly $295–$620 depending on size (includes inside oven, fridge, cabinets)
- Post-Construction: roughly $340–$780 depending on dust level & sq ft
- Commercial / Office: roughly $185–$520
- Airbnb Turnover: roughly $145–$260

Be concise, practical, and warm. Never invent fake discounts or exaggerate. Return structured JSON.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (
        typeof photoBase64 === 'string' &&
        photoBase64.length > 20 &&
        typeof photoMimeType === 'string' &&
        photoMimeType.startsWith('image/')
      ) {
        parts.push({
          inlineData: {
            mimeType: photoMimeType,
            data: photoBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedTier: { type: Type.STRING },
              recommendedServiceSlug: { type: Type.STRING },
              priceLowCad: { type: Type.INTEGER },
              priceHighCad: { type: Type.INTEGER },
              estimatedHours: { type: Type.STRING },
              recommendedCrewSize: { type: Type.INTEGER },
              frequencySavingsNote: { type: Type.STRING },
              photoObservation: { type: Type.STRING },
              ecoProductNote: { type: Type.STRING },
              roomChecklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    zone: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['zone', 'tasks'],
                },
              },
              proTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'recommendedTier',
              'recommendedServiceSlug',
              'priceLowCad',
              'priceHighCad',
              'estimatedHours',
              'recommendedCrewSize',
              'frequencySavingsNote',
              'ecoProductNote',
              'roomChecklist',
              'proTips',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to generate estimate right now.';
      console.error('[AI Quote Error]', message);
      return res.status(500).json({ error: message });
    }
  });

  // 5. Gemini AI WordPress Backlink & SEO Migration Assistant
  app.post('/api/ai/seo-audit', async (req, res) => {
    try {
      const urlsInput = typeof req.body?.urls === 'string' ? req.body.urls.trim() : '';
      const focusKeywords = typeof req.body?.keywords === 'string' ? req.body.keywords.trim() : '';

      if (!urlsInput) {
        return res
          .status(400)
          .json({ error: 'Please paste at least one WordPress URL, blog slug, or topic.' });
      }

      const ai = getGeminiClient();

      const canonicalCatalog = [
        ...SERVICES.map((s) => `${s.slug} (${s.name})`),
        ...LOCATIONS.map((l) => `${l.slug} (${l.city} Location Page)`),
        ...BLOG_POSTS.map((b) => `${b.slug} (${b.title})`),
        '/ (Homepage)',
        '/services (All 16 Services Directory)',
        '/locations (All Service Areas)',
        '/blog (Blog Archive)',
      ].join('\n');

      const prompt = `You are a technical SEO migration specialist helping Tidyups Cleaning Service Inc. (tidyups.ca in Edmonton, Alberta) migrate from WordPress to a modern fast web app WITHOUT losing a single backlink or ranking keyword.

Current canonical routes on the rebuilt site:
${canonicalCatalog}

Owner's pasted WordPress URLs / blog slugs / topics:
${urlsInput}

Target Edmonton keywords to protect (optional):
${focusKeywords || 'Edmonton house cleaning, move out cleaning Edmonton, deep cleaning Edmonton'}

Instructions:
1. For each pasted URL or topic (up to 8 entries), determine whether to KEEP the exact URL slug (200 OK parity) or apply a 301 permanent redirect to the best matching canonical route on tidyups.ca. Never recommend a 404 or redirect everything blindly to the homepage unless truly obsolete.
2. Provide an SEO-optimized meta title (50–60 chars), meta description (135–155 chars), and primary H1 for the highest-priority page or blog post.
3. Provide 3 high-intent Edmonton FAQ questions and answers ready for FAQPage JSON-LD schema.
4. Provide 4 concrete migration safety steps specific to launching tidyups.ca cleanly on Cloud Run without losing backlinks.

Return valid JSON only.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              redirectPlan: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    legacyUrl: { type: Type.STRING },
                    action: { type: Type.STRING },
                    targetPath: { type: Type.STRING },
                    preservedKeyword: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['legacyUrl', 'action', 'targetPath', 'preservedKeyword', 'reason'],
                },
              },
              recommendedSeoPackage: {
                type: Type.OBJECT,
                properties: {
                  metaTitle: { type: Type.STRING },
                  metaDescription: { type: Type.STRING },
                  recommendedH1: { type: Type.STRING },
                  internalLinks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['metaTitle', 'metaDescription', 'recommendedH1', 'internalLinks'],
              },
              faqSchemaItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                  required: ['question', 'answer'],
                },
              },
              launchSafeguards: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'summary',
              'redirectPlan',
              'recommendedSeoPackage',
              'faqSchemaItems',
              'launchSafeguards',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to generate SEO migration plan right now.';
      console.error('[AI SEO Audit Error]', message);
      return res.status(500).json({ error: message });
    }
  });

  // 5a. Public Google Maps Browser Key Config Endpoint (for runtime-injected env vars)
  app.get('/api/config/maps', (_req, res) => {
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.json({ apiKey });
  });

  // 5a-2. Server-Cached (24h) Live Google Business Reviews via Google Places API (New)
  // Note: Google Places API (New) Place Details returns up to 5 reviews sorted by relevance by Google.
  app.get('/api/reviews', async (_req, res) => {
    const apiKey = (process.env.GOOGLE_PLACES_API_KEY || '').trim();
    const placeId = (process.env.GOOGLE_PLACE_ID || GOOGLE_PLACE_ID_CONFIG || '').trim();

    if (!apiKey || !placeId) {
      const missing: string[] = [];
      if (!apiKey) missing.push('GOOGLE_PLACES_API_KEY');
      if (!placeId) missing.push('GOOGLE_PLACE_ID');
      const reason = `Missing server configuration: ${missing.join(' and ')}. Set in server environment secrets to enable live Google Business reviews.`;
      const logKey = `missing:${missing.join(',')}`;
      if (lastReviewsConfigLogKey !== logKey) {
        console.warn(`[Google Reviews] ${reason}`);
        lastReviewsConfigLogKey = logKey;
      }
      res.setHeader('Cache-Control', 'no-store');
      return res.json(buildFallbackReviewsPayload(reason));
    }

    const cacheKey = `${placeId}:${apiKey.slice(-6)}`;
    const nowMs = Date.now();
    if (reviewsCache && reviewsCache.cacheKey === cacheKey && nowMs < reviewsCache.expiresAt) {
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.json(reviewsCache.payload);
    }

    try {
      const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
      const upstreamRes = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri',
        },
      });

      if (!upstreamRes.ok) {
        const errText = await upstreamRes.text().catch(() => '');
        const reason = `Google Places API returned HTTP ${upstreamRes.status}.`;
        console.error(`[Google Reviews] ${reason}`, errText.slice(0, 300));
        // If we have previously cached live data, keep serving it instead of failing blank
        if (reviewsCache && reviewsCache.payload.status === 'live') {
          return res.json(reviewsCache.payload);
        }
        return res.json(buildFallbackReviewsPayload(reason));
      }

      const data = (await upstreamRes.json()) as PlacesApiDetailsResponse;
      const rating =
        typeof data.rating === 'number' && Number.isFinite(data.rating) ? data.rating : null;
      const userRatingCount =
        typeof data.userRatingCount === 'number' && Number.isFinite(data.userRatingCount)
          ? data.userRatingCount
          : null;
      const googleMapsUri =
        sanitizeExternalHttpUrl(data.googleMapsUri) || FALLBACK_GOOGLE_MAPS_URL;

      // Preserve the exact array and order returned by Google Places API (up to 5 reviews).
      // Never edit, shorten, filter, or reorder review entries.
      const rawReviews = Array.isArray(data.reviews) ? data.reviews : [];
      const mappedReviews: CachedGoogleReview[] = rawReviews.map((review) => {
        const fullText =
          typeof review.text?.text === 'string'
            ? review.text.text
            : typeof review.originalText?.text === 'string'
              ? review.originalText.text
              : '';
        const starRating =
          typeof review.rating === 'number' && Number.isFinite(review.rating)
            ? Math.max(1, Math.min(5, Math.round(review.rating)))
            : 5;
        return {
          authorFirstName: extractReviewerFirstName(review.authorAttribution?.displayName),
          authorUri: sanitizeExternalHttpUrl(review.authorAttribution?.uri),
          rating: starRating,
          relativePublishTimeDescription:
            typeof review.relativePublishTimeDescription === 'string'
              ? review.relativePublishTimeDescription
              : '',
          text: fullText,
          publishTime: typeof review.publishTime === 'string' ? review.publishTime : undefined,
          googleMapsUri: sanitizeExternalHttpUrl(review.googleMapsUri),
        };
      });

      const fetchedAt = new Date(nowMs).toISOString();
      const cachedUntil = new Date(nowMs + REVIEWS_CACHE_TTL_MS).toISOString();
      const payload: GoogleReviewsPayload = {
        configured: true,
        status: 'live',
        rating,
        userRatingCount,
        googleMapsUri,
        reviews: mappedReviews,
        fetchedAt,
        cachedUntil,
      };

      reviewsCache = {
        cacheKey,
        expiresAt: nowMs + REVIEWS_CACHE_TTL_MS,
        payload,
      };
      lastReviewsConfigLogKey = 'live';

      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.json(payload);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error contacting Places API.';
      console.error('[Google Reviews] Failed to fetch Place Details:', msg);
      if (reviewsCache && reviewsCache.payload.status === 'live') {
        return res.json(reviewsCache.payload);
      }
      return res.json(buildFallbackReviewsPayload('Unable to retrieve Google reviews right now.'));
    }
  });

  // 5b. Gemini-powered Voice-Active & Text Booking Parser for /booking
  app.post('/api/ai/parse-booking', async (req, res) => {
    try {
      const { transcript, currentSummary } = req.body ?? {};
      if (!transcript || typeof transcript !== 'string' || transcript.trim().length < 2) {
        return res.status(400).json({ error: 'Please speak or type your booking details first.' });
      }

      const ai = getGeminiClient();
      const validServices = SERVICES.map((s) => s.name).join(' | ');
      const validCities = LOCATIONS.map((l) => l.city).join(' | ');
      const todayIso = new Date().toISOString().split('T')[0];

      const prompt = `You are the friendly, energetic voice-and-text booking assistant for Tidyups Cleaning Service Inc. in Edmonton, Alberta.
Extract structured cleaning booking fields from the customer's spoken or typed message.
Today's date is ${todayIso}.
Only include fields that are clearly mentioned or strongly implied; leave unmentioned strings empty and unmentioned numbers as 0.
Do NOT mention dollar prices, quotes, or guesstimates in assistantReply.

${currentSummary ? `Already filled in the form:\n${JSON.stringify(currentSummary)}\n` : ''}
Customer message:
"${transcript.trim()}"

Valid serviceName options (choose closest exact match if mentioned; map "basic clean" to "Home Cleaning Services", "deep clean" to "Deep Cleaning Services", "move out" to "Move Out Cleaning", "move in" to "Move In Cleaning", otherwise empty string):
${validServices}

Valid propertyType options: Detached Home | Townhouse / Duplex | Condo / Apartment | Office / Clinic / Showroom
Valid sqftBand options: under-1000 | 1000-1600 | 1600-2400 | 2400-3500 | 3500-plus
Valid frequency options: one-time | weekly | bi-weekly | monthly
Valid arrivalWindow options: 8:00 AM – 10:00 AM | 10:00 AM – 12:00 PM | 12:00 PM – 2:00 PM | 2:00 PM – 4:00 PM | 4:00 PM – 6:00 PM | After-Hours Commercial
Valid entryMethod options: Someone will be home | Door keypad / smart lock | Lockbox or concierge key | Call / text 15 mins prior
Valid city options (choose closest exact match if mentioned):
${validCities}
Valid addOnIds (array of matching IDs if mentioned): inside-oven, inside-fridge, inside-cabinets, interior-windows, baseboards, pet-hair, laundry-linens, disinfecting, eco-fragrance-free

Also return:
- wantsSubmit: true ONLY if the user explicitly asks to submit/confirm/send the booking right now (e.g. "submit my booking", "confirm it now", "book it").
- assistantReply: a short, warm 1-2 sentence spoken confirmation telling them what you just updated and gently prompting for the next missing detail (if any).`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              serviceName: { type: Type.STRING },
              propertyType: { type: Type.STRING },
              bedrooms: { type: Type.INTEGER },
              bathrooms: { type: Type.NUMBER },
              sqftBand: { type: Type.STRING },
              frequency: { type: Type.STRING },
              preferredDate: { type: Type.STRING },
              arrivalWindow: { type: Type.STRING },
              entryMethod: { type: Type.STRING },
              firstName: { type: Type.STRING },
              lastName: { type: Type.STRING },
              fullName: { type: Type.STRING },
              phone: { type: Type.STRING },
              email: { type: Type.STRING },
              streetAddress: { type: Type.STRING },
              city: { type: Type.STRING },
              postalCode: { type: Type.STRING },
              addOnIds: { type: Type.ARRAY, items: { type: Type.STRING } },
              notes: { type: Type.STRING },
              wantsSubmit: { type: Type.BOOLEAN },
              assistantReply: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to parse spoken booking details.';
      console.error('[AI Parse Booking Error]', message);
      return res.status(500).json({ error: message });
    }
  });

  // 6. Booking Request Endpoint with server-side validation + additional CRM intake delivery
  app.post('/api/booking', async (req, res) => {
    const {
      firstName,
      lastName,
      fullName,
      email,
      phone,
      area,
      service,
      preferredDate,
      arrivalWindow,
      frequency,
      propertyType,
      bedrooms,
      bathrooms,
      sqftBand,
      streetAddress,
      postalCode,
      entryMethod,
      addOns,
      notes,
      quoteNumber,
      estimatedRange,
      estimatedTotalCad,
      jobberQuoteNumber,
      jobberQuoteUrl,
      utmSource,
      utmCampaign,
    } = req.body ?? {};

    const cleanService = typeof service === 'string' ? service.trim().slice(0, 120) : '';
    const cleanFirstName = typeof firstName === 'string' ? firstName.trim().slice(0, 60) : '';
    const cleanLastName = typeof lastName === 'string' ? lastName.trim().slice(0, 60) : '';
    const legacyFullName = typeof fullName === 'string' ? fullName.trim().slice(0, 120) : '';
    const cleanName =
      [cleanFirstName, cleanLastName].filter(Boolean).join(' ').slice(0, 120) || legacyFullName;
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanStreet = typeof streetAddress === 'string' ? streetAddress.trim() : '';
    const cleanPostal = typeof postalCode === 'string' ? postalCode.trim().toUpperCase() : '';
    const cleanDate = typeof preferredDate === 'string' ? preferredDate.trim() : '';
    const cleanNotes = typeof notes === 'string' ? notes.trim() : '';

    const requiredFields =
      req.body && typeof req.body.requiredFields === 'object' && req.body.requiredFields !== null
        ? (req.body.requiredFields as Record<string, unknown>)
        : {};

    const hasSplitNameToggle =
      'firstName' in requiredFields || 'lastName' in requiredFields;
    const requireFirstName = hasSplitNameToggle
      ? requiredFields.firstName === true
      : requiredFields.fullName !== false && (typeof firstName === 'string' || !legacyFullName);
    const requireLastName = hasSplitNameToggle
      ? requiredFields.lastName === true
      : false;
    const requireLegacyName = !hasSplitNameToggle && requiredFields.fullName !== false;

    const requirePhone = requiredFields.phone !== false;
    const requireEmail = requiredFields.email === true;
    const requireStreet = requiredFields.streetAddress === true;
    const requirePostal = requiredFields.postalCode === true;
    const requireDate = requiredFields.preferredDate === true;
    const requireNotes = requiredFields.notes === true;

    if (!cleanService) {
      return res.status(400).json({ error: 'Please pick what kind of clean you need before submitting.' });
    }
    if (requireFirstName && cleanFirstName.length < 1 && !legacyFullName) {
      return res.status(400).json({ error: 'Please enter your first name.' });
    }
    if (requireLastName && cleanLastName.length < 1) {
      return res.status(400).json({ error: 'Please enter your last name.' });
    }
    if (requireLegacyName && cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your first and last name.' });
    }
    if (requireEmail && !cleanEmail) {
      return res.status(400).json({ error: 'Please enter your email address.' });
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address (or leave it blank if optional).' });
    }
    if (requirePhone && cleanPhone.replace(/\D/g, '').length < 7) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (cleanPhone && cleanPhone.replace(/\D/g, '').length < 7) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
    }
    if (!cleanName && !cleanPhone && !cleanEmail) {
      return res.status(400).json({ error: 'Please provide at least a name, phone number, or email address so we can confirm your booking.' });
    }
    if (requireStreet && cleanStreet.length < 3) {
      return res.status(400).json({ error: 'Please enter your street address.' });
    }
    if (requirePostal && cleanPostal.length < 3) {
      return res.status(400).json({ error: 'Please enter your postal code.' });
    }
    if (requireDate && (!cleanDate || cleanDate.toUpperCase() === 'ASAP')) {
      return res.status(400).json({ error: 'Please select a preferred cleaning date on the calendar.' });
    }
    if (requireNotes && cleanNotes.length < 2) {
      return res.status(400).json({ error: 'Please enter your special notes or instructions.' });
    }

    const confirmationCode = `TDU-${Math.floor(100000 + Math.random() * 900000)}`;
    const receivedAt = new Date().toISOString();
    const cleanArea = typeof area === 'string' && area.trim() ? area.trim() : 'Edmonton';
    const cleanWindow = typeof arrivalWindow === 'string' ? arrivalWindow : '8:00 AM – 10:00 AM';
    const cleanFrequency = typeof frequency === 'string' ? frequency : 'One-Time';
    const cleanPropertyType = typeof propertyType === 'string' ? propertyType : 'Detached Home';
    const cleanBedrooms = typeof bedrooms === 'number' ? bedrooms : undefined;
    const cleanBathrooms = typeof bathrooms === 'number' ? bathrooms : undefined;
    const cleanSqftBand = typeof sqftBand === 'string' ? sqftBand : undefined;
    const cleanEntryMethod = typeof entryMethod === 'string' ? entryMethod : '';
    const cleanAddOns = Array.isArray(addOns)
      ? addOns.filter((item): item is string => typeof item === 'string').slice(0, 12)
      : [];
    const cleanEstimatedRange = typeof estimatedRange === 'string' ? estimatedRange : undefined;
    const cleanEstimatedTotalCad =
      typeof estimatedTotalCad === 'number' && Number.isFinite(estimatedTotalCad)
        ? estimatedTotalCad
        : undefined;
    const cleanQuoteNumber =
      typeof quoteNumber === 'string' && quoteNumber.trim() ? quoteNumber.trim() : undefined;
    const cleanJobberQuoteNumber =
      typeof jobberQuoteNumber === 'string' && jobberQuoteNumber.trim()
        ? jobberQuoteNumber.trim()
        : undefined;
    const cleanJobberQuoteUrl =
      typeof jobberQuoteUrl === 'string' && jobberQuoteUrl.trim()
        ? jobberQuoteUrl.trim()
        : undefined;
    const cleanUtmSource =
      typeof utmSource === 'string' && utmSource.trim() ? utmSource.trim() : undefined;
    const cleanUtmCampaign =
      typeof utmCampaign === 'string' && utmCampaign.trim() ? utmCampaign.trim() : undefined;

    const requestBrand = getRequestBrandContext(req);
    const crmSite = resolveCrmSiteFromBrand(requestBrand.edition, requestBrand.detectedHost);

    // Additional server-side delivery to Tidyups Leads Manager CRM (never blocks booking completion)
    let crmDeliveryStatus: { status: string; delivered: boolean; retried: boolean } = {
      status: 'failed',
      delivered: false,
      retried: false,
    };
    try {
      const crmRecord = await sendBookingToCrmIntake({
        site: crmSite,
        brandEdition: requestBrand.edition,
        detectedHost: requestBrand.detectedHost,
        confirmationCode,
        quoteNumber: cleanQuoteNumber,
        receivedAt,
        firstName: cleanFirstName,
        lastName: cleanLastName,
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        streetAddress: cleanStreet,
        city: cleanArea,
        postalCode: cleanPostal,
        bedrooms: cleanBedrooms,
        bathrooms: cleanBathrooms,
        service: cleanService,
        preferredDate: cleanDate || 'ASAP',
        preferredTime: cleanWindow,
        frequency: cleanFrequency,
        propertyType: cleanPropertyType,
        sqftBand: cleanSqftBand,
        entryMethod: cleanEntryMethod,
        addOns: cleanAddOns,
        notes: cleanNotes,
        estimatedTotalCad: cleanEstimatedTotalCad,
        estimatedRange: cleanEstimatedRange,
        jobberQuoteNumber: cleanJobberQuoteNumber,
        jobberQuoteUrl: cleanJobberQuoteUrl,
        utmSource: cleanUtmSource,
        utmCampaign: cleanUtmCampaign,
      });
      crmDeliveryStatus = {
        status: crmRecord.status,
        delivered: crmRecord.status === 'delivered',
        retried: crmRecord.retried,
      };
    } catch (crmErr) {
      console.error(
        `[CRM Intake Delivery] Unexpected error for ${confirmationCode}:`,
        crmErr instanceof Error ? crmErr.message : String(crmErr)
      );
    }

    return res.json({
      success: true,
      confirmationCode,
      receivedAt,
      crmDelivery: crmDeliveryStatus,
      summary: {
        firstName: cleanFirstName,
        lastName: cleanLastName,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        area: cleanArea,
        service: cleanService,
        preferredDate: cleanDate || 'ASAP',
        arrivalWindow: cleanWindow,
        frequency: cleanFrequency,
        propertyType: cleanPropertyType,
        bedrooms: cleanBedrooms,
        bathrooms: cleanBathrooms,
        sqftBand: cleanSqftBand,
        streetAddress: cleanStreet,
        postalCode: cleanPostal,
        entryMethod: cleanEntryMethod,
        addOns: cleanAddOns,
        estimatedRange: cleanEstimatedRange,
        estimatedTotalCad: cleanEstimatedTotalCad,
        notes: cleanNotes,
      },
    });
  });

  // 6b. Contact Form Submission Endpoint
  app.post('/api/contact', (req, res) => {
    const { fullName, email, phone, area, topic, message } = req.body ?? {};
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return res.status(400).json({ error: 'Please provide at least 10 characters in your message.' });
    }

    const referenceId = `MSG-${Math.floor(100000 + Math.random() * 900000)}`;
    return res.json({
      success: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      area: typeof area === 'string' ? area : 'Edmonton',
      topic: typeof topic === 'string' ? topic : 'General Cleaning Inquiry',
    });
  });

  // 6c. Customer Support Ticket Endpoint
  app.post('/api/support', (req, res) => {
    const { fullName, email, phone, bookingRef, category, details } = req.body ?? {};
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!details || typeof details !== 'string' || details.trim().length < 10) {
      return res.status(400).json({ error: 'Please provide details about how we can help.' });
    }

    const ticketId = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
    return res.json({
      success: true,
      ticketId,
      receivedAt: new Date().toISOString(),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      bookingRef: typeof bookingRef === 'string' ? bookingRef.trim().toUpperCase() : '',
      category: typeof category === 'string' ? category : 'General Support Question',
    });
  });

  // 6d. Authenticated Complete Project Rebuild ZIP Export (Owner Only)
  app.get('/api/owner/project-zip', async (req, res) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        return res.status(401).json({ error: 'Owner authentication token is required.' });
      }

      const verifyRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!verifyRes.ok) {
        return res.status(401).json({ error: 'Google OAuth token is invalid or expired. Please sign in again.' });
      }
      const userInfo = (await verifyRes.json()) as { email?: string; email_verified?: boolean };
      const ownerEmail = 'cleaningserviceyeg@gmail.com';
      if (!userInfo.email_verified || userInfo.email?.toLowerCase() !== ownerEmail) {
        return res.status(403).json({ error: 'Forbidden: Only the verified Tidyups owner account can export the project rebuild ZIP.' });
      }

      const requestedEdition =
        normalizeBrandEdition(typeof req.query.edition === 'string' ? req.query.edition : undefined) ??
        'tidyups.ca';
      const isCaStandalone = requestedEdition === 'tidyups.ca';
      const today = new Date().toISOString().split('T')[0];
      const fileName = isCaStandalone
        ? `tidyups-ca-standalone-${today}.zip`
        : `tidyupscleaning-rebuild-${today}.zip`;
      const archive = new ZipArchive({ zlib: { level: 9 } });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Cache-Control', 'no-store');

      archive.on('warning', (err) => {
        if (err.code !== 'ENOENT') {
          console.warn('[Project ZIP Warning]', err.message);
        }
      });

      archive.on('error', (err: Error) => {
        console.error('[Project ZIP Error]', err);
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'application/json');
          res.status(500).json({ error: 'Failed to assemble project ZIP archive.' });
        } else {
          res.end();
        }
      });

      archive.pipe(res);

      const excludedDirs = new Set(['node_modules', 'dist', '.git', '.aistudio', '.next', '.gmp_cache']);
      const excludedFiles = new Set([
        '.env',
        '.env.local',
        '.env.production',
        '.DS_Store',
        'DRAFT_firestore.rules',
        'security_spec.md',
      ]);

      const caOverriddenPaths = new Set(
        isCaStandalone
          ? ['src/lib/brandConfig.ts', 'index.html', '.env.example', 'Dockerfile', 'cloudbuild.yaml', 'DEPLOY_TIDYUPS_CA.md']
          : []
      );

      const appendDir = (dirPath: string, zipPrefix: string) => {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dirPath, entry.name);
          const relPath = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            if (excludedDirs.has(entry.name)) continue;
            appendDir(fullPath, relPath);
          } else if (entry.isFile()) {
            if (relPath.startsWith('public/assets/aistudio/')) {
              if (!/\.(png|jpe?g|webp|ico)$/i.test(entry.name)) {
                continue;
              }
            }
            if (
              excludedFiles.has(entry.name) ||
              (entry.name.startsWith('.env.') && entry.name !== '.env.example') ||
              entry.name.endsWith('.log') ||
              entry.name.endsWith('.zip') ||
              caOverriddenPaths.has(relPath)
            ) {
              continue;
            }
            archive.file(fullPath, { name: relPath });
          }
        }
      };

      appendDir(__dirname, '');

      if (isCaStandalone) {
        const brandConfigSrc = fs
          .readFileSync(path.join(__dirname, 'src/lib/brandConfig.ts'), 'utf-8')
          .replace(
            "export const DEFAULT_BRAND_EDITION: BrandEdition = 'tidyupscleaning';",
            "export const DEFAULT_BRAND_EDITION: BrandEdition = 'tidyups.ca';"
          );
        archive.append(brandConfigSrc, { name: 'src/lib/brandConfig.ts' });

        const caIndexHtml = rewriteStaticHtmlForTidyupsCa(
          fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8')
        );
        archive.append(caIndexHtml, { name: 'index.html' });

        const caEnvExample = fs
          .readFileSync(path.join(__dirname, '.env.example'), 'utf-8')
          .replace(/BRAND_EDITION="tidyupscleaning"/g, 'BRAND_EDITION="tidyups.ca"')
          .replace(/VITE_BRAND_EDITION="tidyupscleaning"/g, 'VITE_BRAND_EDITION="tidyups.ca"');
        archive.append(caEnvExample, { name: '.env.example' });

        const dockerfilePath = path.join(__dirname, 'Dockerfile');
        if (fs.existsSync(dockerfilePath)) {
          const caDockerfile = fs
            .readFileSync(dockerfilePath, 'utf-8')
            .replace(
              'ARG VITE_BRAND_EDITION=tidyupscleaning',
              'ARG VITE_BRAND_EDITION=tidyups.ca'
            );
          archive.append(caDockerfile, { name: 'Dockerfile' });
        }

        archive.append(buildTidyupsCaCloudBuildYaml(), { name: 'cloudbuild.yaml' });
        archive.append(buildTidyupsCaDeployGuide(), { name: 'DEPLOY_TIDYUPS_CA.md' });
      }

      await archive.finalize();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to generate rebuild ZIP.';
      console.error('[Project ZIP Route Error]', msg);
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json');
        return res.status(500).json({ error: msg });
      }
    }
  });

  // 7. Mount Vite middleware in dev, or serve built dist/ in production, with per-route SEO injection
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'custom',
    });

    app.get('/@vite/client', (_req, res) => {
      res.status(200).type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay {}
`);
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const brandCtx = getRequestBrandContext(req);
        const url = req.originalUrl;
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        template = injectRouteSeo(template, req.originalUrl, brandCtx);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const brandCtx = getRequestBrandContext(req);
      const indexPath = path.resolve(distDir, 'index.html');
      const rawHtml = fs.readFileSync(indexPath, 'utf-8');
      const finalHtml = injectRouteSeo(rawHtml, req.path, brandCtx);
      res.status(200).set({ 'Content-Type': 'text/html' }).send(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tidyups Cleaning server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
