import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  QUICK_SERVICE_BOXES,
  findQuickBoxByServiceName,
  resolveInitialBookingService,
  validateServiceSelection,
} from '../src/data/bookingServices.ts';
import {
  CRM_PRIMARY_INTAKE_URL,
  CRM_MIRROR_INTAKE_URL,
  CRM_SITE_TIDYUPS_CA,
  CRM_SITE_APP_TIDYUPSCLEANING,
  CRM_SITE_SOURCE,
  resolveCrmSiteFromBrand,
  normalizeCrmServiceLabel,
  buildCrmIntakePayload,
  buildSafeRetryPayload,
  sendBookingToCrmIntake,
  getCrmDeliveryLog,
  clearCrmDeliveryLog,
  type BookingCrmInput,
  type CrmIntakePayload,
} from '../src/lib/crmIntake.ts';

const VALID_SERVICE_NAMES = [
  'Home Cleaning Services',
  'Move Out Cleaning',
  'Deep Cleaning Services',
  'Move In Cleaning',
  'Post-Construction Cleaning',
  'Commercial & Office Cleaning',
];

const silentLogger = {
  info: () => {},
  warn: () => {},
  error: () => {},
};

const sampleBookingInput: BookingCrmInput = {
  confirmationCode: 'TDU-482910',
  receivedAt: '2026-12-16T18:30:00.000Z',
  firstName: 'Sarah',
  lastName: 'Jenkins',
  phone: '(780) 555-0199',
  email: 'sarah@example.com',
  streetAddress: '10420 Jasper Ave',
  city: 'Edmonton',
  postalCode: 't5j 1z3',
  bedrooms: 3,
  bathrooms: 2,
  service: 'Deep Cleaning Services',
  preferredDate: '2026-12-20',
  preferredTime: 'Morning (9 AM - 12 PM)',
  frequency: 'One-Time',
  propertyType: 'House',
  sqftBand: '1500 - 2000 sq ft',
  entryMethod: 'Home to let cleaners in',
  addOns: ['Inside Oven', 'Inside Fridge'],
  notes: 'Two friendly dogs in the backyard.',
  estimatedRange: '$210 - $315 CAD',
  utmSource: 'google',
  utmCampaign: 'edmonton-deep-clean',
};

describe('Part A — Service-choice boxes on /booking', () => {
  it('exposes exactly three boxes labelled Basic Clean, Move Out Clean, Deep Clean', () => {
    assert.equal(QUICK_SERVICE_BOXES.length, 3);
    assert.deepEqual(
      QUICK_SERVICE_BOXES.map((box) => box.label),
      ['Basic Clean', 'Move Out Clean', 'Deep Clean']
    );
  });

  it('maps bidirectionally between box labels, IDs, and internal service names', () => {
    assert.equal(findQuickBoxByServiceName('Home Cleaning Services')?.label, 'Basic Clean');
    assert.equal(findQuickBoxByServiceName('Basic Clean')?.serviceName, 'Home Cleaning Services');

    assert.equal(findQuickBoxByServiceName('Move Out Cleaning')?.label, 'Move Out Clean');
    assert.equal(findQuickBoxByServiceName('Move Out Clean')?.serviceName, 'Move Out Cleaning');

    assert.equal(findQuickBoxByServiceName('Deep Cleaning Services')?.label, 'Deep Clean');
    assert.equal(findQuickBoxByServiceName('Deep Clean')?.serviceName, 'Deep Cleaning Services');

    assert.equal(findQuickBoxByServiceName('Commercial & Office Cleaning'), null);
    assert.equal(findQuickBoxByServiceName(''), null);
  });

  it('does NOT default silently when no ?service query parameter is supplied', () => {
    assert.equal(resolveInitialBookingService(null, VALID_SERVICE_NAMES), '');
    assert.equal(resolveInitialBookingService('', VALID_SERVICE_NAMES), '');
    assert.equal(resolveInitialBookingService('   ', VALID_SERVICE_NAMES), '');
    assert.equal(resolveInitialBookingService('Unknown Service', VALID_SERVICE_NAMES), '');
  });

  it('resolves valid ?service query parameters (both internal names and box labels)', () => {
    assert.equal(
      resolveInitialBookingService('Move Out Clean', VALID_SERVICE_NAMES),
      'Move Out Cleaning'
    );
    assert.equal(
      resolveInitialBookingService('Deep Cleaning Services', VALID_SERVICE_NAMES),
      'Deep Cleaning Services'
    );
    assert.equal(
      resolveInitialBookingService('Basic Clean', VALID_SERVICE_NAMES),
      'Home Cleaning Services'
    );
  });

  it('blocks submission when no service has been chosen', () => {
    const emptyCheck = validateServiceSelection('');
    assert.equal(emptyCheck.valid, false);
    assert.ok(emptyCheck.error && emptyCheck.error.length > 0);

    const blankCheck = validateServiceSelection('   ');
    assert.equal(blankCheck.valid, false);

    const validCheck = validateServiceSelection('Deep Cleaning Services');
    assert.equal(validCheck.valid, true);
    assert.equal(validCheck.error, null);
  });

  it('keeps only the unified color-coded tier section with exact heading "What kind of clean do you need?"', () => {
    const bookingPageSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/BookingPage.tsx'),
      'utf-8'
    );
    const headingMatches = bookingPageSource.match(/What kind of clean do you need\?/g) ?? [];
    // Once in the <h2> heading and once in the radiogroup aria-label
    assert.equal(headingMatches.length, 2);
    assert.equal(
      bookingPageSource.includes('Choose Your Cleaning Package (3 Color-Coded Tiers)'),
      false
    );
    assert.equal(bookingPageSource.includes('QUICK_SERVICE_BOXES'), false);
  });
});

describe('Part B — CRM Intake payload contract and delivery', () => {
  beforeEach(() => {
    clearCrmDeliveryLog();
  });

  it('uses exact CRM endpoints and resolves site source for tidyups.ca vs app.tidyupscleaning.com', () => {
    assert.equal(CRM_PRIMARY_INTAKE_URL, 'https://leads.tidyups.ca/api/intake');
    assert.equal(CRM_MIRROR_INTAKE_URL, 'https://leads.tidyupscleaning.com/api/intake');
    assert.equal(CRM_SITE_TIDYUPS_CA, 'Tidyups.ca');
    assert.equal(CRM_SITE_APP_TIDYUPSCLEANING, 'Website — app.tidyupscleaning.com');
    assert.equal(CRM_SITE_SOURCE, 'Website — app.tidyupscleaning.com');

    assert.equal(resolveCrmSiteFromBrand('tidyups.ca', 'tidyups.ca'), 'Tidyups.ca');
    assert.equal(resolveCrmSiteFromBrand('tidyupscleaning', 'app.tidyups.ca'), 'Tidyups.ca');
    assert.equal(
      resolveCrmSiteFromBrand('tidyups.ca', 'app.tidyupscleaning.com'),
      'Website — app.tidyupscleaning.com'
    );
    assert.equal(
      resolveCrmSiteFromBrand('tidyupscleaning', 'localhost:3000'),
      'Website — app.tidyupscleaning.com'
    );
    assert.equal(resolveCrmSiteFromBrand('tidyups.ca', 'localhost:3000'), 'Tidyups.ca');
  });

  it('normalizes internal service names to clean human labels', () => {
    assert.equal(normalizeCrmServiceLabel('Home Cleaning Services'), 'Basic Clean');
    assert.equal(normalizeCrmServiceLabel('Move Out Cleaning'), 'Move Out Clean');
    assert.equal(normalizeCrmServiceLabel('Deep Cleaning Services'), 'Deep Clean');
    assert.equal(normalizeCrmServiceLabel('Basic Clean'), 'Basic Clean');
  });

  it('builds a contract-compliant payload with all required and optional fields', () => {
    const payload = buildCrmIntakePayload(sampleBookingInput);

    assert.equal(payload.site, 'Tidyups.ca');
    assert.equal(
      buildCrmIntakePayload({
        ...sampleBookingInput,
        detectedHost: 'app.tidyupscleaning.com',
        brandEdition: 'tidyupscleaning',
      }).site,
      'Website — app.tidyupscleaning.com'
    );
    assert.equal(payload.externalId, 'TDU-482910');
    assert.equal(payload.submitted_at, '2026-12-16T18:30:00.000Z');
    assert.equal(payload.first_name, 'Sarah');
    assert.equal(payload.last_name, 'Jenkins');
    assert.equal(payload.phone, '(780) 555-0199');
    assert.equal(payload.email, 'sarah@example.com');
    assert.equal(payload.street_address, '10420 Jasper Ave');
    assert.equal(payload.city, 'Edmonton');
    assert.equal(payload.postal_code, 'T5J 1Z3');
    assert.equal(payload.bedrooms, '3');
    assert.equal(payload.bathrooms, '2');
    assert.equal(payload.service, 'Deep Clean');
    assert.equal(payload.preferred_date, '2026-12-20');
    assert.equal(payload.preferred_time, 'Morning (9 AM - 12 PM)');
    assert.equal(payload.frequency, 'One-Time');
    assert.equal(payload.utm_source, 'google');
    assert.equal(payload.utm_campaign, 'edmonton-deep-clean');
    assert.equal(payload.jobber_quote_number, undefined);
    assert.ok(payload.notes?.includes('Two friendly dogs'));
    assert.ok(payload.notes?.includes('Booking Ref: TDU-482910'));
    assert.ok(payload.notes?.includes('Quoted Range: $210 - $315 CAD'));
    assert.ok(payload.notes?.includes('Add-Ons: Inside Oven, Inside Fridge'));
  });

  it('includes quoteNumber as externalId, total in notes, and jobber_quote_number when provided', () => {
    const payload = buildCrmIntakePayload({
      ...sampleBookingInput,
      quoteNumber: 'QT-1042',
      estimatedTotalCad: 315,
      jobberQuoteNumber: 'JB-9921',
      jobberQuoteUrl: 'https://clienthub.getjobber.com/quotes/9921',
    });

    assert.equal(payload.externalId, 'QT-1042');
    assert.ok(payload.notes?.includes('Quote #: QT-1042'));
    assert.ok(payload.notes?.includes('Quoted Total: $315.00 CAD'));
    assert.equal(
      payload.jobber_quote_number,
      'JB-9921 https://clienthub.getjobber.com/quotes/9921'
    );
  });

  it('skips cleanly and logs visibly when LEAD_INTAKE_SECRET is not set', async () => {
    let fetchCalled = false;
    const mockFetch: typeof fetch = async () => {
      fetchCalled = true;
      return new Response('ok', { status: 200 });
    };

    const record = await sendBookingToCrmIntake(sampleBookingInput, {
      secret: '',
      fetchImpl: mockFetch,
      logger: silentLogger,
    });

    assert.equal(fetchCalled, false);
    assert.equal(record.status, 'skipped_missing_secret');
    assert.equal(record.retried, false);
    assert.equal(getCrmDeliveryLog().length, 1);
    assert.equal(getCrmDeliveryLog()[0].status, 'skipped_missing_secret');
  });

  it('posts to the primary CRM intake endpoint with Bearer auth and exact JSON body', async () => {
    let capturedUrl = '';
    let capturedHeaders: Record<string, string> = {};
    const capturedBodies: CrmIntakePayload[] = [];

    const mockFetch: typeof fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
      capturedBodies.push(JSON.parse(String(init?.body)) as CrmIntakePayload);
      return new Response(JSON.stringify({ ok: true, id: 'lead_123' }), { status: 201 });
    };

    const record = await sendBookingToCrmIntake(
      { ...sampleBookingInput, detectedHost: 'app.tidyupscleaning.com' },
      {
        secret: 'test-secret-token',
        fetchImpl: mockFetch,
        logger: silentLogger,
      }
    );

    assert.equal(capturedUrl, CRM_PRIMARY_INTAKE_URL);
    assert.equal(capturedHeaders['Content-Type'], 'application/json');
    assert.equal(capturedHeaders['Authorization'], 'Bearer test-secret-token');
    assert.equal(capturedBodies.length, 1);
    assert.equal(capturedBodies[0].site, 'Website — app.tidyupscleaning.com');
    assert.equal(capturedBodies[0].service, 'Deep Clean');
    assert.equal(record.status, 'delivered');
    assert.equal(record.httpStatus, 201);
    assert.equal(record.usedMirror, false);
    assert.equal(record.retried, false);
  });

  it('automatically falls back to mirror endpoint when primary returns 503 or fails network', async () => {
    const calledUrls: string[] = [];

    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      calledUrls.push(url);
      if (url === CRM_PRIMARY_INTAKE_URL) {
        return new Response('Service Unavailable', { status: 503 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };

    const record = await sendBookingToCrmIntake(sampleBookingInput, {
      secret: 'test-secret-token',
      fetchImpl: mockFetch,
      logger: silentLogger,
    });

    assert.deepEqual(calledUrls, [CRM_PRIMARY_INTAKE_URL, CRM_MIRROR_INTAKE_URL]);
    assert.equal(record.status, 'delivered');
    assert.equal(record.usedMirror, true);
    assert.equal(record.endpoint, CRM_MIRROR_INTAKE_URL);
  });

  it('safely repairs non-ISO preferred_date on HTTP 400 and retries once', async () => {
    const sentPayloads: CrmIntakePayload[] = [];

    const mockFetch: typeof fetch = async (_input, init) => {
      const body = JSON.parse(String(init?.body)) as CrmIntakePayload;
      sentPayloads.push(body);
      if (sentPayloads.length === 1) {
        return new Response(
          JSON.stringify({ error: 'Invalid preferred_date format, expected YYYY-MM-DD' }),
          { status: 400 }
        );
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };

    const record = await sendBookingToCrmIntake(
      { ...sampleBookingInput, preferredDate: 'ASAP' },
      {
        secret: 'test-secret-token',
        fetchImpl: mockFetch,
        logger: silentLogger,
      }
    );

    assert.equal(sentPayloads.length, 2);
    assert.equal(sentPayloads[0].preferred_date, 'ASAP');
    assert.equal(sentPayloads[1].preferred_date, undefined);
    assert.ok(sentPayloads[1].notes?.includes('Preferred Date: ASAP'));
    assert.equal(record.status, 'delivered');
    assert.equal(record.retried, true);
  });

  it('does NOT fabricate missing required fields on unfixable HTTP 400 and logs failure cleanly', async () => {
    let attempts = 0;

    const mockFetch: typeof fetch = async () => {
      attempts += 1;
      return new Response(JSON.stringify({ error: 'email is required' }), { status: 400 });
    };

    const record = await sendBookingToCrmIntake(
      { ...sampleBookingInput, email: '' },
      {
        secret: 'test-secret-token',
        fetchImpl: mockFetch,
        logger: silentLogger,
      }
    );

    assert.equal(attempts, 1);
    assert.equal(record.status, 'failed');
    assert.equal(record.httpStatus, 400);
    assert.equal(record.retried, false);
    assert.ok(record.error?.includes('email is required'));
  });

  it('buildSafeRetryPayload normalizes phone & postal code safely when CRM complains', () => {
    const base = buildCrmIntakePayload({
      ...sampleBookingInput,
      phone: '+1 (780) 555-0199',
      postalCode: 't5j1z3',
    });

    const fixed = buildSafeRetryPayload(base, 'Invalid phone and postal_code format');
    assert.ok(fixed);
    assert.equal(fixed.phone, '780-555-0199');
    assert.equal(fixed.postal_code, 'T5J 1Z3');
  });
});
