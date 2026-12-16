import {
  DEFAULT_BRAND_EDITION,
  normalizeBrandEdition,
  type BrandEdition,
} from './brandConfig.ts';

export const CRM_PRIMARY_INTAKE_URL = 'https://leads.tidyups.ca/api/intake';
export const CRM_MIRROR_INTAKE_URL = 'https://leads.tidyupscleaning.com/api/intake';
export const CRM_SITE_TIDYUPS_CA = 'Tidyups.ca';
export const CRM_SITE_APP_TIDYUPSCLEANING = 'Website — app.tidyupscleaning.com';
export const CRM_SITE_SOURCE = CRM_SITE_APP_TIDYUPSCLEANING;

export function resolveCrmSiteFromBrand(
  brandEdition?: BrandEdition | string | null,
  detectedHost?: string | null
): string {
  const host = (detectedHost || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  if (host === 'tidyups.ca' || host === 'www.tidyups.ca' || host.endsWith('.tidyups.ca')) {
    return CRM_SITE_TIDYUPS_CA;
  }
  if (
    host === 'app.tidyupscleaning.com' ||
    host === 'tidyupscleaning.com' ||
    host === 'www.tidyupscleaning.com' ||
    host === '833tidyups.com' ||
    host === 'www.833tidyups.com' ||
    host.endsWith('.tidyupscleaning.com')
  ) {
    return CRM_SITE_APP_TIDYUPSCLEANING;
  }

  const normalized = normalizeBrandEdition(brandEdition) ?? DEFAULT_BRAND_EDITION;
  return normalized === 'tidyupscleaning'
    ? CRM_SITE_APP_TIDYUPSCLEANING
    : CRM_SITE_TIDYUPS_CA;
}

export interface BookingCrmInput {
  site?: string;
  brandEdition?: BrandEdition;
  detectedHost?: string;
  confirmationCode: string;
  quoteNumber?: string;
  receivedAt: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  streetAddress?: string;
  city?: string;
  postalCode?: string;
  bedrooms?: number;
  bathrooms?: number;
  service: string;
  preferredDate?: string;
  preferredTime?: string;
  frequency?: string;
  propertyType?: string;
  sqftBand?: string;
  entryMethod?: string;
  addOns?: string[];
  notes?: string;
  estimatedTotalCad?: number;
  estimatedRange?: string;
  jobberQuoteNumber?: string;
  jobberQuoteUrl?: string;
  utmSource?: string;
  utmCampaign?: string;
}

export interface CrmIntakePayload {
  site: string;
  externalId: string;
  submitted_at: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  street_address?: string;
  city?: string;
  postal_code?: string;
  bedrooms?: string;
  bathrooms?: string;
  service: string;
  preferred_date?: string;
  preferred_time?: string;
  frequency?: string;
  notes?: string;
  jobber_quote_number?: string;
  utm_source?: string;
  utm_campaign?: string;
}

export interface CrmDeliveryRecord {
  timestamp: string;
  externalId: string;
  endpoint: string;
  status: 'delivered' | 'failed' | 'skipped_missing_secret';
  httpStatus?: number;
  retried: boolean;
  usedMirror: boolean;
  error?: string;
}

const MAX_DELIVERY_LOG = 100;
const crmDeliveryLog: CrmDeliveryRecord[] = [];

export function recordCrmDelivery(entry: CrmDeliveryRecord): void {
  crmDeliveryLog.unshift(entry);
  if (crmDeliveryLog.length > MAX_DELIVERY_LOG) {
    crmDeliveryLog.length = MAX_DELIVERY_LOG;
  }
}

export function getCrmDeliveryLog(): readonly CrmDeliveryRecord[] {
  return crmDeliveryLog;
}

export function clearCrmDeliveryLog(): void {
  crmDeliveryLog.length = 0;
}

export function normalizeCrmServiceLabel(rawService: string): string {
  const cleaned = (rawService || '').trim();
  const lower = cleaned.toLowerCase();
  if (!cleaned) return '';
  if (
    lower === 'basic' ||
    lower === 'basic clean' ||
    lower === 'basic cleaning' ||
    lower === 'home cleaning services' ||
    lower === 'home cleaning' ||
    lower === 'standard'
  ) {
    return 'Basic Clean';
  }
  if (
    lower === 'move-out' ||
    lower === 'move out' ||
    lower === 'move out clean' ||
    lower === 'move-out clean' ||
    lower === 'move out cleaning' ||
    lower === 'move-out cleaning'
  ) {
    return 'Move Out Clean';
  }
  if (
    lower === 'deep' ||
    lower === 'deep clean' ||
    lower === 'deep cleaning' ||
    lower === 'deep cleaning services'
  ) {
    return 'Deep Clean';
  }
  if (lower.includes('move in')) return 'Move-In Clean';
  if (lower.includes('post-construction') || lower.includes('post construction')) {
    return 'Post-Construction Clean';
  }
  if (lower.includes('commercial') || lower.includes('office')) return 'Commercial Clean';
  return cleaned;
}

function splitFallbackName(
  firstName?: string,
  lastName?: string,
  fullName?: string
): { first: string; last: string } {
  const f = (firstName ?? '').trim();
  const l = (lastName ?? '').trim();
  if (f || l) return { first: f, last: l };
  const parts = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: '', last: '' };
  return { first: parts[0], last: parts.slice(1).join(' ') };
}

export function buildCrmIntakePayload(input: BookingCrmInput): CrmIntakePayload {
  const { first, last } = splitFallbackName(input.firstName, input.lastName, input.fullName);
  const externalId = (input.quoteNumber || input.confirmationCode || '').trim();

  const noteSegments: string[] = [];
  if (input.notes && input.notes.trim()) {
    noteSegments.push(input.notes.trim());
  }
  const metaParts: string[] = [];
  if (input.quoteNumber && input.quoteNumber.trim()) {
    metaParts.push(`Quote #: ${input.quoteNumber.trim()}`);
  } else if (input.confirmationCode && input.confirmationCode.trim()) {
    metaParts.push(`Booking Ref: ${input.confirmationCode.trim()}`);
  }
  if (typeof input.estimatedTotalCad === 'number' && Number.isFinite(input.estimatedTotalCad)) {
    metaParts.push(`Quoted Total: $${input.estimatedTotalCad.toFixed(2)} CAD`);
  } else if (input.estimatedRange && input.estimatedRange.trim()) {
    metaParts.push(`Quoted Range: ${input.estimatedRange.trim()}`);
  }
  if (input.propertyType && input.propertyType.trim()) {
    metaParts.push(`Property: ${input.propertyType.trim()}`);
  }
  if (input.sqftBand && input.sqftBand.trim()) {
    metaParts.push(`Size: ${input.sqftBand.trim()}`);
  }
  if (input.entryMethod && input.entryMethod.trim()) {
    metaParts.push(`Entry: ${input.entryMethod.trim()}`);
  }
  if (Array.isArray(input.addOns) && input.addOns.length > 0) {
    metaParts.push(`Add-Ons: ${input.addOns.join(', ')}`);
  }
  if (metaParts.length > 0) {
    noteSegments.push(metaParts.join(' | '));
  }

  const jobberCombined = [input.jobberQuoteNumber?.trim(), input.jobberQuoteUrl?.trim()]
    .filter(Boolean)
    .join(' ');

  const payload: CrmIntakePayload = {
    site:
      (input.site && input.site.trim()) ||
      resolveCrmSiteFromBrand(input.brandEdition, input.detectedHost),
    externalId,
    submitted_at: input.receivedAt || new Date().toISOString(),
    first_name: first,
    last_name: last,
    phone: (input.phone ?? '').trim(),
    email: (input.email ?? '').trim(),
    service: normalizeCrmServiceLabel(input.service),
  };

  if (input.streetAddress && input.streetAddress.trim()) {
    payload.street_address = input.streetAddress.trim();
  }
  if (input.city && input.city.trim()) {
    payload.city = input.city.trim();
  }
  if (input.postalCode && input.postalCode.trim()) {
    payload.postal_code = input.postalCode.trim().toUpperCase();
  }
  if (typeof input.bedrooms === 'number' && Number.isFinite(input.bedrooms)) {
    payload.bedrooms = String(input.bedrooms);
  }
  if (typeof input.bathrooms === 'number' && Number.isFinite(input.bathrooms)) {
    payload.bathrooms = String(input.bathrooms);
  }
  if (input.preferredDate && input.preferredDate.trim()) {
    payload.preferred_date = input.preferredDate.trim();
  }
  if (input.preferredTime && input.preferredTime.trim()) {
    payload.preferred_time = input.preferredTime.trim();
  }
  if (input.frequency && input.frequency.trim()) {
    payload.frequency = input.frequency.trim();
  }
  if (noteSegments.length > 0) {
    payload.notes = noteSegments.join('\n');
  }
  if (jobberCombined) {
    payload.jobber_quote_number = jobberCombined;
  }
  if (input.utmSource && input.utmSource.trim()) {
    payload.utm_source = input.utmSource.trim().slice(0, 100);
  }
  if (input.utmCampaign && input.utmCampaign.trim()) {
    payload.utm_campaign = input.utmCampaign.trim().slice(0, 120);
  }

  return payload;
}

/**
 * Safely fixes format-only validation issues returned by the CRM (HTTP 400).
 * Never fabricates missing required contact info; returns null if no safe fix applies.
 */
export function buildSafeRetryPayload(
  payload: CrmIntakePayload,
  errorText: string
): CrmIntakePayload | null {
  const lower = errorText.toLowerCase();
  const next: CrmIntakePayload = { ...payload };
  let changed = false;

  // 1. If CRM rejects non-ISO preferred_date (e.g. "ASAP"), preserve it in notes and omit preferred_date
  if (
    lower.includes('preferred_date') ||
    lower.includes('preferred date') ||
    lower.includes('date')
  ) {
    if (next.preferred_date && !/^\d{4}-\d{2}-\d{2}$/.test(next.preferred_date)) {
      const dateNote = `Preferred Date: ${next.preferred_date}`;
      next.notes = next.notes ? `${next.notes}\n${dateNote}` : dateNote;
      delete next.preferred_date;
      changed = true;
    }
  }

  // 2. If CRM rejects formatted phone characters, normalize to XXX-XXX-XXXX (10 digits)
  if (lower.includes('phone') && next.phone) {
    const digits = next.phone.replace(/\D/g, '');
    const normalized =
      digits.length === 11 && digits.startsWith('1')
        ? `${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`
        : digits.length === 10
          ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
          : digits;
    if (normalized && normalized !== next.phone) {
      next.phone = normalized;
      changed = true;
    }
  }

  // 3. If CRM rejects postal_code format, normalize Canadian postal code A1A 1A1 or drop malformed value
  if ((lower.includes('postal_code') || lower.includes('postal')) && next.postal_code) {
    const compact = next.postal_code.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(compact)) {
      const formatted = `${compact.slice(0, 3)} ${compact.slice(3)}`;
      if (formatted !== next.postal_code) {
        next.postal_code = formatted;
        changed = true;
      }
    } else {
      delete next.postal_code;
      changed = true;
    }
  }

  // 4. If CRM rejects malformed non-empty email, omit the invalid email safely (never fabricate)
  if (lower.includes('email') && next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
    next.email = '';
    changed = true;
  }

  // 5. If CRM asks for last_name and first_name accidentally holds a full name with spaces, split safely
  if (
    (lower.includes('last_name') || lower.includes('last name')) &&
    !next.last_name &&
    next.first_name.includes(' ')
  ) {
    const parts = next.first_name.split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      next.first_name = parts[0];
      next.last_name = parts.slice(1).join(' ');
      changed = true;
    }
  }

  return changed ? next : null;
}

export interface SendCrmLeadOptions {
  secret?: string;
  fetchImpl?: typeof fetch;
  primaryUrl?: string;
  mirrorUrl?: string;
  timeoutMs?: number;
  logger?: Pick<Console, 'info' | 'warn' | 'error'>;
}

async function postJsonWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  secret: string,
  payload: CrmIntakePayload,
  timeoutMs: number
): Promise<{ ok: boolean; status: number; bodyText: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const bodyText = await res.text().catch(() => '');
    return { ok: res.ok, status: res.status, bodyText };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendBookingToCrmIntake(
  input: BookingCrmInput,
  options: SendCrmLeadOptions = {}
): Promise<CrmDeliveryRecord> {
  const secret = (options.secret ?? process.env.LEAD_INTAKE_SECRET ?? '').trim();
  const fetchImpl = options.fetchImpl ?? fetch;
  const primaryUrl = options.primaryUrl ?? CRM_PRIMARY_INTAKE_URL;
  const mirrorUrl = options.mirrorUrl ?? CRM_MIRROR_INTAKE_URL;
  const timeoutMs = options.timeoutMs ?? 6000;
  const logger = options.logger ?? console;
  const payload = buildCrmIntakePayload(input);

  if (!secret) {
    const skipped: CrmDeliveryRecord = {
      timestamp: new Date().toISOString(),
      externalId: payload.externalId,
      endpoint: primaryUrl,
      status: 'skipped_missing_secret',
      retried: false,
      usedMirror: false,
      error: 'LEAD_INTAKE_SECRET is not configured in server secrets.',
    };
    recordCrmDelivery(skipped);
    logger.warn(
      `[CRM Intake Delivery] Skipped ${payload.externalId}: LEAD_INTAKE_SECRET is not set.`
    );
    return skipped;
  }

  const attemptEndpoint = async (
    url: string,
    usedMirror: boolean
  ): Promise<{ done: boolean; record?: CrmDeliveryRecord; retryMirror?: boolean }> => {
    try {
      const firstRes = await postJsonWithTimeout(fetchImpl, url, secret, payload, timeoutMs);

      if (firstRes.ok) {
        const delivered: CrmDeliveryRecord = {
          timestamp: new Date().toISOString(),
          externalId: payload.externalId,
          endpoint: url,
          status: 'delivered',
          httpStatus: firstRes.status,
          retried: false,
          usedMirror,
        };
        recordCrmDelivery(delivered);
        logger.info(
          `[CRM Intake Delivery] Delivered ${payload.externalId} to ${url} (HTTP ${firstRes.status}).`
        );
        return { done: true, record: delivered };
      }

      if (firstRes.status === 400) {
        const sanitized = buildSafeRetryPayload(payload, firstRes.bodyText);
        if (sanitized) {
          const retryRes = await postJsonWithTimeout(
            fetchImpl,
            url,
            secret,
            sanitized,
            timeoutMs
          );
          if (retryRes.ok) {
            const deliveredAfterRetry: CrmDeliveryRecord = {
              timestamp: new Date().toISOString(),
              externalId: payload.externalId,
              endpoint: url,
              status: 'delivered',
              httpStatus: retryRes.status,
              retried: true,
              usedMirror,
            };
            recordCrmDelivery(deliveredAfterRetry);
            logger.info(
              `[CRM Intake Delivery] Delivered ${payload.externalId} to ${url} after safe 400 retry (HTTP ${retryRes.status}).`
            );
            return { done: true, record: deliveredAfterRetry };
          }
          const failedAfterRetry: CrmDeliveryRecord = {
            timestamp: new Date().toISOString(),
            externalId: payload.externalId,
            endpoint: url,
            status: 'failed',
            httpStatus: retryRes.status,
            retried: true,
            usedMirror,
            error: `CRM validation retry rejected (HTTP ${retryRes.status}): ${retryRes.bodyText.slice(0, 240)}`,
          };
          recordCrmDelivery(failedAfterRetry);
          logger.error(
            `[CRM Intake Delivery] Failed ${payload.externalId} at ${url}: ${failedAfterRetry.error}`
          );
          return { done: true, record: failedAfterRetry };
        }

        const unfixableValidation: CrmDeliveryRecord = {
          timestamp: new Date().toISOString(),
          externalId: payload.externalId,
          endpoint: url,
          status: 'failed',
          httpStatus: 400,
          retried: false,
          usedMirror,
          error: `CRM validation rejected (HTTP 400): ${firstRes.bodyText.slice(0, 240)}`,
        };
        recordCrmDelivery(unfixableValidation);
        logger.error(
          `[CRM Intake Delivery] Failed ${payload.externalId} at ${url}: ${unfixableValidation.error}`
        );
        return { done: true, record: unfixableValidation };
      }

      // 5xx -> eligible for mirror fallback if we haven't tried mirror yet
      if (!usedMirror && firstRes.status >= 500) {
        logger.warn(
          `[CRM Intake Delivery] Primary ${url} returned HTTP ${firstRes.status} for ${payload.externalId}; falling back to mirror.`
        );
        return { done: false, retryMirror: true };
      }

      const failed: CrmDeliveryRecord = {
        timestamp: new Date().toISOString(),
        externalId: payload.externalId,
        endpoint: url,
        status: 'failed',
        httpStatus: firstRes.status,
        retried: false,
        usedMirror,
        error: `CRM returned HTTP ${firstRes.status}: ${firstRes.bodyText.slice(0, 240)}`,
      };
      recordCrmDelivery(failed);
      logger.error(`[CRM Intake Delivery] Failed ${payload.externalId} at ${url}: ${failed.error}`);
      return { done: true, record: failed };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!usedMirror) {
        logger.warn(
          `[CRM Intake Delivery] Primary ${url} network error for ${payload.externalId} (${msg}); falling back to mirror.`
        );
        return { done: false, retryMirror: true };
      }
      const failed: CrmDeliveryRecord = {
        timestamp: new Date().toISOString(),
        externalId: payload.externalId,
        endpoint: url,
        status: 'failed',
        retried: false,
        usedMirror,
        error: `Network/timeout error: ${msg}`,
      };
      recordCrmDelivery(failed);
      logger.error(`[CRM Intake Delivery] Failed ${payload.externalId} at ${url}: ${failed.error}`);
      return { done: true, record: failed };
    }
  };

  const primaryResult = await attemptEndpoint(primaryUrl, false);
  if (primaryResult.done && primaryResult.record) {
    return primaryResult.record;
  }

  const mirrorResult = await attemptEndpoint(mirrorUrl, true);
  if (mirrorResult.record) {
    return mirrorResult.record;
  }

  const fallbackError: CrmDeliveryRecord = {
    timestamp: new Date().toISOString(),
    externalId: payload.externalId,
    endpoint: mirrorUrl,
    status: 'failed',
    retried: false,
    usedMirror: true,
    error: 'CRM intake delivery failed on both primary and mirror endpoints.',
  };
  recordCrmDelivery(fallbackError);
  logger.error(`[CRM Intake Delivery] Failed ${payload.externalId}: ${fallbackError.error}`);
  return fallbackError;
}
