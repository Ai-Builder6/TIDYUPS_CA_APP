import { FileText, HelpCircle, Lock, Phone, Sparkles, Trash2 } from 'lucide-react';
import { BUSINESS_INFO } from '../data/siteData';

interface LegalPageProps {
  mode: 'terms' | 'privacy';
  onNavigate?: (path: string) => void;
}

export function LegalPage({ mode, onNavigate }: LegalPageProps) {
  const go = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  const BrightQuickNav = () => (
    <div className="rounded-2xl bg-[#0B0620] border border-fuchsia-500/30 px-5 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm">
      <button
        type="button"
        onClick={() => go('/privacy')}
        className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8] hover:text-[#7DD3FC] underline decoration-2 underline-offset-4 cursor-pointer"
      >
        <Lock className="h-3.5 w-3.5" />
        Privacy Policy
      </button>
      <button
        type="button"
        onClick={() => go('/t&c')}
        className="inline-flex items-center gap-1.5 font-bold text-[#C084FC] hover:text-[#E9D5FF] underline decoration-2 underline-offset-4 cursor-pointer"
      >
        <FileText className="h-3.5 w-3.5" />
        Terms &amp; Conditions
      </button>
      <button
        type="button"
        onClick={() => go('/data-deletion')}
        className="inline-flex items-center gap-1.5 font-bold text-[#FB7185] hover:text-[#FDA4AF] underline decoration-2 underline-offset-4 cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Data Deletion
      </button>
      <button
        type="button"
        onClick={() => go('/support')}
        className="inline-flex items-center gap-1.5 font-bold text-[#FACC15] hover:text-[#FDE047] underline decoration-2 underline-offset-4 cursor-pointer"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        Support
      </button>
      <button
        type="button"
        onClick={() => go('/contact')}
        className="inline-flex items-center gap-1.5 font-bold text-[#34D399] hover:text-[#6EE7B7] underline decoration-2 underline-offset-4 cursor-pointer"
      >
        <Phone className="h-3.5 w-3.5" />
        Contact
      </button>
      <button
        type="button"
        onClick={() => go('/booking')}
        className="inline-flex items-center gap-1.5 font-bold text-[#FF4D9D] hover:text-[#F472B6] underline decoration-2 underline-offset-4 cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Booking
      </button>
    </div>
  );

  if (mode === 'privacy') {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-fuchsia-600 dark:text-pink-400 mb-2">
            Legal &amp; Privacy · Alberta PIPA Compliant
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E0A3C] dark:text-white mb-2">
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-fuchsia-200/70">
            Effective 2026 · {BUSINESS_INFO.name}
          </p>
        </div>

        <BrightQuickNav />

        <div className="space-y-6 text-sm sm:text-base text-slate-700 dark:text-fuchsia-100/85 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
              1. Information We Collect
            </h2>
            <p>
              When you book a cleaning service, submit a contact inquiry, or open a support ticket on tidyups.ca or app.tidyups.ca, we collect only the information necessary to schedule and deliver your cleaning: your name, phone number, email address, property street address, entry instructions, and service preferences.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
              2. How We Use &amp; Protect Your Data
            </h2>
            <p>
              Your booking details are used solely to dispatch your Edmonton cleaning crew, send appointment updates, and provide invoices. We never sell or rent customer personal data to third-party marketers. Records are stored securely with strict owner-only access controls.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
              3. Google Maps &amp; Address Autocomplete
            </h2>
            <p>
              Our booking and service-area pages incorporate Google Maps Platform features (including Places street-address autocomplete and interactive maps). By using these features, you are also bound by the{' '}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-fuchsia-600 dark:text-cyan-300 underline decoration-2 underline-offset-2"
              >
                Google Maps/Google Earth Additional Terms of Service
              </a>{' '}
              and the{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-fuchsia-600 dark:text-cyan-300 underline decoration-2 underline-offset-2"
              >
                Google Privacy Policy
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
              4. Requesting Data Deletion
            </h2>
            <p>
              You may request permanent deletion of your booking history, contact messages, or saved property details at any time using our self-service{' '}
              <button
                type="button"
                onClick={() => go('/data-deletion')}
                className="font-extrabold text-[#EC4899] dark:text-[#FB7185] underline decoration-2 underline-offset-2 cursor-pointer"
              >
                Data Deletion Request Page
              </button>
              , by emailing{' '}
              <a
                href={`mailto:${BUSINESS_INFO.supportEmail}`}
                className="font-bold text-purple-700 dark:text-cyan-300 underline"
              >
                {BUSINESS_INFO.supportEmail}
              </a>
              , or by writing to {BUSINESS_INFO.address}.
            </p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-fuchsia-600 dark:text-pink-400 mb-2">
          Service Agreement · Edmonton, AB
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E0A3C] dark:text-white mb-2">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs font-mono text-slate-500 dark:text-fuchsia-200/70">
          Effective 2026 · {BUSINESS_INFO.name}
        </p>
      </div>

      <BrightQuickNav />

      <div className="space-y-6 text-sm sm:text-base text-slate-700 dark:text-fuchsia-100/85 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
            1. Booking, Custom Quotes &amp; Arrival Windows
          </h2>
          <p>
            Online booking requests allow our Edmonton dispatch team to review your room count, square footage band, and selected add-ons and confirm your personalized quote before crew arrival. Arrival windows allow our crews reasonable flexibility for Edmonton traffic and weather conditions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
            2. 24-Hour Satisfaction Guarantee
          </h2>
          <p>
            If any item included in your cleaning checklist does not meet your expectations, contact us within 24 hours of service completion via {BUSINESS_INFO.supportEmail} or {BUSINESS_INFO.phoneDisplay}, and we will promptly arrange a complimentary touch-up.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
            3. Cancellations &amp; Rescheduling
          </h2>
          <p>
            You may reschedule or cancel free of charge with at least 24 hours notice prior to your scheduled arrival window. Same-day cancellations or lockout visits where crews cannot gain access may incur a dispatch fee.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
            4. Safety, Insurance &amp; Privacy
          </h2>
          <p>
            All Tidyups pros are covered by Alberta WCB and commercial general liability insurance. For crew safety, cleaners do not climb higher than a 2-step stool, move heavy furniture exceeding 40 lbs, or handle biohazardous waste. To review how we protect or erase customer information, visit our{' '}
            <button
              type="button"
              onClick={() => go('/privacy')}
              className="font-bold text-purple-700 dark:text-cyan-300 underline cursor-pointer"
            >
              Privacy Policy
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => go('/data-deletion')}
              className="font-bold text-[#EC4899] dark:text-[#FB7185] underline cursor-pointer"
            >
              Data Deletion
            </button>{' '}
            pages.
          </p>
        </section>
      </div>
    </div>
  );
}
