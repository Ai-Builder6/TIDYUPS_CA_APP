import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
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

export function HomePage({ onNavigate }: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceItem['category']>('All');

  const visibleServices =
    selectedCategory === 'All'
      ? SERVICES.slice(0, 8)
      : SERVICES.filter((s) => s.category === selectedCategory);

  return (
    <div>
      {/* 1. Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-purple-100/80 dark:border-purple-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                <span>Edmonton, Alberta</span>
                <span className="text-purple-300 dark:text-purple-700">·</span>
                <span>Open 7 Days · 8 AM – 8 PM</span>
                <span className="text-purple-300 dark:text-purple-700">·</span>
                <span>WCB Insured</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.06] tracking-tight text-[#1A0B2E] dark:text-white">
                Spotless Edmonton homes, cleaned with eco-safe precision.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-purple-200/80 leading-relaxed max-w-xl">
                From recurring weekly upkeep and deep seasonal resets to deposit-ready move-out and commercial cleaning—speak or tap to book our vetted local crews in under two minutes.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm transition-colors cursor-pointer"
                >
                  Book Your Clean
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#140D26] px-5 py-3.5 text-sm sm:text-base font-semibold text-[#1A0B2E] dark:text-white hover:border-purple-400 transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#EC4899]" />
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>

              {/* Clean inline proof bar (no badge soup) */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-purple-100 dark:border-purple-900/60 text-sm text-slate-700 dark:text-purple-100/90">
                <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {BUSINESS_INFO.rating} / 5 ({BUSINESS_INFO.reviewCount}+ reviews)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Plant-based & pet-safe
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#6D28D9] dark:text-[#C4B5FD]" />
                  24-hr re-clean guarantee
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-purple-100 dark:border-purple-800/60 shadow-lg bg-purple-50 dark:bg-[#140D26]">
                <img
                  src="/src/assets/images/hero_edmonton_home_1795827254492.jpg"
                  alt="Sunlit spotless modern Edmonton living room and kitchen cleaned by Tidyups"
                  className="aspect-[16/11] w-full object-cover"
                />
                <div className="grid grid-cols-3 divide-x divide-purple-100 dark:divide-purple-900/60 bg-white/95 dark:bg-[#120B24]/95 px-4 py-3.5 text-center backdrop-blur-sm">
                  <div>
                    <div className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white tabular-nums">16</div>
                    <div className="text-xs text-slate-500 dark:text-purple-300/75">Specialized Services</div>
                  </div>
                  <div>
                    <div className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white tabular-nums">10</div>
                    <div className="text-xs text-slate-500 dark:text-purple-300/75">Edmonton Metro Areas</div>
                  </div>
                  <div>
                    <div className="font-display text-lg font-bold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">15%</div>
                    <div className="text-xs text-slate-500 dark:text-purple-300/75">Weekly Plan Savings</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Capabilities Asymmetric Showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EC4899] mb-2">
              Signature Services
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A0B2E] dark:text-white">
              Built for real Alberta living—from winter grit to move-out inspections.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
          >
            Compare all 16 services
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary Wide Feature Card */}
          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] flex flex-col">
            <img
              src="/src/assets/images/service_move_out_1795827256665.jpg"
              alt="Empty immaculately cleaned Edmonton home ready for move-out inspection"
              className="h-64 sm:h-72 w-full object-cover"
            />
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-purple-300/75 mb-2">
                  <span>Move & Turnover · Most Requested</span>
                  <span className="font-mono font-semibold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                    From $299 CAD
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white mb-2">
                  Move-Out & Landlord Inspection Cleaning
                </h3>
                <p className="text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed mb-5">
                  Inside oven, inside fridge, inside every kitchen and bath cabinet, baseboards, and closets—mapped directly to Alberta tenancy inspection checklists with a 24-hour walkthrough guarantee.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/move-out-cleaning-edmonton')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                >
                  See Move-Out Checklist
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/booking?service=Move%20Out%20Cleaning')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EC4899] hover:underline cursor-pointer"
                >
                  Book Move-Out
                </button>
              </div>
            </div>
          </div>

          {/* Right Stacked Pair */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="overflow-hidden rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] grid grid-cols-1 sm:grid-cols-5 flex-1">
              <img
                src="/src/assets/images/service_deep_kitchen_1795827255218.jpg"
                alt="Spotless deep-cleaned kitchen counter and stainless steel stove"
                className="sm:col-span-2 h-44 sm:h-full w-full object-cover"
              />
              <div className="sm:col-span-3 p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono font-semibold text-[#6D28D9] dark:text-[#C4B5FD] mb-1 tabular-nums">
                    From $249 CAD
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white mb-1.5">
                    Deep Seasonal Reset
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                    Hand-wiped baseboards, cabinet fronts, range hood degreasing, and bathroom mineral descaling.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/deep-cleaning-edmonton')}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                >
                  Explore Deep Cleaning <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] grid grid-cols-1 sm:grid-cols-5 flex-1">
              <img
                src="/src/assets/images/service_commercial_office_1795827257222.jpg"
                alt="Modern glass Edmonton office cleaned after hours by Tidyups commercial crew"
                className="sm:col-span-2 h-44 sm:h-full w-full object-cover"
              />
              <div className="sm:col-span-3 p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono font-semibold text-[#6D28D9] dark:text-[#C4B5FD] mb-1 tabular-nums">
                    From $195 CAD
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white mb-1.5">
                    Commercial & Office Care
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                    After-hours Edmonton & Nisku janitorial crews for clinics, showrooms, and corporate suites.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/commercial-office-cleaning-edmonton')}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                >
                  Explore Commercial <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Voice-Active Booking Spotlight Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-[#1A0B2E] dark:bg-[#180E33] px-6 py-10 sm:px-12 sm:py-12 text-white border border-purple-800/60">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F472B6]">
                <Mic className="h-4 w-4" />
                Voice & Text Booking App · app.tidyups.ca
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Hands full? Just speak your cleaning request and watch the form fill itself.
              </h2>
              <p className="text-sm sm:text-base text-purple-200/85 max-w-2xl leading-relaxed">
                Say “3 bedroom deep clean in Windermere next Tuesday morning with inside oven” — our booking assistant parses your rooms, date, add-ons, and street address automatically.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('/booking')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Launch Voice Booking App
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive 16-Service Explorer */}
      <section className="border-t border-purple-100 dark:border-purple-900/50 bg-white/70 dark:bg-[#0E091E]/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-2">
                Full Service Catalog
              </p>
              <h2 className="font-display text-3xl font-bold text-[#1A0B2E] dark:text-white">
                16 Cleaning Packages for Every Space
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-purple-100 dark:border-purple-900/60 pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#6D28D9] text-white'
                      : 'text-slate-600 dark:text-purple-200/80 hover:bg-purple-50 dark:hover:bg-purple-900/40'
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
                className="group flex flex-col justify-between rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-5 hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-purple-300/75 mb-2">
                    <span>{service.category}</span>
                    <span className="font-mono font-semibold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                      ${service.startingPriceCad}+
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white mb-2 group-hover:text-[#6D28D9] dark:group-hover:text-[#C4B5FD] transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-purple-200/75 leading-relaxed mb-4">
                    {service.tagline}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-purple-50 dark:border-purple-900/50 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => onNavigate(service.slug)}
                    className="text-[#1A0B2E] dark:text-purple-100 hover:text-[#6D28D9] dark:hover:text-[#C4B5FD] cursor-pointer"
                  >
                    Checklist
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/booking?service=${encodeURIComponent(service.name)}`)}
                    className="inline-flex items-center gap-1 text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                  >
                    Book <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#140D26] px-5 py-2.5 text-sm font-semibold text-[#1A0B2E] dark:text-white hover:border-purple-400 transition-colors cursor-pointer"
            >
              Browse All 16 Services
              <ArrowRight className="h-4 w-4 text-[#6D28D9]" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. 10 Greater Edmonton Communities */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
              Local Greater Edmonton Coverage
            </p>
            <h2 className="font-display text-3xl font-bold text-[#1A0B2E] dark:text-white">
              Dispatched daily from Chappelle SW across 10 Alberta communities.
            </h2>
            <p className="text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
              No hidden mileage surprises inside Greater Edmonton. Select your community to see local neighbourhoods, postal coverage, and popular services.
            </p>
            <ul className="space-y-2 pt-2 text-sm text-slate-700 dark:text-purple-100">
              {[
                'Arrival windows with 15-minute text-ahead notice',
                'Keypad, smart-lock, and downtown concierge access',
                'Background-checked, bonded & WCB-covered local pros',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/locations')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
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
                className="text-left rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-4 hover:border-purple-300 dark:hover:border-purple-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#6D28D9] dark:text-[#C4B5FD] mb-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-display text-sm font-bold text-[#1A0B2E] dark:text-white">
                    {loc.city}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-purple-300/70 truncate">
                  {loc.region}
                </p>
                <p className="mt-2 font-mono text-[11px] text-slate-400 dark:text-purple-400/70">
                  {loc.postalPrefixes.slice(0, 3).join(' · ')}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Attributable Local Testimonials */}
      <section className="border-t border-purple-100 dark:border-purple-900/50 bg-white/70 dark:bg-[#0E091E]/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EC4899] mb-2">
              4.8-Star Local Reputation
            </p>
            <h2 className="font-display text-3xl font-bold text-[#1A0B2E] dark:text-white">
              Trusted by Edmonton homeowners, tenants & office managers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400 mb-3" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-sm text-slate-700 dark:text-purple-100/90 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-purple-50 dark:border-purple-900/50">
                  <div className="text-sm font-semibold text-[#1A0B2E] dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-purple-300/75">
                    {item.location} · {item.service}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
