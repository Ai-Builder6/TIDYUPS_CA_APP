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
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-2">
          10 Greater Edmonton Communities
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-4">
          Local cleaning crews across Edmonton & surrounding Alberta cities.
        </h1>
        <p className="text-base text-slate-600 dark:text-purple-200/80 leading-relaxed">
          Headquartered at 8306 Chappelle Way SW in Edmonton, our insured crews serve residential neighbourhoods, condos, and commercial parks 7 days a week. Click any pin or community card below.
        </p>
      </div>

      <ServiceAreaMap onNavigate={onNavigate} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LOCATIONS.map((loc) => (
          <article
            key={loc.slug}
            className="flex flex-col justify-between rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-purple-300/75 mb-2">
                <span>{loc.region}</span>
                <span className="font-mono">{loc.postalPrefixes.slice(0, 3).join(', ')}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-[#6D28D9] dark:text-[#C4B5FD]" />
                {loc.city}, AB
              </h2>
              <p className="text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed mb-4">
                {loc.tagline}
              </p>
              <p className="text-xs text-slate-500 dark:text-purple-300/70 mb-4">
                <strong className="text-slate-700 dark:text-purple-100">Areas:</strong>{' '}
                {loc.neighborhoods.slice(0, 5).join(', ')}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-purple-50 dark:border-purple-900/50 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onNavigate(loc.slug)}
                className="text-[#1A0B2E] dark:text-purple-100 hover:text-[#6D28D9] cursor-pointer"
              >
                View {loc.city} Guide
              </button>
              <button
                type="button"
                onClick={() => onNavigate(`/booking?area=${encodeURIComponent(loc.city)}`)}
                className="inline-flex items-center gap-1 text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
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
