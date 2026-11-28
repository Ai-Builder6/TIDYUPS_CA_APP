import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/siteData';

type FaqCategory =
  | 'All'
  | 'Booking & Quotes'
  | 'Services & Supplies'
  | 'Scheduling & Access'
  | 'Guarantee & Privacy';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
  actionLabel?: string;
  actionPath?: string;
}

const FAQ_CATEGORIES: FaqCategory[] = [
  'All',
  'Booking & Quotes',
  'Services & Supplies',
  'Scheduling & Access',
  'Guarantee & Privacy',
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'how-to-book-quote',
    category: 'Booking & Quotes',
    question: 'How do I book a cleaning and receive my personalized quote?',
    answer:
      'Use our online booking page to speak or type your home details, select your service type, room count, and any add-ons, and choose your preferred arrival window. Our Edmonton dispatch team reviews your exact home requirements and confirms your personalized quote prior to crew arrival.',
    actionLabel: 'Open Booking Page',
    actionPath: '/booking',
  },
  {
    id: 'service-areas',
    category: 'Booking & Quotes',
    question: 'Which communities around Edmonton do Tidyups crews serve?',
    answer:
      'Our local WCB-insured crews serve Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc, Beaumont, Stony Plain, Fort Saskatchewan, Devon, and Nisku 7 days a week from 8:00 AM to 8:00 PM.',
    actionLabel: 'Explore All 10 Service Areas',
    actionPath: '/locations',
  },
  {
    id: 'supplies-provided',
    category: 'Services & Supplies',
    question: 'Do I need to provide cleaning supplies, vacuums, or equipment?',
    answer:
      'No—our crews arrive fully equipped with HEPA-filtered vacuums, colour-coded microfibre cloths, and eco-friendly, biodegradable, pet- and kid-safe cleaning solutions. If you prefer us to use a specialty product for delicate stone or hardwood, simply leave a note on your booking.',
  },
  {
    id: 'standard-vs-deep-vs-moveout',
    category: 'Services & Supplies',
    question:
      'What is the difference between Home Cleaning, Deep Cleaning, and Move-Out Cleaning?',
    answer:
      'Home Cleaning maintains kitchens, bathrooms, bedrooms, and living areas on a one-time or recurring schedule. Deep Cleaning adds intensive detailing such as baseboards, door frames, light fixtures, and buildup removal. Move-Out and Move-In Cleaning covers empty-home checklists including inside cabinets, closets, and appliances to help protect rental deposits or prep for closing.',
    actionLabel: 'Compare All 16 Services',
    actionPath: '/services',
  },
  {
    id: 'popular-addons',
    category: 'Services & Supplies',
    question: 'What optional add-ons can I include with my visit?',
    answer:
      'You can add inside oven detailing, inside fridge & freezer cleaning, interior window glass and tracks, inside empty kitchen/bath cabinets, wall spot wiping, or extra pet-hair detailing directly inside the booking form.',
    actionLabel: 'Customize Your Booking',
    actionPath: '/booking',
  },
  {
    id: 'reschedule-cancel',
    category: 'Scheduling & Access',
    question: 'How do I reschedule, modify, or cancel an existing appointment?',
    answer:
      'You can reschedule or cancel free of charge with at least 24 hours notice before your scheduled arrival window. Open a support ticket below with your booking reference (e.g., TDU-123456) or call our local Edmonton desk at 833-843-9877 or 587-742-2500.',
  },
  {
    id: 'home-access-codes',
    category: 'Scheduling & Access',
    question: 'Do I need to be home during the cleaning, and how do I share entry codes?',
    answer:
      'No, you do not need to be home. You can securely share keypad codes, buzzer numbers, lockbox instructions, or concierge sign-in notes in the booking form or via a Support Ticket. Our crews lock up carefully upon completion.',
  },
  {
    id: 'insured-vetted',
    category: 'Guarantee & Privacy',
    question: 'Are Tidyups cleaners background-checked, insured, and WCB-covered?',
    answer:
      'Yes. Every Tidyups Cleaning Service Inc. team member is background-checked, trained on our room-by-room checklists, and fully covered by Alberta WCB and commercial general liability insurance.',
  },
  {
    id: 'satisfaction-guarantee',
    category: 'Guarantee & Privacy',
    question: 'How does the 24-Hour Satisfaction Re-Clean Guarantee work?',
    answer:
      'If any checklist area does not meet your expectations, notify us within 24 hours of your visit via our support form below or email support@tidyups.ca. Our Edmonton team will promptly return for a complimentary touch-up.',
  },
  {
    id: 'invoices-and-data-deletion',
    category: 'Guarantee & Privacy',
    question: 'How do I request an invoice copy or delete my personal booking data?',
    answer:
      'For invoice copies, choose "Invoice or Receipt Copy" in the support form below. To permanently erase your booking history, street addresses, or saved door codes under Alberta PIPA, submit a verified request on our dedicated Data Deletion page.',
    actionLabel: 'Open Data Deletion Page',
    actionPath: '/data-deletion',
  },
];

interface FrequentlyAskedQuestionsProps {
  onNavigate?: (path: string) => void;
  onJumpToForm?: () => void;
}

export function FrequentlyAskedQuestions({
  onNavigate,
  onJumpToForm,
}: FrequentlyAskedQuestionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleAction = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  return (
    <section
      aria-labelledby="support-faq-heading"
      className="rounded-3xl border-2 border-fuchsia-200/80 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] p-6 sm:p-8 space-y-6 shadow-md tidyups-glow-card"
    >
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-fuchsia-600 dark:text-pink-400">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Quick Self-Service Answers</span>
          </p>
          <h2
            id="support-faq-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E0A3C] dark:text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 max-w-2xl">
            Find instant answers about booking, supplies, arrival windows, and guarantees before opening a support ticket.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-fuchsia-500 dark:text-pink-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search booking, supplies, codes..."
            aria-label="Search Frequently Asked Questions"
            className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-fuchsia-50/40 dark:bg-[#100724] pl-10 pr-9 py-2.5 text-sm text-[#1E0A3C] dark:text-white placeholder:text-slate-400 dark:placeholder:text-fuchsia-300/50 focus:border-[#EC4899] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear FAQ search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-fuchsia-600 dark:hover:text-pink-300 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Category Filter Controls */}
      <div
        role="tablist"
        aria-label="Filter FAQ by topic"
        className="flex flex-wrap items-center gap-2 border-b border-fuchsia-100 dark:border-fuchsia-900/60 pb-4"
      >
        {FAQ_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] text-white shadow-sm'
                  : 'bg-fuchsia-50/80 dark:bg-[#1E103C] text-slate-700 dark:text-fuchsia-100/85 hover:bg-fuchsia-100 dark:hover:bg-fuchsia-950/70'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Accordion List */}
      {filteredFaqs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-fuchsia-300 dark:border-fuchsia-800 bg-fuchsia-50/40 dark:bg-[#100724] p-8 text-center space-y-3">
          <p className="text-sm font-bold text-[#1E0A3C] dark:text-white">
            No FAQ matched &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-200/75">
            Try another keyword, view all categories, or submit your question directly to our Edmonton team below.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="rounded-xl border-2 border-fuchsia-300 dark:border-fuchsia-700 px-4 py-2 text-xs font-bold text-fuchsia-700 dark:text-pink-300 hover:bg-fuchsia-100/60 dark:hover:bg-fuchsia-950/60 cursor-pointer"
          >
            Show All Questions
          </button>
        </div>
      ) : (
        <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/60">
          {filteredFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left group cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-fuchsia-600 dark:text-cyan-300">
                      {item.category}
                    </span>
                    <span className="block font-display text-base sm:text-lg font-bold text-[#1E0A3C] dark:text-white group-hover:text-fuchsia-700 dark:group-hover:text-pink-300 transition-colors">
                      {item.question}
                    </span>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all ${
                      isOpen
                        ? 'bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white rotate-180'
                        : 'bg-fuchsia-50 dark:bg-[#1E103C] text-fuchsia-700 dark:text-pink-300 group-hover:bg-fuchsia-100 dark:group-hover:bg-fuchsia-950'
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="pb-5 pr-2 sm:pr-12 space-y-3 text-sm sm:text-base text-slate-700 dark:text-fuchsia-100/85 leading-relaxed"
                  >
                    <p>{item.answer}</p>
                    {item.actionLabel && item.actionPath && (
                      <button
                        type="button"
                        onClick={() => handleAction(item.actionPath!)}
                        className="inline-flex items-center gap-1.5 text-sm font-extrabold text-fuchsia-600 dark:text-[#38BDF8] hover:text-purple-700 dark:hover:text-cyan-200 underline decoration-2 underline-offset-4 cursor-pointer"
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Still Need Help Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] px-5 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="font-display text-base font-bold text-white">
            Still have a question about a specific booking?
          </p>
          <p className="text-xs sm:text-sm text-white/90">
            Call {BUSINESS_INFO.phoneDisplay} ({BUSINESS_INFO.phoneVanity}) or open a priority support ticket right below.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onJumpToForm && (
            <button
              type="button"
              onClick={onJumpToForm}
              className="whitespace-nowrap rounded-xl bg-white text-[#9333EA] hover:bg-fuchsia-50 px-4 py-2 text-xs sm:text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              Open Support Ticket
            </button>
          )}
          <button
            type="button"
            onClick={() => handleAction('/booking')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FDE047]" />
            Book Now
          </button>
        </div>
      </div>
    </section>
  );
}
