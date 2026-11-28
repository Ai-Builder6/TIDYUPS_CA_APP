import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/siteData';
import { saveSupportTicketToFirestore } from '../lib/firebase';

interface DataDeletionPageProps {
  onNavigate: (path: string) => void;
}

const DATA_SCOPES = [
  {
    id: 'bookings',
    label: 'Booking History & Property Addresses',
    desc: 'Scheduled visits, home sizes, street addresses, and service preferences.',
  },
  {
    id: 'entry_notes',
    label: 'Door Codes, Lockbox & Entry Instructions',
    desc: 'Any saved keypad codes, buzzer details, or parking notes.',
  },
  {
    id: 'communications',
    label: 'Contact Messages & Support Tickets',
    desc: 'Past inquiries, support requests, and voice/text booking transcripts.',
  },
  {
    id: 'all',
    label: 'All Personal Records Associated With My Email / Phone',
    desc: 'Complete erasure of all non-statutory personal data held by Tidyups.',
  },
];

export function DataDeletionPage({ onNavigate }: DataDeletionPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['all']);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  const toggleScope = (id: string) => {
    setSelectedScopes((prev) => {
      if (id === 'all') {
        return prev.includes('all') ? [] : ['all'];
      }
      const withoutAll = prev.filter((item) => item !== 'all');
      if (withoutAll.includes(id)) {
        return withoutAll.filter((item) => item !== id);
      }
      return [...withoutAll, id];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedScopes.length === 0) {
      setError('Please select at least one data category to delete.');
      return;
    }
    if (!confirmed) {
      setError('Please confirm that you want to submit a permanent data deletion request.');
      return;
    }

    setIsSubmitting(true);
    try {
      const scopeLabels = DATA_SCOPES.filter((s) => selectedScopes.includes(s.id))
        .map((s) => s.label)
        .join(', ');

      const details = [
        `[DATA DELETION REQUEST]`,
        `Requested Scope: ${scopeLabels}`,
        additionalNotes.trim() ? `Notes: ${additionalNotes.trim()}` : 'Notes: None provided',
      ].join('\n');

      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          bookingRef,
          category: 'Data Deletion Request',
          details,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit data deletion request.');
      }

      try {
        await saveSupportTicketToFirestore({
          ticketId: data.ticketId,
          fullName,
          email,
          phone,
          bookingRef,
          category: 'Data Deletion Request',
          details,
        });
      } catch (fsErr) {
        console.warn('[Data Deletion Firestore Sync Warning]', fsErr);
      }

      setConfirmationId(data.ticketId);
      setAdditionalNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your request right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] p-7 sm:p-10 text-white shadow-xl">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-cyan-200 mb-3">
          <Trash2 className="h-4 w-4 text-[#FACC15]" />
          <span>Privacy Rights · Alberta PIPA &amp; App Data Controls</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
          User Data Deletion Request
        </h1>
        <p className="text-sm sm:text-base text-white/90 max-w-2xl leading-relaxed">
          You have full control over your personal information with {BUSINESS_INFO.name}. Use the form below—or contact our Edmonton privacy desk directly—to permanently erase your booking history, contact records, and saved property details.
        </p>

        {/* Bright Quick Navigation Links */}
        <div className="mt-6 flex flex-wrap items-center gap-4 pt-4 border-t border-white/25 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => onNavigate('/privacy')}
            className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8] hover:text-white underline decoration-2 underline-offset-4 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/t&c')}
            className="inline-flex items-center gap-1.5 font-bold text-[#E9D5FF] hover:text-white underline decoration-2 underline-offset-4 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            Terms &amp; Conditions
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/support')}
            className="inline-flex items-center gap-1.5 font-bold text-[#FACC15] hover:text-white underline decoration-2 underline-offset-4 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Support
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/booking')}
            className="inline-flex items-center gap-1.5 font-bold text-[#34D399] hover:text-white underline decoration-2 underline-offset-4 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Book Cleaning
          </button>
        </div>
      </div>

      {/* Info Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border-2 border-fuchsia-200/80 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] p-5 space-y-2 tidyups-glow-card">
          <p className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-600 dark:text-pink-400">
            01. What Gets Deleted
          </p>
          <h2 className="font-display text-base font-bold text-[#1E0A3C] dark:text-white">
            Personal &amp; Property Data
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
            Name, email, phone number, Edmonton/Alberta street addresses, door or lockbox codes, voice/text notes, and support history.
          </p>
        </div>

        <div className="rounded-2xl border-2 border-cyan-200/80 dark:border-cyan-800/70 bg-white dark:bg-[#150B2E] p-5 space-y-2 tidyups-glow-card">
          <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            02. Verification &amp; Timeline
          </p>
          <h2 className="font-display text-base font-bold text-[#1E0A3C] dark:text-white">
            7–30 Business Days
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
            We verify ownership of the email or phone number to protect your account, erase your records, and send a confirmation email.
          </p>
        </div>

        <div className="rounded-2xl border-2 border-amber-200/80 dark:border-amber-800/70 bg-white dark:bg-[#150B2E] p-5 space-y-2 tidyups-glow-card">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            03. Legal Exceptions
          </p>
          <h2 className="font-display text-base font-bold text-[#1E0A3C] dark:text-white">
            Statutory Tax Records
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
            Where Canadian tax or accounting regulations require retaining basic invoice logs, all non-essential contact and entry notes are purged.
          </p>
        </div>
      </div>

      {/* Interactive Request Form or Confirmation */}
      {confirmationId ? (
        <div className="rounded-3xl border-2 border-emerald-400 dark:border-emerald-700 bg-white dark:bg-[#150B2E] p-8 text-center space-y-4 shadow-xl">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="font-display text-2xl font-bold text-[#1E0A3C] dark:text-white">
            Data Deletion Request Logged
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-fuchsia-100/85 max-w-xl mx-auto">
            Your request reference is{' '}
            <span className="font-mono font-extrabold text-fuchsia-600 dark:text-cyan-300">
              {confirmationId}
            </span>
            . Our Edmonton Privacy Officer will verify your details and confirm permanent deletion via email.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setConfirmationId(null)}
              className="rounded-xl tidyups-btn-primary px-5 py-2.5 text-sm font-bold cursor-pointer"
            >
              Submit Another Request
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="rounded-xl border-2 border-fuchsia-300 dark:border-fuchsia-700 px-5 py-2.5 text-sm font-bold text-fuchsia-700 dark:text-pink-300 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60 cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] p-6 sm:p-8 space-y-6 shadow-lg tidyups-glow-card"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EC4899] to-[#9333EA] text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                Submit Your Deletion Request
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/75">
                Enter the email address or phone number previously used with Tidyups Cleaning Service Inc.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#100724] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#100724] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="780-555-0199"
                className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#100724] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5">
                Booking Reference (Optional)
              </label>
              <input
                type="text"
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
                placeholder="TDU-123456"
                className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#100724] px-3.5 py-2.5 text-sm font-mono text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-fuchsia-700 dark:text-pink-300">
              Select Data To Erase *
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DATA_SCOPES.map((scope) => {
                const active = selectedScopes.includes(scope.id);
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => toggleScope(scope.id)}
                    className={`text-left rounded-2xl border-2 p-3.5 transition-all cursor-pointer ${
                      active
                        ? 'border-[#EC4899] bg-fuchsia-50 dark:bg-fuchsia-950/60 shadow-sm'
                        : 'border-fuchsia-100 dark:border-fuchsia-900/60 bg-white dark:bg-[#100724] hover:border-fuchsia-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#1E0A3C] dark:text-white">
                        {scope.label}
                      </span>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                          active
                            ? 'border-[#EC4899] bg-[#EC4899] text-white'
                            : 'border-slate-300 dark:border-fuchsia-700'
                        }`}
                      >
                        {active ? '✓' : ''}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-fuchsia-200/75">
                      {scope.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5">
              Additional Details (Optional)
            </label>
            <textarea
              rows={3}
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Any alternate email addresses or specific records you would like removed..."
              className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#100724] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-3 rounded-2xl bg-fuchsia-50/80 dark:bg-fuchsia-950/40 border border-fuchsia-200 dark:border-fuchsia-800/70 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#EC4899]"
            />
            <span className="text-xs sm:text-sm text-slate-700 dark:text-fuchsia-100/90 leading-relaxed">
              I confirm that I am the owner of this email/phone record and request permanent deletion of the selected personal data from {BUSINESS_INFO.name}.
            </span>
          </label>

          {error && (
            <p className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 px-4 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-2xl tidyups-btn-primary disabled:opacity-60 px-6 py-3.5 text-sm font-bold cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Submit Data Deletion Request
          </button>
        </form>
      )}

      {/* Direct Privacy Contact Bar */}
      <div className="rounded-2xl bg-[#0B0620] border border-fuchsia-500/30 p-6 text-center space-y-3 text-white">
        <p className="text-sm font-bold text-slate-200">
          Prefer to request data deletion by email or phone?
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
          <a
            href={`mailto:${BUSINESS_INFO.supportEmail}?subject=Data%20Deletion%20Request`}
            className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8] hover:text-cyan-200 underline decoration-2 underline-offset-4"
          >
            <Mail className="h-4 w-4" />
            {BUSINESS_INFO.supportEmail}
          </a>
          <a
            href="tel:+18338439877"
            className="inline-flex items-center gap-1.5 font-bold text-[#34D399] hover:text-emerald-200"
          >
            <Phone className="h-4 w-4" />
            833-843-9877
          </a>
          <a
            href="tel:+15877422500"
            className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8] hover:text-sky-200"
          >
            <Phone className="h-4 w-4" />
            587-742-2500
          </a>
        </div>
      </div>
    </div>
  );
}
