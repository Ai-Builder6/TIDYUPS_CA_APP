import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  ExternalLink,
  Leaf,
  MapPin,
  Mic,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICES, TESTIMONIALS, type ServiceItem } from '../data/siteData';
import { LOCATIONS } from '../data/locationsData';
import {
  FALLBACK_GOOGLE_MAPS_URL,
  sanitizeExternalHttpUrl,
  useGoogleReviews,
} from '../lib/googleReviews';
import { GoogleWordmarkBadge, StarRatingRow } from './ReviewsPage';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'All' | ServiceItem['category']> = [
  'All',
  'Residential',
  'Move & Turnover',
  'Commercial',
  'Specialty',
];

const IMG_HERO_CLEANER = '/assets/aistudio/Smiling_Cleaning_Professional_in_Modern_Kitchen-10_3a978fab.png';
const IMG_NEON_BUNNY = '/assets/aistudio/ChatGPT_Image_Jun_20__2026__04_24_45_PM_-_Copy_a24d4023.png';
const IMG_BOOK_BANNER = '/assets/aistudio/Copy_of_833_Banner_001_-_Copy_de5f6067.png';

export function HomePage({ onNavigate }: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceItem['category']>('All');
  const { data: googleReviewsData, loading: googleReviewsLoading } = useGoogleReviews();

  const hasLiveGoogleReviews =
    googleReviewsData?.status === 'live' &&
    googleReviewsData.configured &&
    typeof googleReviewsData.rating === 'number' &&
    typeof googleReviewsData.userRatingCount === 'number';
  const homepageGoogleReviews =
    hasLiveGoogleReviews && Array.isArray(googleReviewsData?.reviews)
      ? googleReviewsData.reviews.slice(0, 3)
      : [];
  const googleReviewsUrl = sanitizeExternalHttpUrl(
    googleReviewsData?.googleMapsUri,
    FALLBACK_GOOGLE_MAPS_URL
  );

  const visibleServices =
    selectedCategory === 'All'
      ? SERVICES.slice(0, 8)
      : SERVICES.filter((s) => s.category === selectedCategory);

  return (
    <div>
      {/* 1. Vibrant Bright & Dark Hero featuring Official Tidyups Cleaner */}
      <section className="relative overflow-hidden border-b border-fuchsia-200/70 dark:border-fuchsia-900/60 bg-gradient-to-br from-[#FFF5FD] via-[#FDF2FF] to-[#F3E8FF] dark:from-[#0E0521] dark:via-[#19093A] dark:to-[#290B3D]">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#EC4899]/18 dark:bg-[#EC4899]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#06B6D4]/15 dark:bg-[#8B5CF6]/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
                <span>Edmonton, Leduc &amp; Beaumont</span>
                <span className="text-[#EC4899]">·</span>
                <span>Open 7 Days · 8 AM – 8 PM</span>
                <span className="text-[#EC4899]">·</span>
                <span>WCB Insured</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.06] tracking-tight text-[#1E0A3C] dark:text-white">
                Spotless Edmonton homes, cleaned with{' '}
                <span className="tidyups-gradient-text">bright eco-safe care.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700 dark:text-fuchsia-100/85 leading-relaxed max-w-xl">
                From weekly residential upkeep and deep seasonal resets to deposit-ready move-out and commercial cleaning—speak or tap to book our vetted Greater Edmonton crews in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex items-center gap-2 rounded-2xl tidyups-btn-primary px-7 py-3.5 text-sm sm:text-base font-bold cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Book Your Clean
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#1B0E38] px-5 py-3.5 text-sm sm:text-base font-bold text-[#1E0A3C] dark:text-white hover:border-[#EC4899] transition-colors shadow-sm"
                >
                  <Phone className="h-4 w-4 text-[#EC4899]" />
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-fuchsia-200/70 dark:border-fuchsia-800/60 text-sm text-slate-700 dark:text-fuchsia-100">
                <span className="inline-flex items-center gap-1.5 font-bold tabular-nums">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {BUSINESS_INFO.rating} / 5 ({BUSINESS_INFO.reviewCount}+ reviews)
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Leaf className="h-4 w-4 text-emerald-500" />
                  Plant-based &amp; pet-safe
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="h-4 w-4 text-[#9333EA] dark:text-[#F472B6]" />
                  24-hr re-clean guarantee
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border-2 border-fuchsia-300/80 dark:border-fuchsia-600/60 shadow-2xl bg-white dark:bg-[#150B2E] tidyups-glow-card">
                <img
                  src={IMG_HERO_CLEANER}
                  alt="Smiling Tidyups Cleaning Service Inc. professional in a sunlit modern kitchen"
                  className="aspect-[16/11] w-full object-cover object-top"
                />
                <div className="grid grid-cols-3 divide-x divide-fuchsia-100 dark:divide-fuchsia-800/60 bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] px-4 py-4 text-center text-white">
                  <div>
                    <div className="font-display text-lg sm:text-xl font-bold tabular-nums">16</div>
                    <div className="text-xs text-pink-100 font-medium">Cleaning Services</div>
                  </div>
                  <div>
                    <div className="font-display text-lg sm:text-xl font-bold tabular-nums">10</div>
                    <div className="text-xs text-pink-100 font-medium">Alberta Communities</div>
                  </div>
                  <div>
                    <div className="font-display text-lg sm:text-xl font-bold tabular-nums">7 Days</div>
                    <div className="text-xs text-pink-100 font-medium">Local Dispatch</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Capabilities Asymmetric Showcase (Zero Prices) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
              Signature Services
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E0A3C] dark:text-white">
              Built for real Alberta living—from winter grit to move-out inspections.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9333EA] dark:text-[#F472B6] hover:underline cursor-pointer"
          >
            Compare all 16 services
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary Wide Feature Card */}
          <div className="lg:col-span-7 overflow-hidden rounded-3xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] flex flex-col shadow-sm tidyups-glow-card">
            <img
              src="/src/assets/images/service_move_out_1795827256665.jpg"
              alt="Empty immaculately cleaned Edmonton home ready for move-out inspection"
              className="h-64 sm:h-72 w-full object-cover"
            />
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold mb-2">
                  <span className="text-[#EC4899] uppercase tracking-wider">
                    Move &amp; Turnover · Most Requested
                  </span>
                  <span className="font-mono text-[#9333EA] dark:text-[#22D3EE]">
                    Custom Flat-Rate Quote
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1E0A3C] dark:text-white mb-2">
                  Move-Out &amp; Landlord Inspection Cleaning
                </h3>
                <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed mb-5">
                  Inside oven, inside fridge, inside every kitchen and bath cabinet, baseboards, and closets—mapped directly to Alberta tenancy inspection checklists with a 24-hour walkthrough guarantee.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/move-out-cleaning-edmonton')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9333EA] dark:text-[#F472B6] hover:underline cursor-pointer"
                >
                  See Move-Out Checklist
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/booking?service=Move%20Out%20Cleaning')}
                  className="inline-flex items-center gap-1.5 rounded-xl tidyups-btn-primary px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  Request Move-Out Clean
                </button>
              </div>
            </div>
          </div>

          {/* Right Stacked Pair */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="overflow-hidden rounded-3xl border-2 border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#150B2E] grid grid-cols-1 sm:grid-cols-5 flex-1 shadow-sm tidyups-glow-card">
              <img
                src="/src/assets/images/service_deep_kitchen_1795827255218.jpg"
                alt="Spotless deep-cleaned kitchen counter and stainless steel stove"
                className="sm:col-span-2 h-44 sm:h-full w-full object-cover"
              />
              <div className="sm:col-span-3 p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#22D3EE] mb-1">
                    Top-to-Bottom Detail
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1E0A3C] dark:text-white mb-1.5">
                    Deep Seasonal Reset
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
                    Hand-wiped baseboards, cabinet fronts, range hood degreasing, and bathroom mineral descaling.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/deep-cleaning-edmonton')}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#EC4899] hover:underline cursor-pointer"
                >
                  Explore Deep Cleaning <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border-2 border-cyan-200 dark:border-cyan-800/60 bg-white dark:bg-[#150B2E] grid grid-cols-1 sm:grid-cols-5 flex-1 shadow-sm tidyups-glow-card">
              <img
                src="/src/assets/images/service_commercial_office_1795827257222.jpg"
                alt="Modern glass Edmonton office cleaned after hours by Tidyups commercial crew"
                className="sm:col-span-2 h-44 sm:h-full w-full object-cover"
              />
              <div className="sm:col-span-3 p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0891B2] dark:text-[#22D3EE] mb-1">
                    After-Hours Janitorial
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1E0A3C] dark:text-white mb-1.5">
                    Commercial &amp; Office Care
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
                    After-hours Edmonton, Leduc &amp; Nisku janitorial crews for clinics, showrooms, and corporate suites.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/commercial-office-cleaning-edmonton')}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#9333EA] dark:text-[#F472B6] hover:underline cursor-pointer"
                >
                  Explore Commercial <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Neon Voice-Active Booking Spotlight Banner with Uploaded Sparkle Bunny */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#1A0638] via-[#4C1D95] to-[#9D174D] text-white border-2 border-fuchsia-500/50 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-11 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-200">
                <Mic className="h-3.5 w-3.5 text-[#F472B6]" />
                Voice &amp; Text Booking App · app.tidyups.ca
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Hands full? Speak your cleaning request and watch the form fill itself.
              </h2>
              <p className="text-sm sm:text-base text-pink-100/90 max-w-xl leading-relaxed">
                Say “3 bedroom deep clean in Beaumont next Tuesday morning with inside oven” — our voice assistant parses your rooms, date, extras, and street address automatically.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#EC4899] to-[#22D3EE] hover:brightness-110 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Launch Voice Booking App
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 h-full">
              <img
                src={IMG_NEON_BUNNY}
                alt="Tidyups neon sparkle bunny mascot dashing with purple and pink magic trail"
                className="h-64 sm:h-72 lg:h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive 16-Service Explorer (Zero Prices) */}
      <section className="border-t border-fuchsia-200/70 dark:border-fuchsia-900/60 bg-gradient-to-b from-white via-[#FFF7FE] to-white dark:from-[#0F0622] dark:via-[#150930] dark:to-[#0F0622] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
                Full Service Catalog
              </p>
              <h2 className="font-display text-3xl font-bold text-[#1E0A3C] dark:text-white">
                16 Cleaning Packages for Every Space
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-[#EC4899] to-[#9333EA] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1B0E38] border border-fuchsia-200 dark:border-fuchsia-800 text-slate-700 dark:text-fuchsia-100 hover:border-[#EC4899]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleServices.map((service) => (
              <div
                key={service.slug}
                className="group flex flex-col justify-between rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-5 hover:border-[#EC4899] transition-all shadow-sm tidyups-glow-card"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-[#9333EA] dark:text-[#F472B6]">
                      {service.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-cyan-300">
                      <Clock className="h-3 w-3" />
                      {service.estimatedDuration}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#1E0A3C] dark:text-white mb-2 group-hover:text-[#EC4899] transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-fuchsia-100/75 leading-relaxed mb-4">
                    {service.tagline}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-fuchsia-100 dark:border-fuchsia-900/50 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => onNavigate(service.slug)}
                    className="text-slate-700 dark:text-fuchsia-100 hover:text-[#9333EA] cursor-pointer"
                  >
                    Checklist
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/booking?service=${encodeURIComponent(service.name)}`)}
                    className="inline-flex items-center gap-1 text-[#EC4899] hover:underline cursor-pointer"
                  >
                    Book Now <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#1B0E38] px-6 py-3 text-sm font-bold text-[#9333EA] dark:text-[#F472B6] hover:border-[#EC4899] transition-colors cursor-pointer"
            >
              Browse All 16 Services
              <ArrowRight className="h-4 w-4 text-[#EC4899]" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Edmonton House Cleaners Book Today Visual Promo + 10 Greater Edmonton Communities */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
        <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-gradient-to-br from-fuchsia-50 via-white to-purple-100/70 dark:from-[#1A0B38] dark:via-[#140A2B] dark:to-[#290B3D] grid grid-cols-1 lg:grid-cols-12 items-center shadow-md tidyups-glow-card">
          <div className="lg:col-span-5">
            <img
              src={IMG_BOOK_BANNER}
              alt="Edmonton House Cleaners — Home Cleaning You Trust, Book Today"
              className="h-full w-full max-h-80 lg:max-h-96 object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899]">
              833-TIDYUPS · Fast Online Scheduling
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E0A3C] dark:text-white leading-tight">
              Home Cleaning You Trust Across Edmonton, Leduc &amp; Beaumont
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-fuchsia-100/85 leading-relaxed">
              Reserve your preferred date and arrival window online in under a minute—our local Edmonton coordinators confirm your personalized quote and send 15-minute text-ahead notifications on cleaning day.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/booking')}
                className="inline-flex items-center gap-2 rounded-2xl tidyups-btn-primary px-6 py-3 text-sm font-bold cursor-pointer"
              >
                Book Today
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#1B0E38] px-5 py-3 text-sm font-bold text-[#1E0A3C] dark:text-white"
              >
                <Phone className="h-4 w-4 text-[#EC4899]" />
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
              Local Greater Edmonton Coverage
            </p>
            <h2 className="font-display text-3xl font-bold text-[#1E0A3C] dark:text-white">
              Dispatched daily from Chappelle SW across 10 Alberta communities.
            </h2>
            <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
              Serving Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc, Beaumont, Stony Plain, Fort Saskatchewan, Devon, and Nisku. Click any community to explore local coverage.
            </p>
            <ul className="space-y-2 pt-2 text-sm text-slate-700 dark:text-fuchsia-100">
              {[
                'Arrival windows with 15-minute text-ahead notice',
                'Keypad, smart-lock, and downtown concierge access',
                'Background-checked, bonded & WCB-covered local pros',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/locations')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9333EA] dark:text-[#22D3EE] hover:underline cursor-pointer"
              >
                Open Interactive Coverage Map
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {LOCATIONS.map((loc) => (
              <button
                key={loc.slug}
                type="button"
                onClick={() => onNavigate(loc.slug)}
                className="text-left rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-4 hover:border-[#EC4899] transition-all cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-1.5 text-[#EC4899] mb-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-display text-sm font-bold text-[#1E0A3C] dark:text-white">
                    {loc.city}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-fuchsia-200/70 truncate">
                  {loc.region}
                </p>
                <p className="mt-2 font-mono text-[11px] font-semibold text-[#9333EA] dark:text-[#22D3EE]">
                  {loc.postalPrefixes.slice(0, 3).join(' · ')}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Local Testimonials */}
      <section className="border-t border-fuchsia-200/70 dark:border-fuchsia-900/60 bg-gradient-to-b from-[#FFF5FD] to-white dark:from-[#120728] dark:to-[#0B051A] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
              4.8-Star Local Reputation
            </p>
            <h2 className="font-display text-3xl font-bold text-[#1E0A3C] dark:text-white">
              Trusted by Edmonton homeowners, tenants &amp; office managers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-6 shadow-sm tidyups-glow-card"
              >
                <div>
                  <div
                    className="flex items-center gap-0.5 text-amber-400 mb-3"
                    aria-label="5 out of 5 stars"
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-sm text-slate-700 dark:text-fuchsia-100/90 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-fuchsia-100 dark:border-fuchsia-900/50">
                  <div className="text-sm font-bold text-[#1E0A3C] dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-xs font-medium text-[#9333EA] dark:text-[#F472B6]">
                    {item.location} · {item.service}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7. What our customers say — Live Google Reviews (24h cached) */}
      <section
        aria-label="What our customers say"
        className="border-t border-fuchsia-200/70 dark:border-fuchsia-900/60 bg-gradient-to-br from-[#FFF5FD] via-white to-[#F3E8FF] dark:from-[#14082C] dark:via-[#0E0520] dark:to-[#1E0A3C] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <GoogleWordmarkBadge />
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E0A3C] dark:text-white">
                What our customers say
              </h2>

              {googleReviewsLoading ? (
                <div className="h-6 w-52 rounded-lg bg-fuchsia-100 dark:bg-fuchsia-950/60 animate-pulse" />
              ) : hasLiveGoogleReviews &&
                googleReviewsData &&
                googleReviewsData.rating !== null &&
                googleReviewsData.userRatingCount !== null ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-[#1E0A3C] dark:text-white tabular-nums">
                    {googleReviewsData.rating.toFixed(1)}
                  </span>
                  <StarRatingRow rating={googleReviewsData.rating} />
                  <span className="text-sm font-bold text-slate-700 dark:text-fuchsia-100/90 tabular-nums">
                    ({googleReviewsData.userRatingCount.toLocaleString()} Google reviews)
                  </span>
                </div>
              ) : (
                <p className="text-base font-bold text-[#9333EA] dark:text-[#F472B6]">
                  See our reviews on Google
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#1E0F3D] hover:border-[#EC4899] px-5 py-3 text-sm font-bold text-[#1E0A3C] dark:text-white transition-colors shadow-sm"
              >
                Read all our reviews on Google
                <ExternalLink className="h-4 w-4 text-[#EC4899]" />
              </a>

              <a
                href="/reviews"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/reviews');
                }}
                className="inline-flex items-center gap-2 rounded-2xl tidyups-btn-primary px-6 py-3 text-sm font-bold shadow-md"
              >
                Read more reviews
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {!googleReviewsLoading && homepageGoogleReviews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {homepageGoogleReviews.map((review, index) => (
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
          )}
        </div>
      </section>
    </div>
  );
}
