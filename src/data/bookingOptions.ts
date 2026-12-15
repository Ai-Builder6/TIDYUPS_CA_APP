export const PROPERTY_TYPES = [
  'Detached Home',
  'Townhouse / Duplex',
  'Condo / Apartment',
  'Office / Clinic / Showroom',
] as const;

export const SQFT_BANDS = [
  { id: 'under-1000', label: 'Under 1,000 sq ft' },
  { id: '1000-1600', label: '1,000 – 1,600 sq ft' },
  { id: '1600-2400', label: '1,600 – 2,400 sq ft' },
  { id: '2400-3500', label: '2,400 – 3,500 sq ft' },
  { id: '3500-plus', label: '3,500+ sq ft' },
] as const;

export const FREQUENCIES = [
  { id: 'one-time', label: 'One-Time', sub: 'Single visit' },
  { id: 'weekly', label: 'Weekly', sub: 'Same pro team' },
  { id: 'bi-weekly', label: 'Bi-Weekly', sub: 'Most popular' },
  { id: 'monthly', label: 'Monthly', sub: 'Seasonal upkeep' },
] as const;

export const ARRIVAL_WINDOWS = [
  '8:00 AM – 10:00 AM',
  '10:00 AM – 12:00 PM',
  '12:00 PM – 2:00 PM',
  '2:00 PM – 4:00 PM',
  '4:00 PM – 6:00 PM',
  'After-Hours Commercial',
] as const;

export const ENTRY_METHODS = [
  'Someone will be home',
  'Door keypad / smart lock',
  'Lockbox or concierge key',
  'Call / text 15 mins prior',
] as const;

export function answerOptionKey(
  group: 'freq' | 'property' | 'window' | 'entry' | 'addon',
  value: string
): string {
  return `${group}:${value}`;
}
