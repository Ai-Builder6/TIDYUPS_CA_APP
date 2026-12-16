export interface QuickServiceBoxOption {
  id: 'basic' | 'move-out' | 'deep';
  label: 'Basic Clean' | 'Move Out Clean' | 'Deep Clean';
  serviceName: 'Home Cleaning Services' | 'Move Out Cleaning' | 'Deep Cleaning Services';
  tagline: string;
}

export const QUICK_SERVICE_BOXES: readonly QuickServiceBoxOption[] = [
  {
    id: 'basic',
    label: 'Basic Clean',
    serviceName: 'Home Cleaning Services',
    tagline: 'Standard residential upkeep & refresh',
  },
  {
    id: 'move-out',
    label: 'Move Out Clean',
    serviceName: 'Move Out Cleaning',
    tagline: 'Vacant turnover, inside appliances & cabinets',
  },
  {
    id: 'deep',
    label: 'Deep Clean',
    serviceName: 'Deep Cleaning Services',
    tagline: 'Heavy detail scrub, baseboards & degreasing',
  },
] as const;

export function findQuickBoxByServiceName(
  serviceName: string | null | undefined
): QuickServiceBoxOption | null {
  if (!serviceName) return null;
  const trimmed = serviceName.trim().toLowerCase();
  return (
    QUICK_SERVICE_BOXES.find(
      (box) =>
        box.serviceName.toLowerCase() === trimmed ||
        box.label.toLowerCase() === trimmed ||
        box.id === trimmed
    ) ?? null
  );
}

export function resolveInitialBookingService(
  queryService: string | null | undefined,
  validServiceNames: readonly string[]
): string {
  if (!queryService) return '';
  const trimmed = queryService.trim();
  if (!trimmed) return '';
  const exact = validServiceNames.find(
    (name) => name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exact) return exact;
  const box = findQuickBoxByServiceName(trimmed);
  if (box && validServiceNames.includes(box.serviceName)) {
    return box.serviceName;
  }
  return '';
}

export function validateServiceSelection(serviceName: string | null | undefined): {
  valid: boolean;
  error: string | null;
} {
  if (!serviceName || !serviceName.trim()) {
    return {
      valid: false,
      error: 'Please pick what kind of clean you need above before submitting.',
    };
  }
  return { valid: true, error: null };
}
