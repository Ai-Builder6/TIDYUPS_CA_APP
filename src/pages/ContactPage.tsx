import React, { useState } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../data/siteData';
import { LOCATIONS } from '../data/locationsData';
import { saveContactMessageToFirestore } from '../lib/firebase';

const TOPICS = [
  'General Cleaning Inquiry',
  'Commercial / Office Walkthrough',
  'Move-Out / Property Manager Quote',
  'Airbnb & Short-Term Rental Partnership',
  'Recurring Schedule Question',
];

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Edmonton');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, area, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');

      try {
        await saveContactMessageToFirestore({
          referenceId: data.referenceId,
          fullName,
          email,
          phone,
          area,
          topic,
          message,
        });
      } catch (fsErr) {
        console.warn('[Contact Firestore Sync Warning]', fsErr);
      }

      setReferenceId(data.referenceId);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-2">
              Edmonton Dispatch & Inquiries
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-3">
              Talk with our local Edmonton team.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-purple-200/80 leading-relaxed">
              Questions about commercial contracts, multi-unit property management, or custom cleaning plans? Send us a note or call toll-free 7 days a week.
            </p>
          </div>

          <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-[#6D28D9]" />
              <div>
                <div className="font-semibold text-[#1A0B2E] dark:text-white">Phone</div>
                <a href={BUSINESS_INFO.phoneHref} className="text-slate-600 dark:text-purple-200/80 hover:text-[#6D28D9]">
                  {BUSINESS_INFO.phoneDisplay} ({BUSINESS_INFO.phoneVanity})
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#EC4899]" />
              <div>
                <div className="font-semibold text-[#1A0B2E] dark:text-white">Email</div>
                <p className="text-slate-600 dark:text-purple-200/80">{BUSINESS_INFO.supportEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#6D28D9]" />
              <div>
                <div className="font-semibold text-[#1A0B2E] dark:text-white">Headquarters</div>
                <p className="text-slate-600 dark:text-purple-200/80">{BUSINESS_INFO.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-[#6D28D9]" />
              <div>
                <div className="font-semibold text-[#1A0B2E] dark:text-white">Hours</div>
                <p className="text-slate-600 dark:text-purple-200/80">{BUSINESS_INFO.hours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {referenceId ? (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#140D26] p-8 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white">
                Message Sent
              </h2>
              <p className="text-sm text-slate-600 dark:text-purple-200/80">
                Reference <span className="font-mono font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">{referenceId}</span> has been logged with our Edmonton team. We respond within 2 business hours.
              </p>
              <button
                type="button"
                onClick={() => setReferenceId(null)}
                className="rounded-xl bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
                Send a Message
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    Community
                  </label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                  >
                    {LOCATIONS.map((l) => (
                      <option key={l.slug} value={l.city}>
                        {l.city}, AB
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  How can we help? *
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share property size, frequency, or questions..."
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
                className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
