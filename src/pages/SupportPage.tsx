import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  LifeBuoy,
  Loader2,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { saveSupportTicketToFirestore } from '../lib/firebase';

const CATEGORIES = [
  'Reschedule or Modify Booking',
  '24-Hour Satisfaction Re-Clean Request',
  'Entry / Keypad / Parking Update',
  'Invoice or Receipt Copy',
  'Data Deletion Request',
  'General Support Question',
];

interface SupportPageProps {
  onNavigate?: (path: string) => void;
}

export function SupportPage({ onNavigate }: SupportPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const go = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, bookingRef, category, details }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not open support ticket.');

      try {
        await saveSupportTicketToFirestore({
          ticketId: data.ticketId,
          fullName,
          email,
          phone,
          bookingRef,
          category,
          details,
        });
      } catch (fsErr) {
        console.warn('[Support Firestore Sync Warning]', fsErr);
      }

      setTicketId(data.ticketId);
      setDetails('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit support ticket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-widest text-fuchsia-600 dark:text-pink-400 mb-2">
          Customer Care · 24-Hour Guarantee
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E0A3C] dark:text-white mb-3">
          How can we help with your booking?
        </h1>
        <p className="text-base text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
          Need to adjust your arrival window, share a new door code, or request a complimentary touch-up under our 24-hour satisfaction guarantee? Open a priority ticket below.
        </p>
      </div>

      {/* Bright Bold Quick Navigation Links */}
      <div className="rounded-2xl bg-[#0B0620] border border-fuchsia-500/30 px-5 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm">
        <button
          type="button"
          onClick={() => go('/booking')}
          className="inline-flex items-center gap-1.5 font-extrabold text-[#FF4D9D] hover:text-[#F472B6] underline decoration-2 underline-offset-4 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Book Cleaning
        </button>
        <button
          type="button"
          onClick={() => go('/privacy')}
          className="inline-flex items-center gap-1.5 font-extrabold text-[#38BDF8] hover:text-[#7DD3FC] underline decoration-2 underline-offset-4 cursor-pointer"
        >
          <Lock className="h-3.5 w-3.5" />
          Privacy Policy
        </button>
        <button
          type="button"
          onClick={() => go('/t&c')}
          className="inline-flex items-center gap-1.5 font-extrabold text-[#C084FC] hover:text-[#E9D5FF] underline decoration-2 underline-offset-4 cursor-pointer"
        >
          <FileText className="h-3.5 w-3.5" />
          Terms &amp; Conditions
        </button>
        <button
          type="button"
          onClick={() => go('/data-deletion')}
          className="inline-flex items-center gap-1.5 font-extrabold text-[#FB7185] hover:text-[#FDA4AF] underline decoration-2 underline-offset-4 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Data Deletion
        </button>
        <button
          type="button"
          onClick={() => go('/contact')}
          className="inline-flex items-center gap-1.5 font-extrabold text-[#34D399] hover:text-[#6EE7B7] underline decoration-2 underline-offset-4 cursor-pointer"
        >
          <Phone className="h-3.5 w-3.5" />
          Contact Us
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-5">
          <ShieldCheck className="h-5 w-5 text-[#6D28D9] mb-2.5" />
          <h2 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white mb-1">
            24-Hour Re-Clean Guarantee
          </h2>
          <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
            If any spot on your checklist falls short, notify us within 24 hours and we will return to make it right at no charge.
          </p>
        </div>
        <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-5">
          <LifeBuoy className="h-5 w-5 text-[#EC4899] mb-2.5" />
          <h2 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white mb-1">
            Penalty-Free Rescheduling
          </h2>
          <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
            Adjust dates or times freely with at least 24 hours notice prior to your scheduled arrival window.
          </p>
        </div>
        <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 mb-2.5" />
          <h2 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white mb-1">
            Direct Local Support
          </h2>
          <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
            Every ticket goes directly to our Edmonton operations desk—never an overseas call centre.
          </p>
        </div>
      </div>

      <FrequentlyAskedQuestions
        onNavigate={onNavigate}
        onJumpToForm={() => {
          document
            .getElementById('support-ticket-form')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      {ticketId ? (
        <div
          id="support-ticket-form"
          className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#140D26] p-8 text-center space-y-4"
        >
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white">
            Support Ticket Opened
          </h2>
          <p className="text-sm text-slate-600 dark:text-purple-200/80">
            Ticket <span className="font-mono font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">{ticketId}</span> is in our priority queue. Our Edmonton team will follow up shortly.
          </p>
          <button
            type="button"
            onClick={() => setTicketId(null)}
            className="rounded-xl bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Submit Another Request
          </button>
        </div>
      ) : (
        <form
          id="support-ticket-form"
          onSubmit={handleSubmit}
          className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 sm:p-8 space-y-5 scroll-mt-24"
        >
          <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
            Open a Support Ticket
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Booking Reference (Optional)
              </label>
              <input
                type="text"
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
                placeholder="TDU-123456"
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm font-mono text-[#1A0B2E] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
              Details *
            </label>
            <textarea
              rows={4}
              required
              minLength={10}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Tell us what you need help with..."
              className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-2xl tidyups-btn-primary disabled:opacity-60 px-6 py-3 text-sm font-bold cursor-pointer"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Support Ticket
          </button>
        </form>
      )}
    </div>
  );
}
