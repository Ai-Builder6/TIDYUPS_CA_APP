import { useEffect } from 'react';
import {
  ArrowRight,
  ExternalLink,
  MessageSquareQuote,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  FALLBACK_GOOGLE_MAPS_URL,
  sanitizeExternalHttpUrl,
  useGoogleReviews,
} from '../lib/googleReviews';

interface ReviewsPageProps {
  onNavigate?: (path: string) => void;
}

export function GoogleWordmarkBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-200 dark:border-fuchsia-800/80 bg-white dark:bg-[#1E0F3D] px-3 py-1 text-xs font-bold text-slate-700 dark:text-fuchsia-100 shadow-xs">
      <svg
        className="h-3.5 w-3.5 shrink-0"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.74-2.48 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.02 14.03A7.2 7.2 0 0 1 4.65 12c0-.7.13-1.39.37-2.03V6.83H1.01A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.01 5.17l4.01-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.83c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.14 6.98-5.14Z"
        />
      </svg>
      <span>Reviews from Google</span>
    </span>
  );
}

export function StarRatingRow({ rating }: { rating: number }) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="inline-flex items-center gap-0.5 text-amber-400"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${
            index < rounded
              ? 'fill-current text-amber-400'
              : 'text-slate-300 dark:text-fuchsia-900'
          }`}
        />
      ))}
    </div>
  );
}

export function ReviewsPage({ onNavigate }: ReviewsPageProps) {
  const { data, loading } = useGoogleReviews();

  // Google Places API (New) Place Details returns up to 5 reviews sorted by relevance by Google.
  const hasLiveSummary =
    data?.status === 'live' &&
    data.configured &&
    typeof data.rating === 'number' &&
    typeof data.userRatingCount === 'number';
  const liveReviews =
    data?.status === 'live' && data.configured && Array.isArray(data.reviews)
      ? data.reviews
      : [];
  const googleReviewsUrl = sanitizeExternalHttpUrl(
    data?.googleMapsUri,
    FALLBACK_GOOGLE_MAPS_URL
  );

  // Inject AggregateRating / Review JSON-LD dynamically ONLY when live API values exist
  useEffect(() => {
    const existing = document.getElementById('reviews-jsonld');
    if (!hasLiveSummary || !data || data.rating === null || data.userRatingCount === null) {
      if (existing) existing.remove();
      return;
    }

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Tidyups Cleaning Service Inc.',
      url: 'https://tidyups.ca',
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: data.rating,
        reviewCount: data.userRatingCount,
        bestRating: 5,
        worstRating: 1,
      },
      review: liveReviews.map((r) => ({
        '@type': 'Review',
        author: {
          '@type': 'Person',
          name: r.authorFirstName,
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: r.rating,
          bestRating: 5,
          worstRating: 1,
        },
        reviewBody: r.text,
        ...(r.publishTime ? { datePublished: r.publishTime } : {}),
      })),
    };

    const json = JSON.stringify(schema);
    if (existing) {
      existing.textContent = json;
    } else {
      const script = document.createElement('script');
      script.id = 'reviews-jsonld';
      script.type = 'application/ld+json';
      script.textContent = json;
      document.head.appendChild(script);
    }

    return () => {
      document.getElementById('reviews-jsonld')?.remove();
    };
  }, [hasLiveSummary, data, liveReviews]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      {/* Page Header */}
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-200 dark:border-fuchsia-800/80 bg-fuchsia-50 dark:bg-[#1E0F3D] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
          <MessageSquareQuote className="h-3.5 w-3.5 text-[#EC4899]" />
          <span>Verified Google Business Profile</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1E0A3C] dark:text-white leading-tight">
          Customer Reviews — Tidyups Cleaning Service Inc.
        </h1>
      </header>

      {/* Top Summary Block */}
      <section
        aria-label="Google Review Summary"
        className="rounded-3xl border-2 border-fuchsia-200/80 dark:border-fuchsia-800/70 bg-gradient-to-br from-[#FFF5FD] via-white to-[#F3E8FF] dark:from-[#160A30] dark:via-[#150B2E] dark:to-[#240B3B] p-6 sm:p-9 shadow-md tidyups-glow-card"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <GoogleWordmarkBadge />

            {loading ? (
              <div className="space-y-2 py-1" aria-busy="true">
                <div className="h-8 w-56 rounded-xl bg-fuchsia-100 dark:bg-fuchsia-950/60 animate-pulse" />
                <div className="h-4 w-72 rounded-lg bg-fuchsia-100/80 dark:bg-fuchsia-950/40 animate-pulse" />
              </div>
            ) : hasLiveSummary && data && data.rating !== null && data.userRatingCount !== null ? (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display text-4xl sm:text-5xl font-bold text-[#1E0A3C] dark:text-white tabular-nums">
                    {data.rating.toFixed(1)}
                  </span>
                  <div className="space-y-1">
                    <StarRatingRow rating={data.rating} />
                    <p className="text-sm font-bold text-slate-700 dark:text-fuchsia-100/90 tabular-nums">
                      Based on {data.userRatingCount.toLocaleString()} Google reviews
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E0A3C] dark:text-white">
                  See our reviews on Google
                </h2>
                <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 max-w-xl">
                  Read what Edmonton homeowners, tenants, and businesses say on our official Google Business Profile.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#1E0F3D] hover:border-[#EC4899] px-5 py-3 text-sm font-bold text-[#1E0A3C] dark:text-white transition-colors shadow-sm"
            >
              Read all our reviews on Google
              <ExternalLink className="h-4 w-4 text-[#EC4899]" />
            </a>

            <button
              type="button"
              onClick={() => onNavigate?.('/booking')}
              className="inline-flex items-center gap-2 rounded-2xl tidyups-btn-primary px-6 py-3 text-sm font-bold shadow-md cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Book a cleaning
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Live Review Cards Grid — only rendered when real Google Places API reviews are returned */}
      {!loading && liveReviews.length > 0 && (
        <section aria-label="Customer Reviews from Google" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveReviews.map((review, index) => (
              <article
                key={`${review.authorFirstName}-${review.publishTime || review.relativePublishTimeDescription || index}`}
                className="flex flex-col justify-between rounded-3xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-6 shadow-sm tidyups-glow-card"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StarRatingRow rating={review.rating} />
                    {review.relativePublishTimeDescription && (
                      <span className="text-xs font-semibold text-slate-500 dark:text-fuchsia-200/75">
                        {review.relativePublishTimeDescription}
                      </span>
                    )}
                  </div>

                  {review.text && (
                    <p className="text-sm text-slate-700 dark:text-fuchsia-100/90 leading-relaxed whitespace-pre-line">
                      {review.text}
                    </p>
                  )}
                </div>

                <footer className="mt-5 pt-4 border-t border-fuchsia-100 dark:border-fuchsia-900/50 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#1E0A3C] dark:text-white">
                    {review.authorFirstName}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
                    Google Review
                  </span>
                </footer>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
