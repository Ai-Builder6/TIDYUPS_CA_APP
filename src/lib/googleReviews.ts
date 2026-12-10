import { useEffect, useState } from 'react';

export const FALLBACK_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/EyW8hc4kkFQ2CeVg8';
export const BOOK_CLEANING_URL = 'https://app.tidyupscleaning.com/booking';

export interface GoogleReviewItem {
  authorFirstName: string;
  authorUri?: string;
  rating: number;
  relativePublishTimeDescription: string;
  text: string;
  publishTime?: string;
  googleMapsUri?: string;
}

export interface GoogleReviewsResponse {
  configured: boolean;
  status: 'live' | 'fallback';
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string;
  reviews: GoogleReviewItem[];
  fetchedAt?: string;
  cachedUntil?: string;
  message?: string;
}

export function sanitizeExternalHttpUrl(rawUrl: unknown, fallback = FALLBACK_GOOGLE_MAPS_URL): string {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

let clientCachedReviews: GoogleReviewsResponse | null = null;
let inFlightReviewsPromise: Promise<GoogleReviewsResponse> | null = null;

async function fetchReviewsOnce(): Promise<GoogleReviewsResponse> {
  if (clientCachedReviews) {
    return clientCachedReviews;
  }
  if (!inFlightReviewsPromise) {
    inFlightReviewsPromise = fetch('/api/reviews', {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as GoogleReviewsResponse;
      })
      .then((data) => {
        clientCachedReviews = data;
        return data;
      })
      .catch(() => ({
        configured: false,
        status: 'fallback' as const,
        rating: null,
        userRatingCount: null,
        googleMapsUri: FALLBACK_GOOGLE_MAPS_URL,
        reviews: [],
      }))
      .finally(() => {
        inFlightReviewsPromise = null;
      });
  }
  return inFlightReviewsPromise;
}

export function useGoogleReviews() {
  const [data, setData] = useState<GoogleReviewsResponse | null>(() => clientCachedReviews);
  const [loading, setLoading] = useState<boolean>(() => !clientCachedReviews);

  useEffect(() => {
    let active = true;
    if (clientCachedReviews) {
      setData(clientCachedReviews);
      setLoading(false);
      return;
    }

    fetchReviewsOnce().then((result) => {
      if (!active) return;
      setData(result);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return { data, loading };
}
