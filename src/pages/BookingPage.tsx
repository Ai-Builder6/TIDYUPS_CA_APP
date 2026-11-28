import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  Calendar,
  Clock,
  Phone,
} from 'lucide-react';
import { BOOKING_ADD_ONS, BUSINESS_INFO, SERVICES } from '../data/siteData';
import { LOCATIONS } from '../data/locationsData';
import { AddressAutocompleteInput } from '../components/AddressAutocompleteInput';
import { saveBookingToFirestore } from '../lib/firebase';

interface BookingPageProps {
  onNavigate: (path: string) => void;
  initialQuery?: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const PROPERTY_TYPES = [
  'Detached Home',
  'Townhouse / Duplex',
  'Condo / Apartment',
  'Office / Clinic / Showroom',
];

const SQFT_BANDS = [
  { id: 'under-1000', label: 'Under 1,000 sq ft', addCad: 0 },
  { id: '1000-1600', label: '1,000 – 1,600 sq ft', addCad: 35 },
  { id: '1600-2400', label: '1,600 – 2,400 sq ft', addCad: 75 },
  { id: '2400-3500', label: '2,400 – 3,500 sq ft', addCad: 130 },
  { id: '3500-plus', label: '3,500+ sq ft', addCad: 195 },
];

const FREQUENCIES = [
  { id: 'one-time', label: 'One-Time', discount: 0 },
  { id: 'weekly', label: 'Weekly (15% off)', discount: 0.15 },
  { id: 'bi-weekly', label: 'Bi-Weekly (10% off)', discount: 0.1 },
  { id: 'monthly', label: 'Monthly (5% off)', discount: 0.05 },
];

const ARRIVAL_WINDOWS = [
  '8:00 AM – 10:00 AM',
  '10:00 AM – 12:00 PM',
  '12:00 PM – 2:00 PM',
  '2:00 PM – 4:00 PM',
  '4:00 PM – 6:00 PM',
  'After-Hours Commercial',
];

const ENTRY_METHODS = [
  'Someone will be home',
  'Door keypad / smart lock',
  'Lockbox or concierge key',
  'Call / text 15 mins prior',
];

export function BookingPage({ onNavigate, initialQuery }: BookingPageProps) {
  const params = useMemo(() => new URLSearchParams(initialQuery || window.location.search), [initialQuery]);

  const [service, setService] = useState(() => {
    const qService = params.get('service');
    if (qService && SERVICES.some((s) => s.name === qService)) return qService;
    return SERVICES[0].name;
  });
  const [propertyType, setPropertyType] = useState('Detached Home');
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [sqftBand, setSqftBand] = useState('1000-1600');
  const [frequency, setFrequency] = useState('one-time');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [arrivalWindow, setArrivalWindow] = useState(ARRIVAL_WINDOWS[0]);
  const [entryMethod, setEntryMethod] = useState(ENTRY_METHODS[0]);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [streetAddress, setStreetAddress] = useState('');
  const [area, setArea] = useState(() => {
    const qArea = params.get('area');
    if (qArea && LOCATIONS.some((l) => l.city.toLowerCase() === qArea.toLowerCase())) {
      return LOCATIONS.find((l) => l.city.toLowerCase() === qArea.toLowerCase())!.city;
    }
    return 'Edmonton';
  });
  const [postalCode, setPostalCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  // Voice & natural-language assistant state
  const [voiceInput, setVoiceInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [assistantReply, setAssistantReply] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    confirmationCode: string;
    service: string;
    area: string;
    preferredDate: string;
    arrivalWindow: string;
    estimatedTotalCad: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const estimate = useMemo(() => {
    const baseService = SERVICES.find((s) => s.name === service) ?? SERVICES[0];
    const sqftExtra = SQFT_BANDS.find((b) => b.id === sqftBand)?.addCad ?? 0;
    const extraBeds = Math.max(0, bedrooms - 2) * 20;
    const extraBaths = Math.max(0, bathrooms - 1.5) * 25;
    const addOnTotal = selectedAddOns.reduce((sum, id) => {
      const found = BOOKING_ADD_ONS.find((a) => a.id === id);
      return sum + (found?.priceCad ?? 0);
    }, 0);
    const subtotal = baseService.startingPriceCad + sqftExtra + extraBeds + extraBaths + addOnTotal;
    const freqDiscount = FREQUENCIES.find((f) => f.id === frequency)?.discount ?? 0;
    const total = Math.round(subtotal * (1 - freqDiscount));
    return {
      subtotal: Math.round(subtotal),
      discountAmount: Math.round(subtotal - total),
      total,
    };
  }, [service, sqftBand, bedrooms, bathrooms, selectedAddOns, frequency]);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyParsedBooking = async (transcriptText: string) => {
    const trimmed = transcriptText.trim();
    if (!trimmed) return;
    setIsParsing(true);
    setVoiceError(null);
    try {
      const res = await fetch('/api/ai/parse-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: trimmed,
          currentSummary: {
            service,
            propertyType,
            bedrooms,
            bathrooms,
            area,
            preferredDate,
            arrivalWindow,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not understand booking details.');
      }

      if (data.serviceName && SERVICES.some((s) => s.name === data.serviceName)) {
        setService(data.serviceName);
      }
      if (data.propertyType && PROPERTY_TYPES.includes(data.propertyType)) {
        setPropertyType(data.propertyType);
      }
      if (typeof data.bedrooms === 'number' && data.bedrooms > 0) {
        setBedrooms(Math.min(10, Math.round(data.bedrooms)));
      }
      if (typeof data.bathrooms === 'number' && data.bathrooms > 0) {
        setBathrooms(Math.min(10, data.bathrooms));
      }
      if (data.sqftBand && SQFT_BANDS.some((b) => b.id === data.sqftBand)) {
        setSqftBand(data.sqftBand);
      }
      if (data.frequency && FREQUENCIES.some((f) => f.id === data.frequency)) {
        setFrequency(data.frequency);
      }
      if (data.preferredDate && /^\d{4}-\d{2}-\d{2}$/.test(data.preferredDate)) {
        setPreferredDate(data.preferredDate);
      }
      if (data.arrivalWindow && ARRIVAL_WINDOWS.includes(data.arrivalWindow)) {
        setArrivalWindow(data.arrivalWindow);
      }
      if (data.entryMethod && ENTRY_METHODS.includes(data.entryMethod)) {
        setEntryMethod(data.entryMethod);
      }
      if (data.fullName) setFullName(data.fullName);
      if (data.phone) setPhone(data.phone);
      if (data.email) setEmail(data.email);
      if (data.streetAddress) setStreetAddress(data.streetAddress);
      if (data.city && LOCATIONS.some((l) => l.city.toLowerCase() === data.city.toLowerCase())) {
        setArea(LOCATIONS.find((l) => l.city.toLowerCase() === data.city.toLowerCase())!.city);
      }
      if (data.postalCode) setPostalCode(data.postalCode.toUpperCase());
      if (Array.isArray(data.addOnIds) && data.addOnIds.length > 0) {
        const validIds = data.addOnIds.filter((id: string) =>
          BOOKING_ADD_ONS.some((a) => a.id === id)
        );
        if (validIds.length > 0) {
          setSelectedAddOns((prev) => Array.from(new Set([...prev, ...validIds])));
        }
      }
      if (data.notes) {
        setNotes((prev) => (prev ? `${prev} ${data.notes}`.trim() : data.notes));
      }
      if (data.assistantReply) {
        setAssistantReply(data.assistantReply);
      }
      setVoiceInput('');
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'Unable to parse booking request.');
    } finally {
      setIsParsing(false);
    }
  };

  const toggleVoiceMic = () => {
    setVoiceError(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

    if (!SpeechCtor) {
      setVoiceError('Live browser microphone dictation is unavailable here—type your request in the box below instead.');
      return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = 'en-CA';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setVoiceInput(transcript);
        void applyParsedBooking(transcript);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceError('Microphone could not capture audio. Please allow microphone access or type your details.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    const selectedAddOnLabels = selectedAddOns
      .map((id) => BOOKING_ADD_ONS.find((a) => a.id === id)?.label)
      .filter((v): v is string => Boolean(v));

    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          area,
          service,
          preferredDate,
          arrivalWindow,
          frequency,
          propertyType,
          bedrooms,
          bathrooms,
          sqftBand,
          streetAddress,
          postalCode,
          entryMethod,
          addOns: selectedAddOnLabels,
          estimatedTotalCad: estimate.total,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Please check your booking details and try again.');
      }

      // Persist booking directly into Firestore bookings collection
      try {
        await saveBookingToFirestore({
          confirmationCode: data.confirmationCode,
          fullName,
          email,
          phone,
          area,
          service,
          preferredDate,
          arrivalWindow,
          frequency,
          propertyType,
          bedrooms,
          bathrooms,
          sqftBand,
          streetAddress,
          postalCode,
          entryMethod,
          addOns: selectedAddOnLabels,
          estimatedTotalCad: estimate.total,
          notes,
        });
      } catch (fsErr) {
        console.warn('[Booking Firestore Sync Warning]', fsErr);
      }

      setConfirmation({
        confirmationCode: data.confirmationCode,
        service,
        area,
        preferredDate,
        arrivalWindow,
        estimatedTotalCad: estimate.total,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <div className="rounded-3xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#140D26] p-8 sm:p-10 text-center shadow-sm space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
              Booking Received · {confirmation.confirmationCode}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#1A0B2E] dark:text-white mb-2">
              You’re on the Tidyups schedule!
            </h1>
            <p className="text-sm text-slate-600 dark:text-purple-200/80 max-w-md mx-auto">
              Our Edmonton dispatch desk has received your request and will confirm your exact crew arrival window shortly.
            </p>
          </div>

          <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-[#FDFBFF] dark:bg-[#100920] p-5 text-left text-sm space-y-2.5">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-purple-300/75">Confirmation Code</span>
              <span className="font-mono font-bold text-[#6D28D9] dark:text-[#C4B5FD]">{confirmation.confirmationCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-purple-300/75">Service</span>
              <span className="font-semibold text-[#1A0B2E] dark:text-white">{confirmation.service}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-purple-300/75">Community</span>
              <span className="font-medium text-[#1A0B2E] dark:text-white">{confirmation.area}, AB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-purple-300/75">Preferred Date & Window</span>
              <span className="font-medium text-[#1A0B2E] dark:text-white">
                {confirmation.preferredDate} · {confirmation.arrivalWindow}
              </span>
            </div>
            <div className="flex justify-between border-t border-purple-100 dark:border-purple-900/60 pt-2.5">
              <span className="font-semibold text-[#1A0B2E] dark:text-white">Estimated Total</span>
              <span className="font-mono text-base font-bold text-[#1A0B2E] dark:text-white tabular-nums">
                ${confirmation.estimatedTotalCad} CAD
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="rounded-xl border border-purple-200 dark:border-purple-800 px-5 py-2.5 text-sm font-semibold text-[#1A0B2E] dark:text-white cursor-pointer"
            >
              Book Another Clean
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] mb-2">
          Voice & Online Booking App · app.tidyups.ca
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A0B2E] dark:text-white mb-2">
          Book Your Edmonton Cleaning in 60 Seconds
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-purple-200/80">
          Speak or type your request to auto-fill the form, or customize your service, street address, and add-ons directly below.
        </p>
      </div>

      {/* Bright Voice & Text Assistant Bar */}
      <div className="mb-8 rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-gradient-to-r from-purple-50 via-white to-pink-50/70 dark:from-[#1A1036] dark:via-[#140D26] dark:to-[#221030] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] mb-3">
          <Sparkles className="h-4 w-4 text-[#EC4899]" />
          Quick Voice or Natural-Language Auto-Fill
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={toggleVoiceMic}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isListening ? 'Stop Listening' : 'Speak Booking'}
          </button>

          <div className="relative flex-1 flex gap-2">
            <input
              type="text"
              value={voiceInput}
              onChange={(e) => setVoiceInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void applyParsedBooking(voiceInput);
                }
              }}
              placeholder='Try: "Move out clean for a 3 bed 2 bath townhouse in St. Albert next Friday at 10 AM with inside oven"'
              className="w-full rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#100920] px-4 py-3 text-sm text-[#1A0B2E] dark:text-white placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
            />
            <button
              type="button"
              disabled={isParsing || !voiceInput.trim()}
              onClick={() => void applyParsedBooking(voiceInput)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1A0B2E] dark:bg-[#EC4899] hover:opacity-90 disabled:opacity-50 px-4 py-3 text-sm font-semibold text-white transition-opacity cursor-pointer"
            >
              {isParsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Auto-Fill
            </button>
          </div>
        </div>

        {assistantReply && (
          <p className="mt-3 text-sm font-medium text-[#1A0B2E] dark:text-purple-100 bg-white/80 dark:bg-[#120B24] rounded-xl px-4 py-2.5 border border-purple-100 dark:border-purple-900/60">
            {assistantReply}
          </p>
        )}
        {voiceError && (
          <p className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">{voiceError}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Body */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Service & Property */}
          <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              1. Service & Property Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-service" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Cleaning Service
                </label>
                <select
                  id="booking-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white focus:border-[#7C3AED] focus:outline-none"
                >
                  {SERVICES.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name} (from ${s.startingPriceCad})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="booking-property" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Property Type
                </label>
                <select
                  id="booking-property"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white focus:border-[#7C3AED] focus:outline-none"
                >
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="booking-beds" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Bedrooms / Offices
                </label>
                <input
                  id="booking-beds"
                  type="number"
                  min={0}
                  max={12}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="booking-baths" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Bathrooms
                </label>
                <input
                  id="booking-baths"
                  type="number"
                  min={0}
                  max={12}
                  step={0.5}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="booking-sqft" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Approx. Size
                </label>
                <select
                  id="booking-sqft"
                  value={sqftBand}
                  onChange={(e) => setSqftBand(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                >
                  {SQFT_BANDS.map((band) => (
                    <option key={band.id} value={band.id}>
                      {band.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-2">
                Cleaning Frequency
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {FREQUENCIES.map((freq) => (
                  <button
                    key={freq.id}
                    type="button"
                    onClick={() => setFrequency(freq.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      frequency === freq.id
                        ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                        : 'border-purple-200 dark:border-purple-800/70 bg-[#FDFBFF] dark:bg-[#130C24] text-slate-700 dark:text-purple-100 hover:border-purple-400'
                    }`}
                  >
                    {freq.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Step 2: Optional Add-Ons */}
          <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              2. Optional Add-Ons
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BOOKING_ADD_ONS.map((addon) => {
                const active = selectedAddOns.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddOn(addon.id)}
                    className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6D28D9] bg-purple-50/90 dark:bg-purple-950/60'
                        : 'border-purple-100 dark:border-purple-900/60 bg-[#FDFBFF] dark:bg-[#130C24] hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1A0B2E] dark:text-white">
                        {addon.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                        {addon.priceCad === 0 ? 'Free' : `+$${addon.priceCad}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-purple-300/70">
                      {addon.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Schedule & Address */}
          <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              3. Schedule & Service Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="booking-date" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Preferred Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="booking-window" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Arrival Window
                </label>
                <select
                  id="booking-window"
                  value={arrivalWindow}
                  onChange={(e) => setArrivalWindow(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                >
                  {ARRIVAL_WINDOWS.map((win) => (
                    <option key={win} value={win}>
                      {win}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="booking-entry" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Entry Instructions
                </label>
                <select
                  id="booking-entry"
                  value={entryMethod}
                  onChange={(e) => setEntryMethod(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                >
                  {ENTRY_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="booking-street" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Street Address (Alberta Address Autocomplete)
              </label>
              <AddressAutocompleteInput
                id="booking-street"
                value={streetAddress}
                onChange={setStreetAddress}
                onAddressSelect={(sel) => {
                  setStreetAddress(sel.streetAddress);
                  if (sel.postalCode) setPostalCode(sel.postalCode.toUpperCase());
                  if (sel.city) {
                    const match = LOCATIONS.find(
                      (l) => l.city.toLowerCase() === sel.city!.toLowerCase()
                    );
                    if (match) setArea(match.city);
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-area" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  City / Community
                </label>
                <select
                  id="booking-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc.slug} value={loc.city}>
                      {loc.city}, AB
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="booking-postal" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Postal Code
                </label>
                <input
                  id="booking-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value.toUpperCase())}
                  placeholder="T6W 4L3"
                  maxLength={10}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm font-mono text-[#1A0B2E] dark:text-white"
                />
              </div>
            </div>
          </section>

          {/* Step 4: Contact Info */}
          <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              4. Contact Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="booking-name" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="booking-phone" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(780) 555-0192"
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="booking-email" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="booking-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="booking-notes" className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1.5">
                Special Notes (Pets, Buzzer Code, Priority Rooms)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any pets, parking tips, or priority focus areas..."
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white"
              />
            </div>

            {submitError && (
              <p className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
                {submitError}
              </p>
            )}
          </section>
        </div>

        {/* Sticky Estimate & Submit Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#140D26] p-6 shadow-sm space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                Booking Summary
              </p>
              <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white mt-1">
                {service}
              </h2>
            </div>

            <div className="space-y-2.5 border-y border-purple-100 dark:border-purple-900/60 py-4 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-purple-200/80">
                <span>Property</span>
                <span className="font-medium text-[#1A0B2E] dark:text-white">
                  {bedrooms} bed · {bathrooms} bath
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-purple-200/80">
                <span>Location</span>
                <span className="font-medium text-[#1A0B2E] dark:text-white">{area}, AB</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-purple-200/80">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Date
                </span>
                <span className="font-mono text-xs font-medium text-[#1A0B2E] dark:text-white">
                  {preferredDate || 'Flexible'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-purple-200/80">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Window
                </span>
                <span className="text-xs font-medium text-[#1A0B2E] dark:text-white">
                  {arrivalWindow}
                </span>
              </div>
              {selectedAddOns.length > 0 && (
                <div className="pt-2 border-t border-purple-50 dark:border-purple-900/50">
                  <span className="text-xs font-semibold text-slate-500 dark:text-purple-300/75 block mb-1.5">
                    Selected Add-Ons ({selectedAddOns.length})
                  </span>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-purple-200/80">
                    {selectedAddOns.map((id) => {
                      const a = BOOKING_ADD_ONS.find((x) => x.id === id);
                      if (!a) return null;
                      return (
                        <li key={id} className="flex justify-between">
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-3 w-3 text-[#6D28D9]" /> {a.label}
                          </span>
                          <span className="font-mono tabular-nums">
                            {a.priceCad === 0 ? 'Free' : `+$${a.priceCad}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              {estimate.discountAmount > 0 && (
                <div className="flex justify-between text-xs font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                  <span>Recurring Plan Savings</span>
                  <span>-${estimate.discountAmount} CAD</span>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#1A0B2E] dark:text-white">
                  Estimated Total
                </span>
                <span className="font-mono text-2xl font-bold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                  ${estimate.total} <span className="text-xs font-normal">CAD</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-purple-300/70">
                No payment required today. Final confirmation provided by our Edmonton dispatch team.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming Request...
                </>
              ) : (
                'Confirm Booking Request'
              )}
            </button>

            <div className="space-y-2 pt-2 text-xs text-slate-500 dark:text-purple-300/75">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#6D28D9] shrink-0" />
                <span>24-hour satisfaction guarantee · Eco-safe supplies included</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#EC4899] shrink-0" />
                <span>
                  Prefer phone? Call{' '}
                  <a href={BUSINESS_INFO.phoneHref} className="font-semibold text-[#1A0B2E] dark:text-white underline">
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </span>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
