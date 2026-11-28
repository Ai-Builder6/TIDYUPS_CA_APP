import { ArrowRight, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locationsData';
import { ServiceAreaMap } from '../components/ServiceAreaMap';

interface LocationsPageProps {
  onNavigate: (path: string) => void;
}

export function LocationsPage({ onNavigate }: LocationsPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
          10 Greater Edmonton Communities
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1E0A3C] dark:text-white mb-4">
          Local cleaning crews across{' '}
          <span className="tidyups-gradient-text">Edmonton, Leduc, Beaumont &amp; beyond.</span>
        </h1>
        <p className="text-base text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
          Headquartered at 8306 Chappelle Way SW in Edmonton, our insured crews serve Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc, Beaumont, Stony Plain, Fort Saskatchewan, Devon, and Nisku 7 days a week.
        </p>
      </div>

      <ServiceAreaMap onNavigate={onNavigate} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LOCATIONS.map((loc) => (
          <article
            key={loc.slug}
            className="flex flex-col justify-between rounded-3xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-6 hover:border-[#EC4899] transition-all shadow-sm tidyups-glow-card"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#9333EA] dark:text-[#F472B6]">{loc.region}</span>
                <span className="font-mono text-slate-500 dark:text-cyan-300">
                  {loc.postalPrefixes.slice(0, 3).join(', ')}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-[#EC4899]" />
                {loc.city}, AB
              </h2>
              <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed mb-4">
                {loc.tagline}
              </p>
              <p className="text-xs text-slate-500 dark:text-fuchsia-200/70 mb-4">
                <strong className="text-slate-700 dark:text-fuchsia-100">Areas:</strong>{' '}
                {loc.neighborhoods.slice(0, 5).join(', ')}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-fuchsia-100 dark:border-fuchsia-900/50 text-xs font-bold">
              <button
                type="button"
                onClick={() => onNavigate(loc.slug)}
                className="text-slate-700 dark:text-fuchsia-100 hover:text-[#9333EA] cursor-pointer"
              >
                View {loc.city} Guide
              </button>
              <button
                type="button"
                onClick={() => onNavigate(`/booking?area=${encodeURIComponent(loc.city)}`)}
                className="inline-flex items-center gap-1 text-[#EC4899] hover:underline cursor-pointer"
              >
                Book in {loc.city}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
