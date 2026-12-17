import { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';

interface BookingCalendarPickerProps {
  value: string; // '' means ASAP, or 'YYYY-MM-DD'
  required?: boolean;
  onChange: (nextDate: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(iso: string): string {
  if (!iso || iso.toUpperCase() === 'ASAP') return 'ASAP (Earliest Available)';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-CA', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function BookingCalendarPicker({
  value,
  required = false,
  onChange,
}: BookingCalendarPickerProps) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayIso = useMemo(() => toLocalIsoDate(today), [today]);

  const [viewMonth, setViewMonth] = useState(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split('-').map(Number);
      return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();

  const days = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string; dayNum: number; isPast: boolean } | null> = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const iso = toLocalIsoDate(cellDate);
      cells.push({
        iso,
        dayNum: d,
        isPast: cellDate.getTime() < today.getTime(),
      });
    }
    return cells;
  }, [year, month, today]);

  const canGoPrev =
    year > today.getFullYear() || (year === today.getFullYear() && month > today.getMonth());

  const isAsap = !value;

  return (
    <div className="rounded-2xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-fuchsia-50/40 dark:bg-[#1B0E38] p-3.5 space-y-3">
      {/* Header status + ASAP Quick Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Calendar className="h-4 w-4 shrink-0 text-[#EC4899]" />
          <div className="text-xs">
            <span className="font-bold text-[#1E0A3C] dark:text-white block">
              {isAsap ? 'ASAP (Auto-Selected)' : formatReadableDate(value)}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-fuchsia-200/70">
              {isAsap
                ? required
                  ? 'Tap a calendar day below to choose your date'
                  : 'We will book you ASAP if no calendar date is picked'
                : 'Selected date — tap Clear to switch back to ASAP'}
            </span>
          </div>
        </div>

        {!required && (
          <button
            type="button"
            onClick={() => onChange('')}
            className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
              isAsap
                ? 'bg-gradient-to-r from-[#EC4899] to-[#9333EA] text-white shadow-sm'
                : 'border border-fuchsia-200 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] text-[#9333EA] dark:text-[#F472B6] hover:border-[#EC4899]'
            }`}
          >
            {isAsap ? (
              <>
                <Sparkles className="h-3 w-3" />
                ASAP Active
              </>
            ) : (
              <>
                <X className="h-3 w-3" />
                Switch to ASAP
              </>
            )}
          </button>
        )}
      </div>

      {/* Interactive Month Calendar Grid */}
      <div className="rounded-xl bg-white dark:bg-[#150B2E] border border-fuchsia-100 dark:border-fuchsia-900/60 p-3">
        <div className="flex items-center justify-between mb-2.5">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => setViewMonth(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-fuchsia-100 dark:border-fuchsia-800 text-[#9333EA] dark:text-[#F472B6] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-display text-sm font-bold text-[#1E0A3C] dark:text-white">
            {MONTHS[month]} {year}
          </span>
          <button
            type="button"
            onClick={() => setViewMonth(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-fuchsia-100 dark:border-fuchsia-800 text-[#9333EA] dark:text-[#F472B6] cursor-pointer hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {WEEKDAYS.map((wd) => (
            <span
              key={wd}
              className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-fuchsia-300/60 py-1"
            >
              {wd}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((cell, idx) => {
            if (!cell) {
              return <span key={`empty-${idx}`} className="h-11" aria-hidden="true" />;
            }
            const isSelected = value === cell.iso;
            const isToday = cell.iso === todayIso;
            return (
              <button
                key={cell.iso}
                type="button"
                disabled={cell.isPast}
                onClick={() => onChange(isSelected && !required ? '' : cell.iso)}
                aria-label={`${cell.iso}${isToday ? ' (Today)' : ''}`}
                aria-pressed={isSelected}
                className={`h-11 min-h-[44px] rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${
                  cell.isPast
                    ? 'text-slate-300 dark:text-fuchsia-950 cursor-not-allowed'
                    : isSelected
                      ? 'bg-gradient-to-br from-[#EC4899] to-[#9333EA] text-white font-bold shadow-sm cursor-pointer'
                      : isToday
                        ? 'border border-[#EC4899]/60 bg-pink-50 dark:bg-pink-950/40 text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-100 cursor-pointer'
                        : 'text-[#1E0A3C] dark:text-fuchsia-100 hover:bg-fuchsia-100/80 dark:hover:bg-fuchsia-900/50 cursor-pointer'
                }`}
              >
                {cell.dayNum}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
