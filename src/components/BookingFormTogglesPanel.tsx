import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Loader2,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { BOOKING_ADD_ONS } from '../data/siteData';
import {
  ARRIVAL_WINDOWS,
  ENTRY_METHODS,
  FREQUENCIES,
  PROPERTY_TYPES,
  answerOptionKey,
} from '../data/bookingOptions';
import { type BookingFormSettings } from '../lib/firebase';

interface BookingFormTogglesPanelProps {
  settings: BookingFormSettings;
  dirty: boolean;
  saving: boolean;
  statusMessage: string | null;
  errorMessage: string | null;
  onChange: (next: BookingFormSettings) => void;
  onSave: () => void;
  onReset: () => void;
  onPreviewBooking?: () => void;
  compact?: boolean;
}

export function BookingFormTogglesPanel({
  settings,
  dirty,
  saving,
  statusMessage,
  errorMessage,
  onChange,
  onSave,
  onReset,
  onPreviewBooking,
  compact = false,
}: BookingFormTogglesPanelProps) {
  const [expandedAnswerGroup, setExpandedAnswerGroup] = useState<string | null>(null);

  type BooleanSettingKey = {
    [K in keyof BookingFormSettings]-?: BookingFormSettings[K] extends boolean ? K : never;
  }[keyof BookingFormSettings];

  const updateToggle = (
    key: BooleanSettingKey,
    value: boolean,
    pairedRequiredKey?: BooleanSettingKey
  ) => {
    const next: BookingFormSettings = { ...settings, [key]: value };
    if (pairedRequiredKey && value === false) {
      next[pairedRequiredKey] = false;
    }
    onChange(next);
  };

  const toggleAnswerOption = (optionKey: string) => {
    const current = settings.hiddenAnswerOptions ?? [];
    const exists = current.includes(optionKey);
    const nextHidden = exists
      ? current.filter((item) => item !== optionKey)
      : [...current, optionKey].slice(0, 40);
    onChange({ ...settings, hiddenAnswerOptions: nextHidden });
  };

  const resetDefaults = () => {
    onReset();
  };

  const answerGroups: Array<{
    id: string;
    title: string;
    desc: string;
    items: Array<{ key: string; label: string }>;
  }> = [
    {
      id: 'freq',
      title: 'How Often? (Frequency Choices)',
      desc: 'Show or hide specific frequency options (keep at least 1 active).',
      items: FREQUENCIES.map((f) => ({
        key: answerOptionKey('freq', f.id),
        label: f.label,
      })),
    },
    {
      id: 'property',
      title: 'Property Type Answers',
      desc: 'Show or hide Detached Home, Townhouse, Condo, or Office.',
      items: PROPERTY_TYPES.map((p) => ({
        key: answerOptionKey('property', p),
        label: p,
      })),
    },
    {
      id: 'window',
      title: 'Arrival Window Answers',
      desc: 'Show or hide morning, afternoon, or after-hours commercial arrival windows.',
      items: ARRIVAL_WINDOWS.map((w) => ({
        key: answerOptionKey('window', w),
        label: w,
      })),
    },
    {
      id: 'entry',
      title: 'Entry Instruction Answers',
      desc: 'Show or hide smart lock, lockbox, or home entry options.',
      items: ENTRY_METHODS.map((m) => ({
        key: answerOptionKey('entry', m),
        label: m,
      })),
    },
    {
      id: 'addons',
      title: 'Extra Care Add-On Answers',
      desc: 'Show or hide individual add-ons like Inside Oven, Inside Fridge, Windows, etc.',
      items: BOOKING_ADD_ONS.map((a) => ({
        key: answerOptionKey('addon', a.id),
        label: a.label,
      })),
    },
  ];

  const hiddenSet = new Set(settings.hiddenAnswerOptions ?? []);

  return (
    <div className={compact ? 'space-y-5' : 'space-y-6'}>
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-fuchsia-100 dark:border-fuchsia-900/60 ${
          compact ? 'pb-4' : 'pb-5'
        }`}
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C026D3] dark:text-[#F472B6]">
            <SlidersHorizontal className="h-4 w-4" />
            Live Booking Page Controls
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A0B2E] dark:text-white">
            Toggle Booking Questions &amp; Answers
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-fuchsia-100/80 max-w-2xl">
            Turn questions on or off, set which answers are required vs. optional, and toggle individual answer choices on{' '}
            <strong className="text-[#7C3AED] dark:text-[#F472B6]">/booking</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onPreviewBooking && (
            <button
              type="button"
              onClick={onPreviewBooking}
              className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 px-3.5 py-2 text-xs font-bold text-[#7C3AED] dark:text-[#F472B6] hover:border-[#EC4899] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Preview /booking
            </button>
          )}
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-purple-100 hover:border-purple-400 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="tidyups-btn-primary inline-flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? 'Saving...' : dirty ? 'Save Changes' : 'Save Settings'}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {errorMessage}
        </div>
      )}

      {/* Section 1: Customer Contact Questions */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
          Customer Contact Questions
        </h3>
        <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
          {(
            [
              {
                label: 'First Name',
                desc: 'Customer first name field on the booking form.',
                visibleKey: 'firstNameVisible',
                requiredKey: 'firstNameRequired',
              },
              {
                label: 'Last Name',
                desc: 'Customer last name field on the booking form.',
                visibleKey: 'lastNameVisible',
                requiredKey: 'lastNameRequired',
              },
              {
                label: 'Phone Number',
                desc: 'Best way for Edmonton & Leduc dispatch to confirm arrival.',
                visibleKey: 'phoneVisible',
                requiredKey: 'phoneRequired',
              },
              {
                label: 'Email Address',
                desc: 'Optional by default so customers without an email address can book without friction.',
                visibleKey: 'emailVisible',
                requiredKey: 'emailRequired',
              },
            ] as const
          ).map((item) => {
            const isVisible = settings[item.visibleKey];
            const isRequired = isVisible && settings[item.requiredKey];
            return (
              <div
                key={item.visibleKey}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                    {item.label}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">{item.desc}</p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isVisible}
                    onClick={() => updateToggle(item.visibleKey, !isVisible, item.requiredKey)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      isVisible
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${isVisible ? 'bg-white' : 'bg-slate-400'}`}
                    />
                    {isVisible ? 'Shown' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    disabled={!isVisible}
                    aria-checked={isRequired}
                    onClick={() => updateToggle(item.requiredKey, !settings[item.requiredKey])}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      !isVisible
                        ? 'opacity-40 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-500'
                        : isRequired
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white cursor-pointer'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${isRequired ? 'bg-white' : 'bg-slate-400'}`}
                    />
                    {isRequired ? 'Required' : 'Optional'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
          Note: To prevent blank spam submissions, customers must still provide at least one contact detail (Name, Phone, or Email).
        </p>
      </div>

      {/* Section 2: Schedule, Address & Access Questions */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold text-[#EC4899] dark:text-[#F472B6]">
          Schedule, Address &amp; Access Questions
        </h3>
        <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
          {(
            [
              {
                label: 'Preferred Date Calendar',
                desc: 'Interactive monthly calendar. Automatically selects ASAP if no date is picked.',
                visibleKey: 'preferredDateVisible',
                requiredKey: 'preferredDateRequired',
              },
              {
                label: 'Arrival Window',
                desc: 'Morning, Afternoon, or After-Hours selector.',
                visibleKey: 'arrivalWindowVisible',
                requiredKey: 'arrivalWindowRequired',
              },
              {
                label: 'Entry Instructions',
                desc: 'How the cleaning crew enters (Home, Smart Lock, Lockbox, Call prior).',
                visibleKey: 'entryMethodVisible',
                requiredKey: 'entryMethodRequired',
              },
              {
                label: 'Street Address (Alberta Autocomplete)',
                desc: 'Google Places address input with automatic postal code and area fill.',
                visibleKey: 'streetAddressVisible',
                requiredKey: 'streetAddressRequired',
              },
              {
                label: 'Postal Code',
                desc: 'Alberta postal code (e.g. T5J 0N3).',
                visibleKey: 'postalCodeVisible',
                requiredKey: 'postalCodeRequired',
              },
              {
                label: 'Special Notes / Requests',
                desc: 'Free-text box for pets, parking instructions, or priority rooms.',
                visibleKey: 'notesVisible',
                requiredKey: 'notesRequired',
              },
            ] as const
          ).map((item) => {
            const isVisible = settings[item.visibleKey];
            const isRequired = isVisible && settings[item.requiredKey];
            return (
              <div
                key={item.visibleKey}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                    {item.label}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">{item.desc}</p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isVisible}
                    onClick={() => updateToggle(item.visibleKey, !isVisible, item.requiredKey)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      isVisible
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${isVisible ? 'bg-white' : 'bg-slate-400'}`}
                    />
                    {isVisible ? 'Shown' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    disabled={!isVisible}
                    aria-checked={isRequired}
                    onClick={() => updateToggle(item.requiredKey, !settings[item.requiredKey])}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      !isVisible
                        ? 'opacity-40 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-500'
                        : isRequired
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white cursor-pointer'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${isRequired ? 'bg-white' : 'bg-slate-400'}`}
                    />
                    {isRequired ? 'Required' : 'Optional'}
                  </button>
                </div>
              </div>
            );
          })}

          {/* City / Community row */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                City / Community
              </div>
              <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
                Edmonton, St. Albert, Sherwood Park, Leduc, Beaumont, etc.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.areaVisible}
              onClick={() => updateToggle('areaVisible', !settings.areaVisible)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                settings.areaVisible
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  settings.areaVisible ? 'bg-white' : 'bg-slate-400'
                }`}
              />
              {settings.areaVisible ? 'Shown' : 'Hidden'}
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: Whole Form Sections */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold text-[#06B6D4] dark:text-[#22D3EE]">
          Booking Sections On / Off
        </h3>
        <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
          {(
            [
              {
                label: 'Voice & Smart Auto-Fill Bar',
                desc: 'Microphone dictation & text assistant banner at top of /booking.',
                visibleKey: 'voiceAssistantVisible',
              },
              {
                label: 'Cleaning Frequency ("How Often?")',
                desc: 'One-Time, Weekly, Bi-Weekly, Monthly frequency selector buttons.',
                visibleKey: 'frequencyVisible',
              },
              {
                label: 'Home & Property Details Step',
                desc: 'Property type, bedrooms, bathrooms, and approximate square footage.',
                visibleKey: 'propertyDetailsVisible',
              },
              {
                label: 'Extra Care Add-Ons (Optional Bottom Box)',
                desc: 'Compact optional extras section underneath Contact Info.',
                visibleKey: 'addOnsVisible',
              },
            ] as const
          ).map((item) => {
            const isVisible = settings[item.visibleKey];
            return (
              <div
                key={item.visibleKey}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                    {item.label}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isVisible}
                  onClick={() => updateToggle(item.visibleKey, !isVisible)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                    isVisible
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${isVisible ? 'bg-white' : 'bg-slate-400'}`}
                  />
                  {isVisible ? 'Shown on /booking' : 'Hidden'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 4: Individual Answer Choices */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold text-[#9333EA] dark:text-[#F472B6]">
          Toggle Individual Answer Choices
        </h3>
        <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
          {answerGroups.map((group) => {
            const isOpen = expandedAnswerGroup === group.id;
            const enabledCount = group.items.filter((i) => !hiddenSet.has(i.key)).length;
            return (
              <div key={group.id}>
                <button
                  type="button"
                  onClick={() => setExpandedAnswerGroup(isOpen ? null : group.id)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-fuchsia-50/50 dark:hover:bg-fuchsia-950/30"
                >
                  <div>
                    <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                      {group.title}{' '}
                      <span className="ml-1.5 text-xs font-mono text-[#9333EA] dark:text-[#F472B6]">
                        ({enabledCount}/{group.items.length} active)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">{group.desc}</p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.items.map((opt) => {
                      const isShown = !hiddenSet.has(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => toggleAnswerOption(opt.key)}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            isShown
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-500 line-through'
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          <span className="shrink-0 text-[10px] font-bold uppercase">
                            {isShown ? 'Shown' : 'Hidden'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
