import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import { FAQ_PAGE_ITEMS } from '../data/siteData';

interface FaqPageProps {
  onNavigate: (path: string) => void;
}

const FAQ_PHONE_DISPLAY = '587-742-2500';
const FAQ_PHONE_HREF = 'tel:+15877422500';

export function FaqPage({ onNavigate }: FaqPageProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_PAGE_ITEMS[0].id);

  // Ensure FAQPage Schema.org structured data (JSON-LD) is present in <head> on client navigation
  useEffect(() => {
    const existing = document.getElementById('faqpage-jsonld');
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_PAGE_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };

    if (existing) {
      existing.textContent = JSON.stringify(schema);
      return () => {
        existing.remove();
      };
    }

    const script = document.createElement('script');
    script.id = 'faqpage-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      {/* Header */}
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-200 dark:border-fuchsia-800/80 bg-fuchsia-50 dark:bg-[#1E0F3D] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
          <HelpCircle className="h-3.5 w-3.5 text-[#EC4899]" />
          <span>Edmonton &amp; Area FAQ</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1E0A3C] dark:text-white leading-tight">
          Frequently Asked Questions — Tidyups Cleaning Service Inc.
        </h1>
        <p className="text-base sm:text-lg text-slate-700 dark:text-fuchsia-100/85 leading-relaxed max-w-2xl">
          Questions about booking a clean with Tidyups? Here are the answers we give most often.
        </p>
      </header>

      {/* Single-Column Mobile-Friendly Accordion */}
      <section
        aria-label="Frequently Asked Questions"
        className="rounded-3xl border-2 border-fuchsia-200/80 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] p-4 sm:p-8 shadow-md tidyups-glow-card"
      >
        <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/60">
          {FAQ_PAGE_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 py-4 sm:py-5 text-left group cursor-pointer"
                >
                  <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-fuchsia-50 dark:bg-[#1E103C] font-mono text-xs font-bold text-[#9333EA] dark:text-[#F472B6]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-base sm:text-xl font-bold text-[#1E0A3C] dark:text-white group-hover:text-[#9333EA] dark:group-hover:text-[#F472B6] transition-colors">
                      {item.question}
                    </span>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
                      isOpen
                        ? 'bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white rotate-180 shadow-sm'
                        : 'bg-fuchsia-50 dark:bg-[#1E103C] text-fuchsia-700 dark:text-pink-300 group-hover:bg-fuchsia-100 dark:group-hover:bg-fuchsia-950'
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${item.id}`}
                    className="pb-5 pl-10 sm:pl-11 pr-2 sm:pr-10 text-sm sm:text-base text-slate-700 dark:text-fuchsia-100/90 leading-relaxed"
                  >
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Call-to-Action Block */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#6D28D9] via-[#A21CAF] to-[#EC4899] p-6 sm:p-9 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="font-display text-xl sm:text-2xl font-bold leading-snug text-white">
              Still have a question? Call or text us at{' '}
              <a
                href={FAQ_PHONE_HREF}
                className="underline decoration-2 underline-offset-4 text-[#FDE047] hover:text-white whitespace-nowrap"
              >
                {FAQ_PHONE_DISPLAY}
              </a>
              , or book online.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={FAQ_PHONE_HREF}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 px-5 py-3 text-sm font-bold text-white transition-colors whitespace-nowrap"
            >
              <Phone className="h-4 w-4 text-[#FDE047]" />
              {FAQ_PHONE_DISPLAY}
            </a>
            <a
              href="/booking"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/booking');
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-white text-[#9333EA] hover:bg-fuchsia-50 px-6 py-3 text-sm font-extrabold shadow-md transition-colors whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-[#EC4899]" />
              Book Online
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
