import { ArrowLeft, ArrowRight, Check, Clock, Phone, ShieldCheck } from 'lucide-react';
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
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-purple-200/80 hover:text-[#6D28D9] mb-8 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        All 16 Services
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Editorial Content */}
        <div className="lg:col-span-8 space-y-10">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-3">
              <span>{service.category}</span>
              <span>·</span>
              <span>Edmonton & Surrounding Areas</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-4">
              {service.name} in Edmonton
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-purple-200/80 leading-relaxed">
              {service.description}
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-purple-100 dark:border-purple-900/60">
            <img
              src={service.image}
              alt={`${service.name} by Tidyups Cleaning Service Inc.`}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          {/* Room-by-Room Checklist */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white">
              What’s Included in Our Checklist
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {service.checklist.map((section) => (
                <div
                  key={section.room}
                  className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6"
                >
                  <h3 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white mb-3">
                    {section.room}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-purple-200/85">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]" />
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
            <h2 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white">
              Common Questions
            </h2>
            <div className="divide-y divide-purple-100 dark:divide-purple-900/60 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26]">
              {service.faqs.map((faq) => (
                <div key={faq.q} className="p-6">
                  <h3 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white mb-2">
                    {faq.q}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Booking Summary Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="rounded-2xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#140D26] p-6 shadow-sm space-y-5">
            <div className="flex items-baseline justify-between border-b border-purple-100 dark:border-purple-900/60 pb-4">
              <div>
                <span className="text-xs text-slate-500 dark:text-purple-300/70 block">Starting Rate</span>
                <span className="font-mono text-3xl font-bold text-[#1A0B2E] dark:text-white tabular-nums">
                  ${service.startingPriceCad}
                </span>
                <span className="ml-1 text-xs text-slate-500 dark:text-purple-300/70">CAD</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-600 dark:text-purple-200">
                <Clock className="h-3.5 w-3.5 text-[#6D28D9]" />
                {service.estimatedDuration}
              </span>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-purple-100/90">
              {service.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate(`/booking?service=${encodeURIComponent(service.name)}`)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-5 py-3.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Book {service.shortName}
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-5 py-3 text-sm font-semibold text-[#1A0B2E] dark:text-white hover:border-purple-400 transition-colors"
              >
                <Phone className="h-4 w-4 text-[#6D28D9]" />
                Call {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/40 p-3.5 text-xs text-slate-600 dark:text-purple-200/80">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD] mt-0.5" />
              <span>Backed by our 24-hour Tidyups Satisfaction Re-Clean Guarantee across Greater Edmonton.</span>
            </div>
          </div>

          {related.length > 0 && (
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-purple-300/75">
                Related Services
              </h3>
              <ul className="space-y-2">
                {related.map((rel) => (
                  <li key={rel.slug}>
                    <button
                      type="button"
                      onClick={() => onNavigate(rel.slug)}
                      className="flex w-full items-center justify-between text-left text-sm font-medium text-[#1A0B2E] dark:text-purple-100 hover:text-[#6D28D9] dark:hover:text-[#C4B5FD] py-1 cursor-pointer"
                    >
                      <span>{rel.name}</span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">${rel.startingPriceCad}+</span>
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
