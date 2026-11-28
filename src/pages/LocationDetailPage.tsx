import { ArrowLeft, ArrowRight, Check, Clock, MapPin } from 'lucide-react';
import type { ServiceLocation } from '../data/locationsData';
import { ServiceAreaMap } from '../components/ServiceAreaMap';

interface LocationDetailPageProps {
  location: ServiceLocation;
  onNavigate: (path: string) => void;
}

export function LocationDetailPage({ location, onNavigate }: LocationDetailPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-12">
      <button
        type="button"
        onClick={() => onNavigate('/locations')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-purple-200/80 hover:text-[#6D28D9] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        All 10 Service Areas
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-3">
              <span>{location.region}</span>
              <span>·</span>
              <span className="font-mono">Postal: {location.postalPrefixes.join(', ')}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-4">
              {location.city} Cleaning Services
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-purple-200/80 leading-relaxed">
              {location.description}
            </p>
          </div>

          <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              Why {location.city} Residents Choose Tidyups
            </h2>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-purple-100/90">
              {location.localHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              {location.city} Neighbourhoods We Serve
            </h2>
            <div className="flex flex-wrap gap-2">
              {location.neighborhoods.map((hood) => (
                <span
                  key={hood}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-100 dark:border-purple-900/60 bg-[#FDFBFF] dark:bg-[#1B1233] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-purple-100"
                >
                  <MapPin className="h-3 w-3 text-[#EC4899]" />
                  {hood}
                </span>
              ))}
            </div>
          </div>

          {location.faq.length > 0 && (
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] divide-y divide-purple-100 dark:divide-purple-900/60">
              {location.faq.map((item) => (
                <div key={item.q} className="p-6">
                  <h3 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white mb-1.5">
                    {item.q}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-purple-200/80">{item.a}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] shadow-xl tidyups-glow-card">
            <div className="bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] p-5 text-white">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
                <Clock className="h-4 w-4" />
                Dispatch from HQ: {location.driveTimeFromHq}
              </div>
              <h2 className="font-display text-2xl font-bold mt-1">
                Book a {location.city} Crew
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-fuchsia-100/80">
                Most requested in {location.city}: {location.popularServices.join(', ')}.
              </p>
              <button
                type="button"
                onClick={() => onNavigate(`/booking?area=${encodeURIComponent(location.city)}`)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl tidyups-btn-primary px-5 py-3.5 text-sm font-bold cursor-pointer"
              >
                Start {location.city} Booking
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <ServiceAreaMap onNavigate={onNavigate} focusLocation={location} />
        </div>
      </div>
    </div>
  );
}
