import { ArrowLeft, ArrowRight, Check, Clock, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { BUSINESS_INFO, SERVICES, type ServiceItem } from '../data/siteData';

interface ServiceDetailPageProps {
  service: ServiceItem;
  onNavigate: (path: string) => void;
}

export function ServiceDetailPage({ service, onNavigate }: ServiceDetailPageProps) {
  const related = SERVICES.filter(
    (s) => s.slug !== service.slug && s.category === service.category
  ).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <button
        type="button"
        onClick={() => onNavigate('/services')}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9333EA] dark:text-[#F472B6] hover:underline mb-8 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        All 16 Services
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Editorial Content */}
        <div className="lg:col-span-8 space-y-10">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-3">
              <span>{service.category}</span>
              <span>·</span>
              <span>Edmonton, Leduc, Beaumont &amp; Surrounding Areas</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1E0A3C] dark:text-white mb-4">
              {service.name} in Edmonton
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-fuchsia-100/85 leading-relaxed">
              {service.description}
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 shadow-md">
            <img
              src={service.image}
              alt={`${service.name} by Tidyups Cleaning Service Inc.`}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          {/* Room-by-Room Checklist */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#1E0A3C] dark:text-white">
              What’s Included in Our Checklist
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {service.checklist.map((section) => (
                <div
                  key={section.room}
                  className="rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-6 shadow-sm"
                >
                  <h3 className="font-display text-lg font-bold text-[#9333EA] dark:text-[#F472B6] mb-3">
                    {section.room}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-fuchsia-100/85">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1E0A3C] dark:text-white">
              Common Questions
            </h2>
            <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/60 rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E]">
              {service.faqs.map((faq) => (
                <div key={faq.q} className="p-6">
                  <h3 className="font-display text-base font-bold text-[#1E0A3C] dark:text-white mb-2">
                    {faq.q}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Vibrant Booking Card (Zero Prices) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] shadow-xl tidyups-glow-card">
            <div className="bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] p-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Custom Flat-Rate Quote
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-pink-100">
                  <Clock className="h-3.5 w-3.5" />
                  {service.estimatedDuration}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-pink-50">
                Personalized to your home size &amp; checklist — confirmed by our Edmonton dispatch team before arrival.
              </p>
            </div>

            <div className="p-6 space-y-5">
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-fuchsia-100/90">
                {service.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(`/booking?service=${encodeURIComponent(service.name)}`)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl tidyups-btn-primary px-5 py-3.5 text-sm font-bold cursor-pointer"
                >
                  Book {service.shortName}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-fuchsia-200 dark:border-fuchsia-800 px-5 py-3 text-sm font-bold text-[#1E0A3C] dark:text-white hover:border-[#EC4899] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#EC4899]" />
                  Call {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-fuchsia-50 dark:bg-[#1E0F3D] p-3.5 text-xs text-slate-600 dark:text-fuchsia-100/85">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                <span>
                  Backed by our 24-hour Tidyups Satisfaction Re-Clean Guarantee across Greater Edmonton.
                </span>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#150B2E] p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
                Related Services
              </h3>
              <ul className="space-y-2">
                {related.map((rel) => (
                  <li key={rel.slug}>
                    <button
                      type="button"
                      onClick={() => onNavigate(rel.slug)}
                      className="flex w-full items-center justify-between text-left text-sm font-semibold text-[#1E0A3C] dark:text-fuchsia-100 hover:text-[#EC4899] py-1 cursor-pointer"
                    >
                      <span>{rel.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#EC4899]" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
