import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  ChevronDown,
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
  Mail,
  MapPin,
  User,
  Plus,
  Minus,
  SlidersHorizontal,
  Wand2,
  X,
} from 'lucide-react';
import { BOOKING_ADD_ONS, BUSINESS_INFO, SERVICES } from '../data/siteData';
import { LOCATIONS } from '../data/locationsData';
import {
  ARRIVAL_WINDOWS,
  ENTRY_METHODS,
  FREQUENCIES,
  PROPERTY_TYPES,
  SQFT_BANDS,
  answerOptionKey,
} from '../data/bookingOptions';
import {
  QUICK_SERVICE_BOXES,
  findQuickBoxByServiceName,
  resolveInitialBookingService,
  validateServiceSelection,
} from '../data/bookingServices';
import { AddressAutocompleteInput } from '../components/AddressAutocompleteInput';
import {
  BookingCalendarPicker,
  formatReadableDate,
} from '../components/BookingCalendarPicker';
import { BookingFormTogglesPanel } from '../components/BookingFormTogglesPanel';
import {
  DEFAULT_BOOKING_FORM_SETTINGS,
  initAuth,
  isVerifiedOwner,
  saveBookingFormSettings,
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

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  length: number;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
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

const VOICE_EXAMPLES = [
  '3 bed 2 bath deep clean in Beaumont next Friday morning with inside oven',
  'Move out cleaning for a 2 bed condo in Edmonton downtown with fridge & cabinets',
  'Bi-weekly home cleaning in Leduc, 4 bedrooms, pet hair extraction',
];

const OFFICIAL_LOGO = '/assets/aistudio/Tidyups_Cleaning_Logo_2026_25af8d08.jpeg';

interface CleaningPackageTier {
  id: 'move-out' | 'basic' | 'deep';
  serviceName: string;
  shortLabel: string;
  tierKicker: string;
  title: string;
  subtitle: string;
  rateSummary: string;
  description: string;
  accent: 'blue' | 'emerald' | 'purple';
}

const CLEANING_PACKAGE_TIERS: CleaningPackageTier[] = [
  {
    id: 'move-out',
    serviceName: 'Move Out Cleaning',
    shortLabel: 'Move-Out',
    tierKicker: 'BLUE TIER - VACANT TURNOVER',
    title: 'Move-Out',
    subtitle: 'Move-Out Cleaning',
    rateSummary: 'Min 3 Hrs (2 Cleaners) or 6 Hrs (1 Cleaner)',
    description:
      'Complete empty-home or condo turnover: inside oven, inside fridge, inside all cabinets & drawers, baseboards, bathrooms, and floors.',
    accent: 'blue',
  },
  {
    id: 'basic',
    serviceName: 'Home Cleaning Services',
    shortLabel: 'Basic',
    tierKicker: 'EMERALD TIER - STANDARD UPKEEP',
    title: 'Basic Clean',
    subtitle: 'Basic Cleaning',
    rateSummary: '1 Pro Cleaner ($52.50/hr)',
    description:
      'Essential residential refresh with 1 professional cleaner: kitchen counters & exterior appliances, bathrooms sanitized, dusting, HEPA vacuuming & mopping.',
    accent: 'emerald',
  },
  {
    id: 'deep',
    serviceName: 'Deep Cleaning Services',
    shortLabel: 'Deep Clean',
    tierKicker: 'PURPLE TIER - HEAVY DETAIL SCRUB',
    title: 'Deep Clean',
    subtitle: 'Deep Cleaning',
    rateSummary: 'Min 2 Cleaners for 2 Hrs ($105/hr)',
    description:
      'Intensive 2-cleaner team scrub: hand-wiped baseboards, doors, frames, light switches, heavy kitchen degreasing, and bathroom tile & grout scrub.',
    accent: 'purple',
  },
];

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

  const [service, setService] = useState(() =>
    resolveInitialBookingService(
      params.get('service'),
      SERVICES.map((s) => s.name)
    )
  );
  const [servicePickError, setServicePickError] = useState<string | null>(null);
  const serviceBoxesRef = useRef<HTMLDivElement | null>(null);
  const handleSelectService = (nextService: string) => {
    setService(nextService);
    if (nextService.trim()) {
      setServicePickError(null);
    }
  };
  const [propertyType, setPropertyType] = useState<string>(PROPERTY_TYPES[0]);
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [sqftBand, setSqftBand] = useState<string>(SQFT_BANDS[1].id);
  const [frequency, setFrequency] = useState<string>(FREQUENCIES[0].id);
  // Default empty string -> automatically resolves to ASAP unless customer picks a calendar date
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [arrivalWindow, setArrivalWindow] = useState<string>(ARRIVAL_WINDOWS[0]);
  const [entryMethod, setEntryMethod] = useState<string>(ENTRY_METHODS[0]);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [addOnsExpanded, setAddOnsExpanded] = useState(false);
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
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [formSettings, setFormSettings] = useState<BookingFormSettings>(
    DEFAULT_BOOKING_FORM_SETTINGS
  );

  // Subtle Owner-Only Quick Customize Drawer (invisible to regular visitors)
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftSettings, setDraftSettings] = useState<BookingFormSettings>(
    DEFAULT_BOOKING_FORM_SETTINGS
  );
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsStatus, setSettingsStatus] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    const unsubSettings = subscribeBookingFormSettings((nextSettings) => {
      setFormSettings(nextSettings);
      setDraftSettings((prev) => (settingsDirty ? prev : nextSettings));
    });
    const unsubAuth = initAuth(
      (user) => setAuthUser(user),
      () => setAuthUser(null)
    );
    return () => {
      unsubSettings();
      unsubAuth();
    };
  }, [settingsDirty]);

  const ownerCanCustomize = isVerifiedOwner(authUser);

  const hiddenSet = useMemo(
    () => new Set(formSettings.hiddenAnswerOptions ?? []),
    [formSettings.hiddenAnswerOptions]
  );

  const activeFrequencies = useMemo(() => {
    const filtered = FREQUENCIES.filter(
      (f) => !hiddenSet.has(answerOptionKey('freq', f.id))
    );
    return filtered.length > 0 ? filtered : FREQUENCIES;
  }, [hiddenSet]);

  const activePropertyTypes = useMemo(() => {
    const filtered = PROPERTY_TYPES.filter(
      (p) => !hiddenSet.has(answerOptionKey('property', p))
    );
    return filtered.length > 0 ? filtered : PROPERTY_TYPES;
  }, [hiddenSet]);

  const activeArrivalWindows = useMemo(() => {
    const filtered = ARRIVAL_WINDOWS.filter(
      (w) => !hiddenSet.has(answerOptionKey('window', w))
    );
    return filtered.length > 0 ? filtered : ARRIVAL_WINDOWS;
  }, [hiddenSet]);

  const activeEntryMethods = useMemo(() => {
    const filtered = ENTRY_METHODS.filter(
      (m) => !hiddenSet.has(answerOptionKey('entry', m))
    );
    return filtered.length > 0 ? filtered : ENTRY_METHODS;
  }, [hiddenSet]);

  const activeAddOns = useMemo(
    () =>
      BOOKING_ADD_ONS.filter(
        (a) => !hiddenSet.has(answerOptionKey('addon', a.id))
      ),
    [hiddenSet]
  );

  // Ensure selected defaults remain within active options when owner hides one
  useEffect(() => {
    if (!activeFrequencies.some((f) => f.id === frequency)) {
      setFrequency(activeFrequencies[0].id);
    }
    if (!activePropertyTypes.some((p) => p === propertyType)) {
      setPropertyType(activePropertyTypes[0]);
    }
    if (!activeArrivalWindows.some((w) => w === arrivalWindow)) {
      setArrivalWindow(activeArrivalWindows[0]);
    }
    if (!activeEntryMethods.some((m) => m === entryMethod)) {
      setEntryMethod(activeEntryMethods[0]);
    }
  }, [
    activeFrequencies,
    activePropertyTypes,
    activeArrivalWindows,
    activeEntryMethods,
    frequency,
    propertyType,
    arrivalWindow,
    entryMethod,
  ]);

  // Continuous Voice & natural-language assistant state
  const [voiceInput, setVoiceInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [assistantReply, setAssistantReply] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const userStoppedMicRef = useRef(true);
  const accumulatedTranscriptRef = useRef('');
  const cycleFinalRef = useRef('');
  const latestTranscriptRef = useRef('');
  const micRestartTimerRef = useRef<number | null>(null);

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
      userStoppedMicRef.current = true;
      if (micRestartTimerRef.current !== null) {
        window.clearTimeout(micRestartTimerRef.current);
      }
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore cleanup stop errors
      }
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
            preferredDate: preferredDate || 'ASAP',
            arrivalWindow,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not understand booking details.');
      }

      if (data.serviceName && SERVICES.some((s) => s.name === data.serviceName)) {
        handleSelectService(data.serviceName);
      }
      if (
        data.propertyType &&
        activePropertyTypes.includes(data.propertyType as (typeof PROPERTY_TYPES)[number])
      ) {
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
      if (data.frequency && activeFrequencies.some((f) => f.id === data.frequency)) {
        setFrequency(data.frequency);
      }
      if (data.preferredDate && /^\d{4}-\d{2}-\d{2}$/.test(data.preferredDate)) {
        setPreferredDate(data.preferredDate);
      }
      if (
        data.arrivalWindow &&
        activeArrivalWindows.includes(data.arrivalWindow as (typeof ARRIVAL_WINDOWS)[number])
      ) {
        setArrivalWindow(data.arrivalWindow);
      }
      if (
        data.entryMethod &&
        activeEntryMethods.includes(data.entryMethod as (typeof ENTRY_METHODS)[number])
      ) {
        setEntryMethod(data.entryMethod);
      }
      if (data.firstName) setFirstName(data.firstName);
      if (data.lastName) setLastName(data.lastName);
      if (!data.firstName && !data.lastName && typeof data.fullName === 'string' && data.fullName.trim()) {
        const parts = data.fullName.trim().split(/\s+/);
        setFirstName(parts[0] || '');
        if (parts.length > 1) {
          setLastName(parts.slice(1).join(' '));
        }
      }
      if (data.phone) setPhone(data.phone);
      if (data.email) setEmail(data.email);
      if (data.streetAddress) setStreetAddress(data.streetAddress);
      if (data.city && LOCATIONS.some((l) => l.city.toLowerCase() === data.city.toLowerCase())) {
        setArea(LOCATIONS.find((l) => l.city.toLowerCase() === data.city.toLowerCase())!.city);
      }
      if (data.postalCode) setPostalCode(data.postalCode.toUpperCase());
      if (Array.isArray(data.addOnIds) && data.addOnIds.length > 0) {
        const validIds = data.addOnIds.filter((id: string) =>
          activeAddOns.some((a) => a.id === id)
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
      accumulatedTranscriptRef.current = '';
      latestTranscriptRef.current = '';
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'Unable to parse booking request.');
    } finally {
      setIsParsing(false);
    }
  };

  const stopVoiceMicAndFill = (autoParse = true) => {
    userStoppedMicRef.current = true;
    if (micRestartTimerRef.current !== null) {
      window.clearTimeout(micRestartTimerRef.current);
      micRestartTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    recognitionRef.current = null;
    setIsListening(false);

    const captured = latestTranscriptRef.current.trim() || voiceInput.trim();
    if (autoParse && captured) {
      void applyParsedBooking(captured);
    }
  };

  const toggleVoiceMic = () => {
    setVoiceError(null);
    if (isListening) {
      stopVoiceMicAndFill(true);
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
    recognition.interimResults = true;
    recognition.continuous = true;

    userStoppedMicRef.current = false;
    accumulatedTranscriptRef.current = voiceInput.trim();
    cycleFinalRef.current = '';
    latestTranscriptRef.current = voiceInput.trim();

    recognition.onresult = (event) => {
      let cycleFinal = '';
      let cycleInterim = '';
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const piece = res?.[0]?.transcript || '';
        if (!piece) continue;
        if (res.isFinal) {
          cycleFinal += `${piece} `;
        } else {
          cycleInterim += `${piece} `;
        }
      }
      cycleFinalRef.current = cycleFinal.trim();
      const combined = [
        accumulatedTranscriptRef.current,
        cycleFinalRef.current,
        cycleInterim.trim(),
      ]
        .filter(Boolean)
        .join(' ')
        .trim();

      if (combined) {
        latestTranscriptRef.current = combined;
        setVoiceInput(combined);
      }
    };

    recognition.onerror = (event) => {
      const code = event?.error || '';
      // Ignore normal silence/pause interruptions so continuous dictation keeps running
      if (code === 'no-speech' || code === 'aborted') {
        return;
      }
      userStoppedMicRef.current = true;
      setIsListening(false);
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setVoiceError(
          'Microphone permission was denied. Allow microphone access in your browser bar or type your details below.'
        );
      } else if (code === 'audio-capture') {
        setVoiceError('No working microphone was detected on this device.');
      } else {
        setVoiceError(
          'Microphone connection interrupted. You can keep typing or tap Speak Booking again.'
        );
      }
    };

    recognition.onend = () => {
      // Save whatever finalized words came from this browser cycle
      if (cycleFinalRef.current) {
        accumulatedTranscriptRef.current = [
          accumulatedTranscriptRef.current,
          cycleFinalRef.current,
        ]
          .filter(Boolean)
          .join(' ')
          .trim();
        cycleFinalRef.current = '';
      }

      // Auto-restart seamlessly if the user did NOT tap Stop (prevents ~2s mobile/Chrome cutoffs)
      if (!userStoppedMicRef.current) {
        micRestartTimerRef.current = window.setTimeout(() => {
          if (userStoppedMicRef.current) return;
          try {
            recognition.start();
          } catch {
            setIsListening(false);
            userStoppedMicRef.current = true;
          }
        }, 120);
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      userStoppedMicRef.current = true;
      setIsListening(false);
      setVoiceError('Could not start microphone. Please try again or type your request.');
    }
  };

  const handleSaveDrawerSettings = async () => {
    setSettingsSaving(true);
    setSettingsStatus(null);
    setSettingsError(null);
    try {
      await saveBookingFormSettings(draftSettings);
      setSettingsDirty(false);
      setSettingsStatus('Saved! Your /booking page questions updated live.');
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : 'Unable to save toggles.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const serviceCheck = validateServiceSelection(service);
    if (!serviceCheck.valid) {
      setServicePickError(serviceCheck.error);
      setSubmitError(serviceCheck.error);
      serviceBoxesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (formSettings.preferredDateVisible && formSettings.preferredDateRequired && !preferredDate) {
      setSubmitError('Please select a preferred cleaning date on the calendar.');
      return;
    }

    setIsSubmitting(true);

    const selectedAddOnLabels = selectedAddOns
      .map((id) => BOOKING_ADD_ONS.find((a) => a.id === id)?.label)
      .filter((v): v is string => Boolean(v));
    const freqLabel = formSettings.frequencyVisible
      ? FREQUENCIES.find((f) => f.id === frequency)?.label ?? 'One-Time'
      : 'One-Time';

    try {
      const effectiveFirstName = formSettings.firstNameVisible ? firstName.trim() : '';
      const effectiveLastName = formSettings.lastNameVisible ? lastName.trim() : '';
      const effectiveFullName = [effectiveFirstName, effectiveLastName].filter(Boolean).join(' ');
      const effectiveEmail = formSettings.emailVisible ? email.trim() : '';
      const effectivePhone = formSettings.phoneVisible ? phone.trim() : '';
      const effectiveStreet = formSettings.streetAddressVisible ? streetAddress.trim() : '';
      const effectivePostal = formSettings.postalCodeVisible ? postalCode.trim().toUpperCase() : '';
      // Automatically uses 'ASAP' if customer leaves calendar untouched
      const effectiveDate = formSettings.preferredDateVisible
        ? preferredDate.trim() || 'ASAP'
        : 'ASAP';
      const effectiveWindow = formSettings.arrivalWindowVisible ? arrivalWindow : '';
      const effectiveEntry = formSettings.entryMethodVisible ? entryMethod : '';
      const effectiveNotes = formSettings.notesVisible ? notes.trim() : '';
      const effectiveArea = formSettings.areaVisible ? area : 'Edmonton';

      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: effectiveFirstName,
          lastName: effectiveLastName,
          fullName: effectiveFullName,
          email: effectiveEmail,
          phone: effectivePhone,
          area: effectiveArea,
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
          utmSource: params.get('utm_source') || undefined,
          utmCampaign: params.get('utm_campaign') || undefined,
          requiredFields: {
            firstName: formSettings.firstNameVisible && formSettings.firstNameRequired,
            lastName: formSettings.lastNameVisible && formSettings.lastNameRequired,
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
          firstName: effectiveFirstName,
          lastName: effectiveLastName,
          fullName: effectiveFullName,
          email: effectiveEmail,
          phone: effectivePhone,
          area: effectiveArea,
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
        area: effectiveArea,
        streetAddress: effectiveStreet,
        postalCode: effectivePostal,
        preferredDate: effectiveDate,
        arrivalWindow: effectiveWindow,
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
                  {confirmation.preferredDate === 'ASAP'
                    ? 'ASAP'
                    : formatReadableDate(confirmation.preferredDate)}
                  {confirmation.arrivalWindow ? ` · ${confirmation.arrivalWindow}` : ''}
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

  const currentFreqLabel =
    FREQUENCIES.find((f) => f.id === frequency)?.label ?? 'One-Time';
  const currentSqftLabel = SQFT_BANDS.find((b) => b.id === sqftBand)?.label ?? '';
  const selectedTier = CLEANING_PACKAGE_TIERS.find((t) => t.serviceName === service) ?? null;

  const firstNameFilled = firstName.trim().length >= 1;
  const lastNameFilled = lastName.trim().length >= 1;
  const phoneFilled = phone.replace(/\D/g, '').length >= 7;
  const emailFilled = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const notesFilled = notes.trim().length >= 2;

  const showContactSection =
    formSettings.firstNameVisible ||
    formSettings.lastNameVisible ||
    formSettings.phoneVisible ||
    formSettings.emailVisible;

  const showScheduleSection =
    formSettings.preferredDateVisible ||
    formSettings.arrivalWindowVisible ||
    formSettings.entryMethodVisible ||
    formSettings.streetAddressVisible ||
    formSettings.areaVisible ||
    formSettings.postalCodeVisible ||
    formSettings.notesVisible;

  const stepNumContact = 2;
  const stepNumProperty = 2 + (showContactSection ? 1 : 0);
  const stepNumSchedule =
    stepNumProperty + (formSettings.propertyDetailsVisible ? 1 : 0);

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

            {/* Right Controls: Owner-only Quick Toggles + Bright / Dark Switch */}
            <div className="flex flex-wrap shrink-0 items-center gap-2.5 self-start lg:self-center">
              {ownerCanCustomize && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftSettings(formSettings);
                    setSettingsDirty(false);
                    setSettingsStatus(null);
                    setSettingsError(null);
                    setDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white text-[#7C3AED] hover:bg-fuchsia-50 px-4 py-2 text-xs font-extrabold shadow-lg transition-all cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#EC4899]" />
                  Customize Questions
                </button>
              )}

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

          {/* Embedded Continuous Voice & Natural-Language Auto-Fill Panel */}
          {formSettings.voiceAssistantVisible && (
            <div className="mt-7 rounded-2xl bg-white/15 dark:bg-[#0D0522]/75 backdrop-blur-md border border-white/30 dark:border-fuchsia-500/40 p-4 sm:p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-100">
                  <Wand2 className="h-4 w-4 text-amber-300" />
                  Voice-Active &amp; Smart Auto-Fill Assistant
                </span>
                <span className="text-[11px] font-medium text-pink-100/90">
                  {isListening
                    ? 'Mic stays open while you speak — tap Stop & Auto-Fill when finished'
                    : 'Tap mic or try an instant prompt below'}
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
                  {isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4 text-[#EC4899]" />
                  )}
                  {isListening ? 'Listening... Stop & Auto-Fill' : 'Speak Booking'}
                </button>

                <div className="relative flex-1 flex gap-2">
                  <input
                    type="text"
                    value={voiceInput}
                    onChange={(e) => setVoiceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (isListening) {
                          stopVoiceMicAndFill(true);
                        } else {
                          void applyParsedBooking(voiceInput);
                        }
                      }
                    }}
                    placeholder='e.g. "3 bed 2 bath deep clean in Beaumont next Tuesday morning with inside oven"'
                    className="w-full rounded-xl border border-white/40 bg-white/95 dark:bg-[#170C30] px-4 py-3 text-sm text-[#1E0A3C] dark:text-white placeholder:text-slate-500 dark:placeholder:text-fuchsia-300/60 focus:border-cyan-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isParsing || !voiceInput.trim()}
                    onClick={() => {
                      if (isListening) {
                        stopVoiceMicAndFill(true);
                      } else {
                        void applyParsedBooking(voiceInput);
                      }
                    }}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#06B6D4] hover:bg-[#0891B2] disabled:opacity-50 px-5 py-3 text-sm font-bold text-white shadow-md transition-colors cursor-pointer"
                  >
                    {isParsing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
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
          )}
        </div>
      </section>

      {/* Main Vibrant Form & Sticky Summary */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* Part A: Top Service-Choice Boxes directly underneath Voice & Smart Autofill */}
        <div
          ref={serviceBoxesRef}
          className={`mb-8 rounded-3xl border-2 p-5 sm:p-7 transition-all duration-200 ${
            servicePickError
              ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/35 shadow-[0_0_28px_-4px_rgba(244,63,94,0.45)] ring-2 ring-rose-400/50'
              : 'border-fuchsia-200/90 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] shadow-md tidyups-glow-card'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E0A3C] dark:text-white">
              What kind of clean do you need?
            </h2>
            {findQuickBoxByServiceName(service) ? (
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#9333EA] dark:text-[#F472B6]">
                <CheckCircle2 className="h-4 w-4 text-[#EC4899]" />
                Selected: {findQuickBoxByServiceName(service)?.label}
              </span>
            ) : service ? (
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#9333EA] dark:text-[#F472B6]">
                <CheckCircle2 className="h-4 w-4 text-[#EC4899]" />
                Selected: {service}
              </span>
            ) : (
              <span className="text-xs sm:text-sm font-bold text-[#EC4899] dark:text-[#F472B6]">
                Tap one option to get started
              </span>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label="What kind of clean do you need?"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {QUICK_SERVICE_BOXES.map((box) => {
              const isSelected = findQuickBoxByServiceName(service)?.id === box.id;
              return (
                <button
                  key={box.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectService(box.serviceName)}
                  className={`group relative flex min-h-[104px] flex-col justify-between rounded-2xl border-2 px-6 py-5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EC4899] ${
                    isSelected
                      ? 'border-[#EC4899] bg-gradient-to-br from-[#EC4899] via-[#C026D3] to-[#7C3AED] text-white shadow-[0_12px_30px_-8px_rgba(236,72,153,0.65)] ring-2 ring-[#F472B6]/60 scale-[1.01]'
                      : servicePickError
                        ? 'border-rose-400 dark:border-rose-500 bg-white dark:bg-[#1D0F3D] text-[#1E0A3C] dark:text-white hover:border-[#EC4899] hover:bg-fuchsia-50/70 dark:hover:bg-[#271352]'
                        : 'border-fuchsia-200 dark:border-fuchsia-800/80 bg-fuchsia-50/50 dark:bg-[#1B0E38] text-[#1E0A3C] dark:text-white hover:border-[#EC4899] hover:bg-fuchsia-50 dark:hover:bg-[#25124B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                      {box.label}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        isSelected
                          ? 'border-white bg-white text-[#9333EA]'
                          : 'border-fuchsia-300 dark:border-fuchsia-700 bg-white/80 dark:bg-[#120826]'
                      }`}
                    >
                      {isSelected && <Check className="h-4 w-4 stroke-[3]" />}
                    </span>
                  </div>
                  <span
                    className={`mt-2 block text-xs sm:text-sm font-medium ${
                      isSelected ? 'text-pink-50' : 'text-slate-600 dark:text-fuchsia-200/80'
                    }`}
                  >
                    {box.tagline}
                  </span>
                </button>
              );
            })}
          </div>

          {servicePickError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-300 dark:border-rose-700 bg-white/90 dark:bg-rose-950/60 px-4 py-2.5 text-sm font-bold text-rose-700 dark:text-rose-200"
            >
              {servicePickError}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Clean Steps (Extra Care Add-Ons moved last & muted) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: 3 Color-Coded Cleaning Package Tiers */}
            <section className="overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0B1020] shadow-sm dark:shadow-[0_18px_45px_-20px_rgba(15,23,42,0.95)]">
              <div className="p-5 sm:p-7 space-y-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white uppercase">
                      1. Choose Your Cleaning Package (3 Color-Coded Tiers){' '}
                      <span className="text-amber-500 dark:text-amber-400">*</span>
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                      {CLEANING_PACKAGE_TIERS.map((tier) => {
                        const isSelected = service === tier.serviceName;
                        const legendStyles =
                          tier.accent === 'blue'
                            ? isSelected
                              ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                              : 'border-blue-400/50 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-200 hover:border-blue-400'
                            : tier.accent === 'emerald'
                              ? isSelected
                                ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
                                : 'border-emerald-400/50 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-200 hover:border-emerald-400'
                              : isSelected
                                ? 'border-purple-500 bg-purple-600 text-white shadow-sm'
                                : 'border-purple-400/50 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-200 hover:border-purple-400';

                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectService(tier.serviceName)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${legendStyles}`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isSelected
                                  ? 'bg-white'
                                  : tier.accent === 'blue'
                                    ? 'bg-blue-500'
                                    : tier.accent === 'emerald'
                                      ? 'bg-emerald-500'
                                      : 'bg-purple-500'
                              }`}
                            />
                            {tier.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="inline-flex items-center rounded-full border border-amber-400/70 bg-amber-50 dark:bg-amber-950/45 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      Required *
                    </span>
                  </div>
                </div>

                {/* 3 Color-Coded Tier Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                  {CLEANING_PACKAGE_TIERS.map((tier) => {
                    const active = service === tier.serviceName;
                    const themeClasses =
                      tier.accent === 'blue'
                        ? {
                            topBar: 'bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#38BDF8]',
                            card: active
                              ? 'border-blue-500 dark:border-blue-400 bg-blue-50/60 dark:bg-[#0D1A36] shadow-[0_0_28px_-6px_rgba(59,130,246,0.5)] ring-1 ring-blue-400/50'
                              : 'border-blue-200 dark:border-blue-900/80 bg-slate-50/70 dark:bg-[#0B1429] hover:border-blue-400 dark:hover:border-blue-500/80',
                            dot: 'bg-blue-400',
                            subtitle: 'text-blue-600 dark:text-sky-400',
                            rateBox:
                              'border-blue-300/90 dark:border-blue-600/70 bg-blue-100/70 dark:bg-blue-950/65 text-blue-900 dark:text-sky-100',
                            radio: active
                              ? 'border-blue-500 bg-blue-500 text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-transparent',
                          }
                        : tier.accent === 'emerald'
                          ? {
                              topBar: 'bg-gradient-to-r from-[#059669] via-[#10B981] to-[#34D399]',
                              card: active
                                ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50/60 dark:bg-[#09211D] shadow-[0_0_28px_-6px_rgba(16,185,129,0.5)] ring-1 ring-emerald-400/50'
                                : 'border-emerald-200 dark:border-emerald-900/80 bg-slate-50/70 dark:bg-[#081A18] hover:border-emerald-400 dark:hover:border-emerald-500/80',
                              dot: 'bg-emerald-400',
                              subtitle: 'text-emerald-600 dark:text-emerald-400',
                              rateBox:
                                'border-emerald-300/90 dark:border-emerald-600/70 bg-emerald-100/70 dark:bg-emerald-950/65 text-emerald-900 dark:text-emerald-100',
                              radio: active
                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                : 'border-slate-300 dark:border-slate-600 bg-transparent',
                            }
                          : {
                              topBar: 'bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#D946EF]',
                              card: active
                                ? 'border-purple-500 dark:border-purple-400 bg-purple-50/60 dark:bg-[#1A1033] shadow-[0_0_28px_-6px_rgba(168,85,247,0.5)] ring-1 ring-purple-400/50'
                                : 'border-purple-200 dark:border-purple-900/80 bg-slate-50/70 dark:bg-[#130D26] hover:border-purple-400 dark:hover:border-purple-500/80',
                              dot: 'bg-purple-400',
                              subtitle: 'text-purple-600 dark:text-purple-400',
                              rateBox:
                                'border-purple-300/90 dark:border-purple-600/70 bg-purple-100/70 dark:bg-purple-950/65 text-purple-900 dark:text-purple-100',
                              radio: active
                                ? 'border-purple-500 bg-purple-500 text-white'
                                : 'border-slate-300 dark:border-slate-600 bg-transparent',
                            };

                    return (
                      <button
                        key={tier.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectService(tier.serviceName)}
                        className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EC4899] ${themeClasses.card}`}
                      >
                        <div className={`h-1.5 w-full ${themeClasses.topBar}`} />
                        <div className="flex flex-1 flex-col p-4 sm:p-5 space-y-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-slate-950/70 px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100 leading-tight">
                              <span className={`h-2 w-2 shrink-0 rounded-full ${themeClasses.dot}`} />
                              <span>{tier.tierKicker}</span>
                            </span>
                            <span
                              className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${themeClasses.radio}`}
                            >
                              {active && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                          </div>

                          <div>
                            <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                              {tier.title}
                            </h3>
                            <p className={`text-sm font-bold mt-0.5 ${themeClasses.subtitle}`}>
                              {tier.subtitle}
                            </p>
                          </div>

                          <div
                            className={`rounded-xl border px-3 py-2 text-xs font-extrabold tabular-nums leading-snug ${themeClasses.rateBox}`}
                          >
                            {tier.rateSummary}
                          </div>

                          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300/90">
                            {tier.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Specialty / Commercial Package Override */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                  <label
                    htmlFor="booking-service"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-400"
                  >
                    Need commercial, move-in, or another specialty clean?
                  </label>
                  <select
                    id="booking-service"
                    value={service}
                    onChange={(e) => handleSelectService(e.target.value)}
                    className="sm:w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:border-[#EC4899] focus:outline-none"
                  >
                    <option value="">-- Select a cleaning package --</option>
                    {SERVICES.map((s) => (
                      <option key={s.slug} value={s.name}>
                        {s.name} — {s.category}
                      </option>
                    ))}
                  </select>
                </div>

                {formSettings.frequencyVisible && (
                  <div className="pt-1">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                      How Often?
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {activeFrequencies.map((freq) => {
                        const active = frequency === freq.id;
                        return (
                          <button
                            key={freq.id}
                            type="button"
                            onClick={() => setFrequency(freq.id)}
                            className={`rounded-2xl border-2 px-3.5 py-3 text-left transition-all cursor-pointer ${
                              active
                                ? 'border-[#EC4899] bg-gradient-to-br from-[#EC4899] to-[#9333EA] text-white shadow-md'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 hover:border-purple-400'
                            }`}
                          >
                            <span className="block text-sm font-bold">{freq.label}</span>
                            <span
                              className={`block text-[11px] mt-0.5 ${
                                active ? 'text-pink-100' : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {freq.sub}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Step 2: Your Name & Contact Information (Each Box Lights Up When Filled) */}
            {showContactSection && (
              <section className="rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#070B16] p-5 sm:p-7 space-y-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <User className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-extrabold tracking-tight uppercase text-emerald-700 dark:text-emerald-400">
                    {stepNumContact}. Your Name &amp; Contact Information (Each Box Lights Up When Filled)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {formSettings.firstNameVisible && (
                    <div
                      className={`rounded-2xl border-2 p-4 transition-all duration-200 ${
                        firstNameFilled
                          ? 'border-emerald-400 bg-emerald-50/75 dark:bg-[#09221F] shadow-[0_0_24px_-4px_rgba(16,185,129,0.45)] ring-1 ring-emerald-400/40'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <label
                          htmlFor="booking-first-name"
                          className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                        >
                          First Name{' '}
                          {formSettings.firstNameRequired && (
                            <span className="text-amber-500 dark:text-amber-400">*</span>
                          )}
                        </label>
                        {firstNameFilled ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/70 bg-emerald-100 dark:bg-emerald-900/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-200 whitespace-nowrap">
                            <Check className="h-3 w-3 stroke-[3]" />
                            Filled
                          </span>
                        ) : formSettings.firstNameRequired ? (
                          <span className="rounded-full border border-amber-400/70 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 whitespace-nowrap">
                            Required *
                          </span>
                        ) : (
                          <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            Optional
                          </span>
                        )}
                      </div>
                      <input
                        id="booking-first-name"
                        type="text"
                        required={formSettings.firstNameRequired}
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="e.g. Sarah"
                        maxLength={60}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-colors ${
                          firstNameFilled
                            ? 'border-emerald-400/80 bg-white dark:bg-[#071917] focus:border-emerald-400'
                            : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#070B16] focus:border-emerald-400'
                        }`}
                      />
                    </div>
                  )}

                  {formSettings.lastNameVisible && (
                    <div
                      className={`rounded-2xl border-2 p-4 transition-all duration-200 ${
                        lastNameFilled
                          ? 'border-emerald-400 bg-emerald-50/75 dark:bg-[#09221F] shadow-[0_0_24px_-4px_rgba(16,185,129,0.45)] ring-1 ring-emerald-400/40'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <label
                          htmlFor="booking-last-name"
                          className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                        >
                          Last Name{' '}
                          {formSettings.lastNameRequired && (
                            <span className="text-amber-500 dark:text-amber-400">*</span>
                          )}
                        </label>
                        {lastNameFilled ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/70 bg-emerald-100 dark:bg-emerald-900/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-200 whitespace-nowrap">
                            <Check className="h-3 w-3 stroke-[3]" />
                            Filled
                          </span>
                        ) : formSettings.lastNameRequired ? (
                          <span className="rounded-full border border-amber-400/70 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 whitespace-nowrap">
                            Required *
                          </span>
                        ) : (
                          <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            Optional
                          </span>
                        )}
                      </div>
                      <input
                        id="booking-last-name"
                        type="text"
                        required={formSettings.lastNameRequired}
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="e.g. Jenkins"
                        maxLength={60}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-colors ${
                          lastNameFilled
                            ? 'border-emerald-400/80 bg-white dark:bg-[#071917] focus:border-emerald-400'
                            : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#070B16] focus:border-emerald-400'
                        }`}
                      />
                    </div>
                  )}

                  {formSettings.phoneVisible && (
                    <div
                      className={`rounded-2xl border-2 p-4 transition-all duration-200 ${
                        phoneFilled
                          ? 'border-emerald-400 bg-emerald-50/75 dark:bg-[#09221F] shadow-[0_0_24px_-4px_rgba(16,185,129,0.45)] ring-1 ring-emerald-400/40'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <label
                          htmlFor="booking-phone"
                          className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                        >
                          Mobile Number (For Quote){' '}
                          {formSettings.phoneRequired && (
                            <span className="text-amber-500 dark:text-amber-400">*</span>
                          )}
                        </label>
                        {phoneFilled ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/70 bg-emerald-100 dark:bg-emerald-900/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-200 whitespace-nowrap">
                            <Check className="h-3 w-3 stroke-[3]" />
                            Filled
                          </span>
                        ) : formSettings.phoneRequired ? (
                          <span className="rounded-full border border-amber-400/70 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 whitespace-nowrap">
                            Required *
                          </span>
                        ) : (
                          <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            Optional
                          </span>
                        )}
                      </div>
                      <input
                        id="booking-phone"
                        type="tel"
                        required={formSettings.phoneRequired}
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. (780) 555-0199"
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-colors ${
                          phoneFilled
                            ? 'border-emerald-400/80 bg-white dark:bg-[#071917] focus:border-emerald-400'
                            : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#070B16] focus:border-emerald-400'
                        }`}
                      />
                    </div>
                  )}

                  {formSettings.emailVisible && (
                    <div
                      className={`rounded-2xl border-2 p-4 transition-all duration-200 ${
                        emailFilled
                          ? 'border-emerald-400 bg-emerald-50/75 dark:bg-[#09221F] shadow-[0_0_24px_-4px_rgba(16,185,129,0.45)] ring-1 ring-emerald-400/40'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <label
                          htmlFor="booking-email"
                          className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                        >
                          Email Address (For Official Quote){' '}
                          {formSettings.emailRequired && (
                            <span className="text-amber-500 dark:text-amber-400">*</span>
                          )}
                        </label>
                        {emailFilled ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/70 bg-emerald-100 dark:bg-emerald-900/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-200 whitespace-nowrap">
                            <Check className="h-3 w-3 stroke-[3]" />
                            Filled
                          </span>
                        ) : formSettings.emailRequired ? (
                          <span className="rounded-full border border-amber-400/70 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 whitespace-nowrap">
                            Required *
                          </span>
                        ) : (
                          <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            Optional
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Mail
                          className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors ${
                            emailFilled ? 'text-emerald-500' : 'text-sky-500'
                          }`}
                        />
                        <input
                          id="booking-email"
                          type="email"
                          required={formSettings.emailRequired}
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="sarah@example.com"
                          className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-colors ${
                            emailFilled
                              ? 'border-emerald-400/80 bg-white dark:bg-[#071917] focus:border-emerald-400'
                              : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#070B16] focus:border-emerald-400'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Step 2: Home & Property Details (Interactive Steppers) */}
            {formSettings.propertyDetailsVisible && (
              <section className="overflow-hidden rounded-3xl border-2 border-pink-200 dark:border-pink-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
                <div className="h-1.5 bg-gradient-to-r from-[#EC4899] to-[#F43F5E]" />
                <div className="p-6 sm:p-7 space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EC4899] to-[#F43F5E] text-sm font-bold text-white shadow-sm">
                      {stepNumProperty}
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
                      {activePropertyTypes.map((pt) => {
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

            {/* Step 3: Schedule Calendar (Auto-ASAP) & Alberta Address Autocomplete */}
            {showScheduleSection && (
              <section className="overflow-hidden rounded-3xl border-2 border-fuchsia-200 dark:border-fuchsia-700/60 bg-white dark:bg-[#150B2E] shadow-sm tidyups-glow-card">
                <div className="h-1.5 bg-gradient-to-r from-[#D946EF] to-[#7C3AED]" />
                <div className="p-6 sm:p-7 space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D946EF] to-[#7C3AED] text-sm font-bold text-white shadow-sm">
                      {stepNumSchedule}
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1E0A3C] dark:text-white">
                        Schedule &amp; Service Address
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-fuchsia-200/75">
                        Pick a calendar day below or leave untouched for automatic ASAP scheduling
                      </p>
                    </div>
                  </div>

                  {(formSettings.preferredDateVisible ||
                    formSettings.arrivalWindowVisible ||
                    formSettings.entryMethodVisible) && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {formSettings.preferredDateVisible && (
                        <div
                          className={
                            formSettings.arrivalWindowVisible || formSettings.entryMethodVisible
                              ? 'lg:col-span-7'
                              : 'lg:col-span-12'
                          }
                        >
                          <span className="block text-xs font-bold text-slate-700 dark:text-fuchsia-200 mb-1.5">
                            Preferred Date Calendar{' '}
                            {formSettings.preferredDateRequired ? (
                              <span className="text-[#EC4899]">*</span>
                            ) : (
                              <span className="font-normal text-slate-400">
                                (Optional — defaults to ASAP)
                              </span>
                            )}
                          </span>
                          <BookingCalendarPicker
                            value={preferredDate}
                            required={formSettings.preferredDateRequired}
                            onChange={setPreferredDate}
                          />
                        </div>
                      )}

                      {(formSettings.arrivalWindowVisible || formSettings.entryMethodVisible) && (
                        <div
                          className={`space-y-4 ${
                            formSettings.preferredDateVisible ? 'lg:col-span-5' : 'lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 gap-4 space-y-0'
                          }`}
                        >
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
                                {activeArrivalWindows.map((win) => (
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
                                {activeEntryMethods.map((m) => (
                                  <option key={m} value={m}>
                                    {m}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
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

                  {(formSettings.areaVisible || formSettings.postalCodeVisible) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {formSettings.areaVisible && (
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
                      )}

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
                  )}
                  {formSettings.notesVisible && (
                    <div
                      className={`rounded-2xl border-2 p-4 transition-all duration-200 ${
                        notesFilled
                          ? 'border-emerald-400 bg-emerald-50/60 dark:bg-[#09221F] shadow-[0_0_20px_-6px_rgba(16,185,129,0.4)]'
                          : 'border-fuchsia-200/80 dark:border-fuchsia-800/60 bg-fuchsia-50/30 dark:bg-[#1B0E38]/60'
                      }`}
                    >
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
                        className="w-full rounded-xl border border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#150B2E] px-3.5 py-2.5 text-sm text-[#1E0A3C] dark:text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {submitError && (
              <p className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-200">
                {submitError}
              </p>
            )}

            {/* Last & Subtle: Compact, Low-Key Optional Extra Care Add-Ons underneath Contact Info */}
            {formSettings.addOnsVisible && activeAddOns.length > 0 && (
              <section
                aria-label="Optional Extra Care Add-Ons"
                className="rounded-2xl border border-slate-200/90 dark:border-fuchsia-950/60 bg-slate-50/75 dark:bg-[#110824]/65 px-4 py-3"
              >
                <button
                  type="button"
                  onClick={() => setAddOnsExpanded((v) => !v)}
                  className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-semibold text-slate-600 dark:text-fuchsia-200/75">
                      Optional Extra Care Add-Ons
                    </span>
                    {selectedAddOns.length > 0 && (
                      <span className="rounded-full bg-slate-200 dark:bg-fuchsia-950 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-fuchsia-200">
                        {selectedAddOns.length} selected
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-fuchsia-300/65 shrink-0">
                    {addOnsExpanded ? 'Hide' : 'Show'}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        addOnsExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {addOnsExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-fuchsia-950/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {activeAddOns.map((addon) => {
                      const active = selectedAddOns.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddOn(addon.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-purple-300 dark:border-purple-700 bg-purple-50/80 dark:bg-purple-950/40 text-slate-800 dark:text-fuchsia-100 font-semibold'
                              : 'border-slate-200/80 dark:border-fuchsia-950/60 bg-white/75 dark:bg-[#150B2E]/70 text-slate-600 dark:text-fuchsia-200/70 hover:border-slate-300'
                          }`}
                        >
                          <span className="truncate">{addon.label}</span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                              active
                                ? 'border-purple-500 bg-purple-600 text-white'
                                : 'border-slate-300 dark:border-fuchsia-900 bg-transparent'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Column: Vibrant Sticky Summary Card (Zero Public Prices) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] shadow-xl tidyups-glow-card">
              <div
                className={`p-5 text-white ${
                  selectedTier?.accent === 'blue'
                    ? 'bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9]'
                    : selectedTier?.accent === 'emerald'
                      ? 'bg-gradient-to-r from-[#047857] via-[#059669] to-[#10B981]'
                      : 'bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899]'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-widest text-white/80">
                  {selectedTier ? selectedTier.tierKicker : 'Live Booking Summary'}
                </p>
                <h2 className="font-display text-xl font-bold mt-1 leading-snug">
                  {selectedTier ? selectedTier.title : service || 'Choose a Cleaning Package'}
                </h2>
                {selectedTier && (
                  <p className="text-xs font-bold text-white/95 mt-1 tabular-nums">
                    {selectedTier.rateSummary}
                  </p>
                )}
                <p className="text-xs text-white/85 mt-1">
                  {currentFreqLabel}
                  {formSettings.propertyDetailsVisible ? ` · ${propertyType}` : ''}
                </p>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-3 border-b border-fuchsia-100 dark:border-fuchsia-900/60 pb-4 text-sm">
                  {formSettings.propertyDetailsVisible && (
                    <>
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
                    </>
                  )}
                  {formSettings.areaVisible && (
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#EC4899]" /> Community
                      </span>
                      <span className="font-bold text-[#9333EA] dark:text-[#F472B6]">{area}, AB</span>
                    </div>
                  )}
                  {streetAddress && formSettings.streetAddressVisible && (
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                      <span>Address</span>
                      <span className="font-medium text-[#1E0A3C] dark:text-white text-right truncate max-w-[180px]">
                        {streetAddress}
                        {postalCode ? ` · ${postalCode}` : ''}
                      </span>
                    </div>
                  )}
                  {formSettings.preferredDateVisible && (
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#9333EA]" /> Date
                      </span>
                      <span className="font-mono text-xs font-bold text-[#1E0A3C] dark:text-white text-right">
                        {preferredDate ? formatReadableDate(preferredDate) : 'ASAP'}
                      </span>
                    </div>
                  )}
                  {formSettings.arrivalWindowVisible && (
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-fuchsia-200/80">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#06B6D4]" /> Window
                      </span>
                      <span className="text-xs font-semibold text-[#1E0A3C] dark:text-white">
                        {arrivalWindow}
                      </span>
                    </div>
                  )}

                  {formSettings.addOnsVisible && selectedAddOns.length > 0 && (
                    <div className="pt-2.5 border-t border-fuchsia-100 dark:border-fuchsia-900/50">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-fuchsia-300/75 block mb-2">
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

      {/* Owner-Only Quick Customize Questions & Answers Slide-Over */}
      {ownerCanCustomize && drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Customize Booking Questions & Answers"
        >
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-white dark:bg-[#140D26] p-6 sm:p-8 shadow-2xl border-l border-fuchsia-200 dark:border-fuchsia-800 space-y-4">
            <div className="flex items-center justify-between border-b border-fuchsia-100 dark:border-fuchsia-900/60 pb-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#9333EA] dark:text-[#F472B6]">
                Owner Live Editor · {authUser?.email}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-white hover:border-[#EC4899] cursor-pointer"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>

            <BookingFormTogglesPanel
              compact
              settings={draftSettings}
              dirty={settingsDirty}
              saving={settingsSaving}
              statusMessage={settingsStatus}
              errorMessage={settingsError}
              onChange={(next) => {
                setSettingsDirty(true);
                setSettingsStatus(null);
                setSettingsError(null);
                setDraftSettings(next);
              }}
              onSave={() => void handleSaveDrawerSettings()}
              onReset={() => {
                setSettingsDirty(true);
                setSettingsStatus(null);
                setSettingsError(null);
                setDraftSettings({ ...DEFAULT_BOOKING_FORM_SETTINGS });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
