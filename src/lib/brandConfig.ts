export type BrandEdition = 'tidyupscleaning' | 'tidyups.ca';
export type SubdomainRole = 'main' | 'app' | 'preview' | 'hub';

export interface BrandProfile {
  edition: BrandEdition;
  brandName: string;
  shortName: string;
  primaryDomain: string;
  secondaryDomain: string;
  appDomain: string;
  bookingPortalUrl: string;
  previewHost: string;
  hubHost: string;
  supportEmail: string;
  bookingEmail: string;
  phoneDisplay: string;
  phoneHref: string;
  address: string;
}

export interface BrandContext {
  edition: BrandEdition;
  role: SubdomainRole;
  isNoIndex: boolean;
  detectedHost: string;
  profile: BrandProfile;
}

export const DEFAULT_BRAND_EDITION: BrandEdition = 'tidyups.ca';

export const BRAND_PROFILES: Record<BrandEdition, BrandProfile> = {
  'tidyups.ca': {
    edition: 'tidyups.ca',
    brandName: 'Tidyups Cleaning Service Inc.',
    shortName: 'Tidyups',
    primaryDomain: 'https://tidyups.ca',
    secondaryDomain: 'https://www.tidyups.ca',
    appDomain: 'https://app.tidyups.ca',
    bookingPortalUrl: 'https://app.tidyups.ca/booking',
    previewHost: 'pre.tidyups.ca',
    hubHost: 'hub.tidyups.ca',
    supportEmail: 'support@tidyups.ca',
    bookingEmail: 'booking@tidyups.ca',
    phoneDisplay: '1-833-843-9877',
    phoneHref: 'tel:+18338439877',
    address: '8306 Chappelle Way SW, Edmonton, AB T6W 4L3',
  },
  tidyupscleaning: {
    edition: 'tidyupscleaning',
    brandName: 'Tidyups Cleaning Service Inc.',
    shortName: 'Tidyups',
    primaryDomain: 'https://tidyupscleaning.com',
    secondaryDomain: 'https://833tidyups.com',
    appDomain: 'https://app.tidyupscleaning.com',
    bookingPortalUrl: 'https://app.tidyupscleaning.com/booking',
    previewHost: 'pre.tidyupscleaning.com',
    hubHost: 'hub.tidyupscleaning.com',
    supportEmail: 'support@tidyupscleaning.com',
    bookingEmail: 'booking@tidyupscleaning.com',
    phoneDisplay: '1-833-843-9877',
    phoneHref: 'tel:+18338439877',
    address: '8306 Chappelle Way SW, Edmonton, AB T6W 4L3',
  },
};

export function normalizeBrandEdition(val?: string | null): BrandEdition | null {
  if (!val) return null;
  const cleaned = val.trim().toLowerCase();
  if (cleaned === 'tidyups.ca' || cleaned === 'ca' || cleaned === 'tidyups-ca') {
    return 'tidyups.ca';
  }
  if (cleaned === 'tidyupscleaning' || cleaned === 'tidyupscleaning.com' || cleaned === 'com') {
    return 'tidyupscleaning';
  }
  return null;
}

export function resolveBrandFromHost(rawHost: string, envEdition?: string): BrandContext {
  const host = (rawHost || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');

  let edition: BrandEdition = normalizeBrandEdition(envEdition) ?? DEFAULT_BRAND_EDITION;
  let role: SubdomainRole = 'main';

  if (host === 'app.tidyups.ca' || host === 'app.tidyupscleaning.com') {
    role = 'app';
    edition = host.endsWith('.ca') ? 'tidyups.ca' : 'tidyupscleaning';
  } else if (host === 'pre.tidyups.ca' || host === 'pre.tidyupscleaning.com') {
    role = 'preview';
    edition = host.endsWith('.ca') ? 'tidyups.ca' : 'tidyupscleaning';
  } else if (host === 'hub.tidyups.ca' || host === 'hub.tidyupscleaning.com') {
    role = 'hub';
    edition = host.endsWith('.ca') ? 'tidyups.ca' : 'tidyupscleaning';
  } else if (host === 'tidyups.ca' || host === 'www.tidyups.ca' || host.endsWith('.tidyups.ca')) {
    edition = 'tidyups.ca';
    role = 'main';
  } else if (
    host === 'tidyupscleaning.com' ||
    host === 'www.tidyupscleaning.com' ||
    host === '833tidyups.com' ||
    host === 'www.833tidyups.com'
  ) {
    edition = 'tidyupscleaning';
    role = 'main';
  }

  return {
    edition,
    role,
    isNoIndex: role === 'preview' || role === 'hub',
    detectedHost: host,
    profile: BRAND_PROFILES[edition],
  };
}

export function getClientBrandContext(): BrandContext {
  const host = typeof window !== 'undefined' ? window.location.host : '';
  const envEd =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_BRAND_EDITION as string | undefined)
      : undefined;
  return resolveBrandFromHost(host, envEd);
}
