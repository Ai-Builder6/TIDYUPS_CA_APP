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
  Sun,
  Moon,
  Home,
  MapPin,
  User,
  Plus,
  Minus,
  Wand2,
} from 'lucide-react';
import { BOOKING_ADD_ONS, BUSINESS_INFO, SERVICES } from '../data/siteData';
import { LOCATIONS } from '../data/locationsData';
import { AddressAutocompleteInput } from '../components/AddressAutocompleteInput';
import {
  DEFAULT_BOOKING_FORM_SETTINGS,
  saveBookingToFirestore,
  subscribeBookingFormSettings,
  type BookingFormSettings,
} from '../lib/firebase';

interface BookingPageProps {
  onNavigate: (path: string) => void;
  initialQuery?: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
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
  { id: 'under-1000', label: 'Under 1,000 sq ft' },
  { id: '1000-1600', label: '1,000 – 1,600 sq ft' },
  { id: '1600-2400', label: '1,600 – 2,400 sq ft' },
  { id: '2400-3500', label: '2,400 – 3,500 sq ft' },
  { id: '3500-plus', label: '3,500+ sq ft' },
];

const FREQUENCIES = [
  { id: 'one-time', label: 'One-Time', sub: 'Single visit' },
  { id: 'weekly', label: 'Weekly', sub: 'Same pro team' },
  { id: 'bi-weekly', label: 'Bi-Weekly', sub: 'Most popular' },
  { id: 'monthly', label: 'Monthly', sub: 'Seasonal upkeep' },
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

const VOICE_EXAMPLES = [
  '3 bed 2 bath deep clean in Beaumont next Friday morning with inside oven',
  'Move out cleaning for a 2 bed condo in Edmonton downtown with fridge & cabinets',
  'Bi-weekly home cleaning in Leduc, 4 bedrooms, pet hair extraction',
];

const OFFICIAL_LOGO = '/assets/aistudio/Tidyups_Cleaning_Logo_2026_25af8d08.jpeg';

export function BookingPage({
  onNavigate,
  initialQuery,
  theme,
  onToggleTheme,
}: BookingPageProps) {
  const params = useMemo(
    () => new URLSearchParams(initialQuery || window.location.search),
    [initialQuery]
  );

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
  const [addressAutoFilled, setAddressAutoFilled] = useState(false);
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
  const [formSettings, setFormSettings] = useState<BookingFormSettings>(
    DEFAULT_BOOKING_FORM_SETTINGS
  );

  useEffect(() => {
    const unsub = subscribeBookingFormSettings((nextSettings) => {
      setFormSettings(nextSettings);
    });
    return () => unsub();
  }, []);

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
    streetAddress: string;
    postalCode: string;
    preferredDate: string;
    arrivalWindow: string;
    frequencyLabel: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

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
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechCtor) {
      setVoiceError(
        'Live browser microphone dictation is unavailable here—type your request in the box below instead.'
      );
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
      setVoiceError(
        'Microphone could not capture audio. Please allow microphone access or type your details.'
      );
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
    const freqLabel = FREQUENCIES.find((f) => f.id === frequency)?.label ?? 'One-Time';

    try {
      const effectiveEmail = formSettings.emailVisible ? email.trim() : '';
      const effectivePhone = formSettings.phoneVisible ? phone.trim() : '';
      const effectiveStreet = formSettings.streetAddressVisible ? streetAddress.trim() : '';
      const effectivePostal = formSettings.postalCodeVisible ? postalCode.trim().toUpperCase() : '';
      const effectiveDate = formSettings.preferredDateVisible ? preferredDate : '';
      const effectiveWindow = formSettings.arrivalWindowVisible ? arrivalWindow : '';
      const effectiveEntry = formSettings.entryMethodVisible ? entryMethod : '';
      const effectiveNotes = formSettings.notesVisible ? notes.trim() : '';

      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: effectiveEmail,
          phone: effectivePhone,
          area,
          service,
          preferredDate: effectiveDate,
          arrivalWindow: effectiveWindow,
          frequency: freqLabel,
          propertyType: formSettings.propertyDetailsVisible ? propertyType : undefined,
          bedrooms: formSettings.propertyDetailsVisible ? bedrooms : undefined,
          bathrooms: formSettings.propertyDetailsVisible ? bathrooms : undefined,
          sqftBand: formSettings.propertyDetailsVisible ? sqftBand : undefined,
          streetAddress: effectiveStreet,
          postalCode: effectivePostal,
          entryMethod: effectiveEntry,
          addOns: formSettings.addOnsVisible ? selectedAddOnLabels : [],
          notes: effectiveNotes,
          requiredFields: {
            fullName: formSettings.fullNameRequired,
            phone: formSettings.phoneVisible && formSettings.phoneRequired,
            email: formSettings.emailVisible && formSettings.emailRequired,
            streetAddress: formSettings.streetAddressVisible && formSettings.streetAddressRequired,
            postalCode: formSettings.postalCodeVisible && formSettings.postalCodeRequired,
            preferredDate: formSettings.preferredDateVisible && formSettings.preferredDateRequired,
            notes: formSettings.notesVisible && formSettings.notesRequired,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Please check your booking details and try again.');
      }

      // Persist booking directly into Firestore bookings collection (without public price)
      try {
        await saveBookingToFirestore({
          confirmationCode: data.confirmationCode,
          fullName: fullName.trim(),
          email: effectiveEmail,
          phone: effectivePhone,
          area,
          service,
          preferredDate: effectiveDate,
          arrivalWindow: effectiveWindow,
          frequency: freqLabel,
          propertyType: formSettings.propertyDetailsVisible ? propertyType : undefined,
          bedrooms: formSettings.propertyDetailsVisible ? bedrooms : undefined,
          bathrooms: formSettings.propertyDetailsVisible ? bathrooms : undefined,
          sqftBand: formSettings.propertyDetailsVisible ? sqftBand : undefined,
          streetAddress: effectiveStreet,
          postalCode: effectivePostal,
          entryMethod: effectiveEntry,
          addOns: formSettings.addOnsVisible ? selectedAddOnLabels : [],
          notes: effectiveNotes,
        });
      } catch (fsErr) {
        console.warn('[Booking Firestore Sync Warning]', fsErr);
      }

      setConfirmation({
        confirmationCode: data.confirmationCode,
        service,
        area,
        streetAddress,
        postalCode,
        preferredDate,
        arrivalWindow,
        frequencyLabel: freqLabel,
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
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-14">
        <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] shadow-2xl tidyups-glow-card">
          <div className="bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#06B6D4] p-7 text-center text-white">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <CheckCircle2 className="h-8 w-8 text-white" />
            </div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-100">
              Booking Request Received · {confirmation.confirmationCode}
            </p>
            <h1 className="font-display text-3xl font-bold mt-1">
              You’re on the Tidyups Schedule!
            </h1>
          </div>

          <div className="p-7 sm:p-9 text-center space-y-6">
            <p className="text-sm sm:text-base text-slate-600 dark:text-fuchsia-100/85 max-w-md mx-auto">
              Our Edmonton dispatch desk has received your request and will reach out shortly to confirm your tailored flat-rate quote and exact crew arrival time.
            </p>

            <div className="rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/60 bg-fuchsia-50/50 dark:bg-[#1D0F3D] p-5 text-left text-sm space-y-2.5">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-fuchsia-300/75">Confirmation Code</span>
                <span className="font-mono font-bold text-[#9333EA] dark:text-[#F472B6]">
                  {confirmation.confirmationCode}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-fuchsia-300/75">Service</span>
                <span className="font-bold text-[#1E0A3C] dark:text-white text-right">
                  {confirmation.service}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-fuchsia-300/75">Frequency</span>
                <span className="font-semibold text-[#1E0A3C] dark:text-white">
                  {confirmation.frequencyLabel}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-fuchsia-300/75">Service Address</span>
                <span className="font-medium text-[#1E0A3C] dark:text-white text-right">
                  {confirmation.streetAddress ? `${confirmation.streetAddress}, ` : ''}
                  {confirmation.area}, AB {confirmation.postalCode}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-fuchsia-300/75">Date &amp; Window</span>
                <span className="font-medium text-[#1E0A3C] dark:text-white text-right">
                  {confirmation.preferredDate} · {confirmation.arrivalWindow}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-fuchsia-200/70 dark:border-fuchsia-800/70 pt-2.5">
                <span className="font-bold text-[#1E0A3C] dark:text-white">Quote Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  Personalized Quote Confirmed by Dispatch
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800 px-5 py-2.5 text-sm font-bold text-[#1E0A3C] dark:text-white hover:border-[#EC4899] cursor-pointer"
              >
                Book Another Clean
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="rounded-xl tidyups-btn-primary px-6 py-2.5 text-sm font-bold cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentFreqLabel = FREQUENCIES.find((f) => f.id === frequency)?.label ?? 'One-Time';
  const currentSqftLabel = SQFT_BANDS.find((b) => b.id === sqftBand)?.label ?? '';

  return (
    <div className="pb-16">
      {/* Switch-Style Bright / Dark Vibrant Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#C026D3] to-[#EC4899] dark:from-[#1B0840] dark:via-[#581C87] dark:to-[#9D174D] text-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#22D3EE]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-[#F472B6]/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src={OFFICIAL_LOGO}
                alt="Tidyups Cleaning Service Inc."
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-contain bg-white p-1.5 shadow-xl ring-4 ring-white/30 shrink-0"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-cyan-200 mb-1">
                  Tidyups Voice &amp; Smart Booking · Edmonton, Leduc &amp; Beaumont
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                  Book Your Sparkling Clean in Seconds
                </h1>
                <p className="mt-1.5 text-sm sm:text-base text-pink-50/95 max-w-2xl">
                  Speak or type your details to auto-fill below — zero payment required today. Our Edmonton dispatch team confirms your tailored quote before arrival.
                </p>
              </div>
            </div>

            {/* Signature Bright / Dark Switch Toggle Pill */}
            <div className="flex shrink-0 items-center gap-3 self-start lg:self-center">
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2.5 rounded-full bg-white/18 hover:bg-white/25 backdrop-blur-md border-2 border-white/35 p-1.5 pr-4 text-xs font-bold text-white shadow-lg transition-all cursor-pointer"
                aria-label="Toggle Bright and Dark Theme"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-colors ${
                    theme === 'dark' ? 'bg-[#0F0524] text-amber-300' : 'bg-white text-[#EC4899]'
                  }`}
                >
                  {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </span>
                <span>{theme === 'dark' ? 'Neon Dark Mode' : 'Bright Vibrant Mode'}</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-cyan-100">
                  Switch
                </span>
              </button>
            </div>
          </div>

          {/* Embedded Voice & Natural-Language Auto-Fill Panel */}
          <div className="mt-7 rounded-2xl bg-white/15 dark:bg-[#0D0522]/75 backdrop-blur-md border border-white/30 dark:border-fuchsia-500/40 p-4 sm:p-5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-100">
                <Wand2 className="h-4 w-4 text-amber-300" />
                Voice-Active &amp; Smart Auto-Fill Assistant
              </span>
              <span className="text-[11px] font-medium text-pink-100/90">
                Tap mic or try an instant prompt below
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={toggleVoiceMic}
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white voice-pulse'
                    : 'bg-white text-[#9333EA] hover:bg-pink-50'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[#EC4899]" />}
                {isListening ? 'Listening... Tap to Stop' : 'Speak Booking'}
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
                  placeholder='e.g. "3 bed 2 bath deep clean in Beaumont next Tuesday morning with inside oven"'
                  className="w-full rounded-xl border border-white/40 bg-white/95 dark:bg-[#170C30] px-4 py-3 text-sm text-[#1E0A3C] dark:text-white placeholder:text-slate-500 dark:placeholder:text-fuchsia-300/60 focus:border-cyan-300 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isParsing || !voiceInput.trim()}
                  onClick={() => void applyParsedBooking(voiceInput)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#06B6D4] hover:bg-[#0891B2] disabled:opacity-50 px-5 py-3 text-sm font-bold text-white shadow-md transition-colors cursor-pointer"
                >
                  {isParsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Auto-Fill
                </button>
              </div>
            </div>

            {/* One-tap example chips */}
            <div className="mt-3 flex flex-wrap gap-2">
              {VOICE_EXAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  disabled={isParsing}
                  onClick={() => {
                    setVoiceInput(sample);
                    void applyParsedBooking(sample);
                  }}
                  className="rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-[11px] font-medium text-white text-left transition-colors cursor-pointer"
                >
                  “{sample}”
                </button>
              ))}
            </div>

            {assistantReply && (
              <div className="mt-3 rounded-xl bg-white dark:bg-[#1C0F3A] text-[#1E0A3C] dark:text-fuchsia-100 px-4 py-2.5 text-sm font-semibold shadow-sm border border-fuchsia-200 dark:border-fuchsia-700 flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-[#EC4899]" />
                <span>{assistantReply}</span>
              </div>
            )}
            {voiceError && (
              <p className="mt-2.5 text-xs font-semibold text-amber-200">{voiceError}</p>
            )}
          </div>
        </div>
      </section>

      {/* Main Vibrant Form & Sticky Summary */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 5 Color-Coded Interactive Steps */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Service & Cleaning Frequency */}
            <section className="overflow-hidden rounded-3xl border-2 border-purple-200 dark:border-purple-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
              <div className="h-1.5 bg-gradient-to-r from-[#9333EA] to-[#EC4899]" />
              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#9333EA] to-[#EC4899] text-sm font-bold text-white shadow-sm">
                    1
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                      Choose Your Cleaning Service &amp; Frequency
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                      Select from all 16 Greater Edmonton residential, move-out, and commercial packages
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="block text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6] mb-1.5"
                  >
                    Cleaning Package
                  </label>
                  <select
                    id="booking-service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-4 py-3 text-sm font-semibold text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                  >
                    {SERVICES.map((s) => (
                      <option key={s.slug} value={s.name}>
                        {s.name} — {s.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6] mb-2">
                    How Often?
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {FREQUENCIES.map((freq) => {
                      const active = frequency === freq.id;
                      return (
                        <button
                          key={freq.id}
                          type="button"
                          onClick={() => setFrequency(freq.id)}
                          className={`rounded-2xl border-2 px-3.5 py-3 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#EC4899] bg-gradient-to-br from-[#EC4899] to-[#9333EA] text-white shadow-md'
                              : 'border-fuchsia-100 dark:border-fuchsia-900/70 bg-fuchsia-50/40 dark:bg-[#1B0E38] text-[#1E0A3C] dark:text-fuchsia-100 hover:border-[#D946EF]'
                          }`}
                        >
                          <span className="block text-sm font-bold">{freq.label}</span>
                          <span
                            className={`block text-[11px] mt-0.5 ${
                              active ? 'text-pink-100' : 'text-slate-500 dark:text-fuchsia-300/70'
                            }`}
                          >
                            {freq.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Step 2: Home & Property Details (Interactive Steppers) */}
            {formSettings.propertyDetailsVisible && (
              <section className="overflow-hidden rounded-3xl border-2 border-pink-200 dark:border-pink-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
                <div className="h-1.5 bg-gradient-to-r from-[#EC4899] to-[#F43F5E]" />
                <div className="p-6 sm:p-7 space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EC4899] to-[#F43F5E] text-sm font-bold text-white shadow-sm">
                      2
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                        Tell Us About Your Space
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                        Tap to match your home layout so we dispatch the right crew size
                      </p>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
                      Property Type
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {PROPERTY_TYPES.map((pt) => {
                        const active = propertyType === pt;
                        return (
                          <button
                            key={pt}
                            type="button"
                            onClick={() => setPropertyType(pt)}
                            className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? 'border-[#EC4899] bg-pink-50 dark:bg-pink-950/60 text-[#BE185D] dark:text-[#F9A8D4]'
                                : 'border-fuchsia-100 dark:border-fuchsia-900/70 bg-white dark:bg-[#1B0E38] text-slate-700 dark:text-fuchsia-100 hover:border-pink-300'
                            }`}
                          >
                            <Home className="h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
                            <span className="truncate">{pt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Bedrooms Tactile Stepper */}
                    <div className="rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/70 bg-fuchsia-50/40 dark:bg-[#1B0E38] p-4">
                      <span className="block text-xs font-bold text-slate-600 dark:text-fuchsia-200 mb-2">
                        Bedrooms / Offices
                      </span>
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setBedrooms((b) => Math.max(0, b - 1))}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-[#2A1654] border border-fuchsia-200 dark:border-fuchsia-700 text-[#9333EA] dark:text-[#F472B6] hover:bg-fuchsia-100 cursor-pointer"
                          aria-label="Decrease bedrooms"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="font-display text-2xl font-bold text-[#1E0A3C] dark:text-white tabular-nums">
                          {bedrooms}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBedrooms((b) => Math.min(12, b + 1))}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EC4899] to-[#9333EA] text-white shadow-sm cursor-pointer"
                          aria-label="Increase bedrooms"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Bathrooms Tactile Stepper */}
                    <div className="rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/70 bg-fuchsia-50/40 dark:bg-[#1B0E38] p-4">
                      <span className="block text-xs font-bold text-slate-600 dark:text-fuchsia-200 mb-2">
                        Bathrooms
                      </span>
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setBathrooms((b) => Math.max(0.5, b - 0.5))}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-[#2A1654] border border-fuchsia-200 dark:border-fuchsia-700 text-[#9333EA] dark:text-[#F472B6] hover:bg-fuchsia-100 cursor-pointer"
                          aria-label="Decrease bathrooms"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="font-display text-2xl font-bold text-[#1E0A3C] dark:text-white tabular-nums">
                          {bathrooms}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBathrooms((b) => Math.min(10, b + 0.5))}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EC4899] to-[#9333EA] text-white shadow-sm cursor-pointer"
                          aria-label="Increase bathrooms"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Approx Size */}
                    <div className="rounded-2xl border-2 border-fuchsia-100 dark:border-fuchsia-900/70 bg-fuchsia-50/40 dark:bg-[#1B0E38] p-4 flex flex-col justify-between">
                      <label
                        htmlFor="booking-sqft"
                        className="block text-xs font-bold text-slate-600 dark:text-fuchsia-200 mb-2"
                      >
                        Approximate Size
                      </label>
                      <select
                        id="booking-sqft"
                        value={sqftBand}
                        onChange={(e) => setSqftBand(e.target.value)}
                        className="w-full rounded-xl border border-fuchsia-200 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] px-3 py-2 text-sm font-semibold text-[#1E0A3C] dark:text-white"
                      >
                        {SQFT_BANDS.map((band) => (
                          <option key={band.id} value={band.id}>
                            {band.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Step 3: Extra Care Add-Ons (Zero Prices) */}
            {formSettings.addOnsVisible && (
              <section className="overflow-hidden rounded-3xl border-2 border-cyan-200 dark:border-cyan-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
                <div className="h-1.5 bg-gradient-to-r from-[#06B6D4] via-[#8B5CF6] to-[#EC4899]" />
                <div className="p-6 sm:p-7 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#7C3AED] text-sm font-bold text-white shadow-sm">
                      {formSettings.propertyDetailsVisible ? 3 : 2}
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                        Extra Care Add-Ons
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                        Select any specialty extras to include in your custom quote
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {BOOKING_ADD_ONS.map((addon) => {
                      const active = selectedAddOns.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddOn(addon.id)}
                          className={`text-left rounded-2xl border-2 p-3.5 transition-all cursor-pointer ${
                            active
                              ? 'border-[#EC4899] bg-gradient-to-br from-fuchsia-50 to-pink-50 dark:from-fuchsia-950/70 dark:to-pink-950/60 shadow-sm'
                              : 'border-fuchsia-100 dark:border-fuchsia-900/60 bg-[#FFF9FE] dark:bg-[#1B0E38] hover:border-[#A855F7]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-[#1E0A3C] dark:text-white">
                              {addon.label}
                            </span>
                            <span
                              className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                active
                                  ? 'bg-[#EC4899] text-white'
                                  : 'bg-purple-100 dark:bg-purple-900/70 text-[#7C3AED] dark:text-[#F472B6]'
                              }`}
                            >
                              {active ? 'Added' : addon.tag}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-fuchsia-200/70">
                            {addon.detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Schedule & Alberta Address Autocomplete */}
            <section className="overflow-hidden rounded-3xl border-2 border-fuchsia-200 dark:border-fuchsia-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
              <div className="h-1.5 bg-gradient-to-r from-[#D946EF] to-[#7C3AED]" />
              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D946EF] to-[#7C3AED] text-sm font-bold text-white shadow-sm">
                    {2 + (formSettings.propertyDetailsVisible ? 1 : 0) + (formSettings.addOnsVisible ? 1 : 0)}
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                      Schedule &amp; Service Address
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                      Start typing your street address to auto-populate city &amp; postal code across Edmonton, Leduc &amp; Beaumont
                    </p>
                  </div>
                </div>

                {(formSettings.preferredDateVisible ||
                  formSettings.arrivalWindowVisible ||
                  formSettings.entryMethodVisible) && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {formSettings.preferredDateVisible && (
                      <div>
                        <label
                          htmlFor="booking-date"
                          className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                        >
                          Preferred Date{' '}
                          {formSettings.preferredDateRequired ? (
                            <span className="text-[#EC4899]">*</span>
                          ) : (
                            <span className="font-normal text-slate-400">(Optional)</span>
                          )}
                        </label>
                        <input
                          id="booking-date"
                          type="date"
                          required={formSettings.preferredDateRequired}
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                        />
                      </div>
                    )}
                    {formSettings.arrivalWindowVisible && (
                      <div>
                        <label
                          htmlFor="booking-window"
                          className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                        >
                          Arrival Window{' '}
                          {formSettings.arrivalWindowRequired ? (
                            <span className="text-[#EC4899]">*</span>
                          ) : (
                            <span className="font-normal text-slate-400">(Optional)</span>
                          )}
                        </label>
                        <select
                          id="booking-window"
                          required={formSettings.arrivalWindowRequired}
                          value={arrivalWindow}
                          onChange={(e) => setArrivalWindow(e.target.value)}
                          className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                        >
                          {ARRIVAL_WINDOWS.map((win) => (
                            <option key={win} value={win}>
                              {win}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {formSettings.entryMethodVisible && (
                      <div>
                        <label
                          htmlFor="booking-entry"
                          className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                        >
                          Entry Instructions{' '}
                          {formSettings.entryMethodRequired ? (
                            <span className="text-[#EC4899]">*</span>
                          ) : (
                            <span className="font-normal text-slate-400">(Optional)</span>
                          )}
                        </label>
                        <select
                          id="booking-entry"
                          required={formSettings.entryMethodRequired}
                          value={entryMethod}
                          onChange={(e) => setEntryMethod(e.target.value)}
                          className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                        >
                          {ENTRY_METHODS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {formSettings.streetAddressVisible && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="booking-street"
                        className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200"
                      >
                        Street Address{' '}
                        {formSettings.streetAddressRequired ? (
                          <span className="text-[#EC4899]">*</span>
                        ) : (
                          <span className="font-normal text-slate-400">
                            (Optional · Auto-populates city &amp; postal code)
                          </span>
                        )}
                      </label>
                      {addressAutoFilled && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Auto-populated
                        </span>
                      )}
                    </div>
                    <AddressAutocompleteInput
                      id="booking-street"
                      required={formSettings.streetAddressRequired}
                      value={streetAddress}
                      onChange={(val) => {
                        setStreetAddress(val);
                        if (!val) setAddressAutoFilled(false);
                      }}
                      onAddressSelect={(sel) => {
                        setStreetAddress(sel.streetAddress);
                        setAddressAutoFilled(true);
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
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-area"
                      className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                    >
                      City / Community <span className="text-[#EC4899]">*</span>
                    </label>
                    <select
                      id="booking-area"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm font-semibold text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                    >
                      {LOCATIONS.map((loc) => (
                        <option key={loc.slug} value={loc.city}>
                          {loc.city}, AB
                        </option>
                      ))}
                    </select>
                  </div>
                  {formSettings.postalCodeVisible && (
                    <div>
                      <label
                        htmlFor="booking-postal"
                        className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                      >
                        Postal Code{' '}
                        {formSettings.postalCodeRequired ? (
                          <span className="text-[#EC4899]">*</span>
                        ) : (
                          <span className="font-normal text-slate-400">(Optional)</span>
                        )}
                      </label>
                      <input
                        id="booking-postal"
                        type="text"
                        required={formSettings.postalCodeRequired}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value.toUpperCase())}
                        placeholder="T6W 4L3"
                        autoComplete="postal-code"
                        maxLength={10}
                        className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm font-mono font-semibold text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Contact Info */}
            <section className="overflow-hidden rounded-3xl border-2 border-purple-200 dark:border-purple-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
              <div className="h-1.5 bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#F59E0B]" />
              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-sm font-bold text-white shadow-sm">
                    {3 + (formSettings.propertyDetailsVisible ? 1 : 0) + (formSettings.addOnsVisible ? 1 : 0)}
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                      Your Contact Information
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                      Where should our Edmonton dispatch desk send your quote &amp; crew confirmation?
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                    >
                      Full Name{' '}
                      {formSettings.fullNameRequired ? (
                        <span className="text-[#EC4899]">*</span>
                      ) : (
                        <span className="font-normal text-slate-400">(Optional)</span>
                      )}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9333EA]" />
                      <input
                        id="booking-name"
                        type="text"
                        required={formSettings.fullNameRequired}
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Jordan Taylor"
                        className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] pl-9 pr-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                      />
                    </div>
                  </div>
                  {formSettings.phoneVisible && (
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                      >
                        Phone Number{' '}
                        {formSettings.phoneRequired ? (
                          <span className="text-[#EC4899]">*</span>
                        ) : (
                          <span className="font-normal text-slate-400">(Optional)</span>
                        )}
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required={formSettings.phoneRequired}
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(780) 555-0192"
                        className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                      />
                    </div>
                  )}
                  {formSettings.emailVisible && (
                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                      >
                        Email Address{' '}
                        {formSettings.emailRequired ? (
                          <span className="text-[#EC4899]">*</span>
                        ) : (
                          <span className="font-normal text-slate-400">(Optional)</span>
                        )}
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        required={formSettings.emailRequired}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={
                          formSettings.emailRequired
                            ? 'you@example.com'
                            : 'you@example.com (optional)'
                        }
                        className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {formSettings.notesVisible && (
                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5"
                    >
                      Special Notes (Pets, Buzzer Code, Priority Rooms){' '}
                      {formSettings.notesRequired ? (
                        <span className="text-[#EC4899]">*</span>
                      ) : (
                        <span className="font-normal text-slate-400">(Optional)</span>
                      )}
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      required={formSettings.notesRequired}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any pets, parking tips, or priority focus areas..."
                      className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#1B0E38] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-[#EC4899] focus:outline-none"
                    />
                  </div>
                )}

                {submitError && (
                  <p className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-200">
                    {submitError}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Vibrant Sticky Summary Card (Zero Public Prices) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] shadow-xl tidyups-glow-card">
              <div className="bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] p-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-200">
                  Live Booking Summary
                </p>
                <h2 className="font-display text-xl font-bold mt-1 leading-snug">{service}</h2>
                <p className="text-xs text-pink-100 mt-1">
                  {currentFreqLabel} · {propertyType}
                </p>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-3 border-b border-fuchsia-100 dark:border-fuchsia-900/60 pb-4 text-sm">
                  <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                    <span>Layout</span>
                    <span className="font-bold text-[#1E0A3C] dark:text-white">
                      {bedrooms} bed · {bathrooms} bath
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                    <span>Approx. Size</span>
                    <span className="font-semibold text-[#1E0A3C] dark:text-white">
                      {currentSqftLabel}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#EC4899]" /> Community
                    </span>
                    <span className="font-bold text-[#9333EA] dark:text-[#F472B6]">{area}, AB</span>
                  </div>
                  {streetAddress && (
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                      <span>Address</span>
                      <span className="font-medium text-[#1E0A3C] dark:text-white text-right truncate max-w-[180px]">
                        {streetAddress}
                        {postalCode ? ` · ${postalCode}` : ''}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#9333EA]" /> Date
                    </span>
                    <span className="font-mono text-xs font-bold text-[#1E0A3C] dark:text-white">
                      {preferredDate || 'Flexible'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#06B6D4]" /> Window
                    </span>
                    <span className="text-xs font-semibold text-[#1E0A3C] dark:text-white">
                      {arrivalWindow}
                    </span>
                  </div>

                  {selectedAddOns.length > 0 && (
                    <div className="pt-2.5 border-t border-fuchsia-100 dark:border-fuchsia-900/50">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#EC4899] block mb-2">
                        Extra Care Included ({selectedAddOns.length})
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-fuchsia-100/90">
                        {selectedAddOns.map((id) => {
                          const a = BOOKING_ADD_ONS.find((x) => x.id === id);
                          if (!a) return null;
                          return (
                            <li key={id} className="flex items-center gap-1.5 font-medium">
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                              <span>{a.label}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Custom Quote Confirmation Box (Zero Public Pricing) */}
                <div className="rounded-2xl bg-gradient-to-br from-fuchsia-50 via-purple-50 to-cyan-50 dark:from-[#221048] dark:via-[#2D1154] dark:to-[#112A42] border border-fuchsia-200 dark:border-fuchsia-700/70 p-4 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
                    <Sparkles className="h-4 w-4 text-[#EC4899]" />
                    Tailored Edmonton Quote
                  </div>
                  <p className="text-xs text-slate-600 dark:text-fuchsia-100/85 leading-relaxed">
                    No payment due today. Our local dispatch team reviews your exact checklist and confirms your personalized rate before your crew arrives.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl tidyups-btn-primary disabled:opacity-60 px-5 py-4 text-sm font-bold cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Confirm Booking Request
                    </>
                  )}
                </button>

                <div className="space-y-2 pt-1 text-xs text-slate-600 dark:text-fuchsia-200/80">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>24-hour satisfaction guarantee · Eco-safe supplies included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#EC4899] shrink-0" />
                    <span>
                      Prefer phone? Call{' '}
                      <a
                        href={BUSINESS_INFO.phoneHref}
                        className="font-bold text-[#9333EA] dark:text-[#F472B6] underline"
                      >
                        {BUSINESS_INFO.phoneDisplay}
                      </a>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
