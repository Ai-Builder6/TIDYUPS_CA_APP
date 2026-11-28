# Tidyups.ca — Standalone Google Cloud Run Deployment Guide

This standalone package is pre-configured exclusively for **tidyups.ca** and is completely decoupled from `tidyupscleaning.com` and `833tidyups.com`.

## Automatic Google Cloud Subdomain Routing

Point your existing Google Cloud Run domain mappings to this single `tidyups-ca-web` service (or separate Cloud Run services running this exact image):

| Mapped Domain | Automatic Behavior | Search Indexing |
|---|---|---|
| `https://tidyups.ca` (and `www.tidyups.ca`) | Full marketing website, 16 services, 10 locations, blog, contact, support, legal | Indexable (`canonical: https://tidyups.ca/...`) |
| `https://app.tidyups.ca` | Opens the bright Voice-Active & Text Booking App directly at `/` | Indexable (`canonical: https://app.tidyups.ca/booking`) |
| `https://pre.tidyups.ca` | Full staging preview site with top preview banner | Protected (`X-Robots-Tag: noindex, nofollow` + `Disallow: /`) |
| `https://hub.tidyups.ca` | Opens the authenticated Owner Hub, Drive & Sheets, private AI Estimator & ZIP exporter directly at `/` | Protected (`X-Robots-Tag: noindex, nofollow` + `Disallow: /`) |

## Quick Deploy to Google Cloud Run

```bash
# 1. Authenticate & select your Cloud project
gcloud config set project bookmycleaning-tidyups-v001

# 2. Build & deploy directly from this unzipped folder
gcloud run deploy tidyups-ca-web \
  --source . \
  --region us-east1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,BRAND_EDITION=tidyups.ca,VITE_BRAND_EDITION=tidyups.ca" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest,VITE_GOOGLE_MAPS_API_KEY=VITE_GOOGLE_MAPS_API_KEY:latest"
```

*(If you store `GEMINI_API_KEY` and `VITE_GOOGLE_MAPS_API_KEY` as Cloud Run environment variables instead of Secret Manager, pass them inside `--set-env-vars`.)*

## Required One-Time Google Cloud & Firebase Checklist

1. **Cloud Run Domain Mappings**: Confirm `tidyups.ca`, `app.tidyups.ca`, `pre.tidyups.ca`, and `hub.tidyups.ca` are mapped to `tidyups-ca-web` (Cloud Run automatically forwards the domain in `Host` / `X-Forwarded-Host`).
2. **Firebase Authentication → Settings → Authorized Domains**: Add:
   - `tidyups.ca`
   - `app.tidyups.ca`
   - `pre.tidyups.ca`
   - `hub.tidyups.ca`
3. **Google Cloud Console → APIs & Services → Credentials (Maps Browser Key)**: Add HTTP referrer restrictions for:
   - `https://tidyups.ca/*`
   - `https://app.tidyups.ca/*`
   - `https://pre.tidyups.ca/*`
   - `https://hub.tidyups.ca/*`
4. **Google OAuth Client (Owner Hub Drive/Sheets/Picker)**: Add `https://hub.tidyups.ca`, `https://pre.tidyups.ca`, and `https://tidyups.ca` to Authorized JavaScript Origins if you sign into Owner Hub on those custom domains.
