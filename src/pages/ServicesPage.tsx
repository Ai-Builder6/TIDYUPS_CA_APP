import { useState } from 'react';
import { ArrowRight, Clock, Search, Check, Sparkles } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/siteData';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'All' | ServiceItem['category']> = [
  'All',
  'Residential',
  'Move & Turnover',
  'Commercial',
  'Specialty',
];

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const [category, setCategory] = useState<'All' | ServiceItem['category']>('All');
  const [query, setQuery] = useState('');

  const filtered = SERVICES.filter((s) => {
    const matchesCat = category === 'All' || s.category === category;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.tagline.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
          16 Specialized Services · Greater Edmonton, Leduc &amp; Beaumont
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1E0A3C] dark:text-white mb-4">
          Cleaning services tailored for every{' '}
          <span className="tidyups-gradient-text">Edmonton home and workplace.</span>
        </h1>
        <p className="text-base text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
          Every visit includes commercial HEPA equipment, biodegradable plant-based cleaning solutions, background-checked pros, and our 24-hour satisfaction re-clean guarantee.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-fuchsia-200/70 dark:border-fuchsia-900/60 mb-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                category === cat
                  ? 'bg-gradient-to-r from-[#EC4899] to-[#9333EA] text-white shadow-sm'
                  : 'bg-white dark:bg-[#150B2E] border-2 border-fuchsia-100 dark:border-fuchsia-900/60 text-slate-700 dark:text-fuchsia-100 hover:border-[#EC4899]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#EC4899]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services (e.g. oven, condo)..."
            className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] pl-10 pr-3.5 py-2 text-sm text-[#1E0A3C] dark:text-white placeholder:text-slate-400 focus:border-[#EC4899] focus:outline-none"
          />
        </div>
      </div>

      {/* Services Grid (Zero Public Prices) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((service) => (
          <article
            key={service.slug}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] hover:border-[#EC4899] transition-all shadow-sm tidyups-glow-card"
          >
            <div>
              <div className="aspect-[16/9] w-full overflow-hidden bg-fuchsia-50 dark:bg-[#1D0F3D]">
                <img
                  src={service.image}
                  alt={service.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#9333EA] dark:text-[#F472B6]">
                    {service.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-slate-500 dark:text-cyan-300">
                    <Clock className="h-3.5 w-3.5" />
                    {service.estimatedDuration}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white mb-2">
                  {service.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed mb-4">
                  {service.tagline}
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-fuchsia-100/85">
                  {service.highlights.slice(0, 2).map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-fuchsia-100 dark:border-fuchsia-900/50 bg-fuchsia-50/40 dark:bg-[#1B0E38]/60 px-6 py-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6] flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-[#EC4899]" />
                  Tailored Quote
                </span>
                <span className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                  Confirmed by dispatch
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate(service.slug)}
                  className="text-xs font-bold text-slate-700 dark:text-fuchsia-100 hover:text-[#9333EA] cursor-pointer"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(`/booking?service=${encodeURIComponent(service.name)}`)}
                  className="inline-flex items-center gap-1 rounded-xl tidyups-btn-primary px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  Book
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-3xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-12 text-center">
          <p className="text-sm text-slate-600 dark:text-fuchsia-100/80">
            No services match “{query}”. Try clearing the filter or call 1-833-843-9877 for custom requests.
          </p>
        </div>
      )}
    </div>
  );
}
