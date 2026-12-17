import React, { useCallback, useEffect, useRef, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Loader2, X, CheckCircle2 } from 'lucide-react';
import { useMapsApiKey } from '../hooks/useMapsApiKey';

export interface ParsedAddressSelection {
  streetAddress: string;
  city?: string;
  postalCode?: string;
  formattedAddress?: string;
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onAddressSelect: (selection: ParsedAddressSelection) => void;
  placeholder?: string;
  id?: string;
  required?: boolean;
}

const KNOWN_COMMUNITIES = [
  'Edmonton',
  'St. Albert',
  'Sherwood Park',
  'Spruce Grove',
  'Leduc',
  'Beaumont',
  'Stony Plain',
  'Fort Saskatchewan',
  'Devon',
  'Nisku',
];

function resolveCommunityName(locality: string, formattedAddress: string): string | undefined {
  const haystack = `${locality} ${formattedAddress}`.toLowerCase();
  for (const city of KNOWN_COMMUNITIES) {
    if (haystack.includes(city.toLowerCase())) {
      return city;
    }
  }
  if (haystack.includes('strathcona')) return 'Sherwood Park';
  if (haystack.includes('saint albert')) return 'St. Albert';
  return locality || undefined;
}

function PlacesAutocompleteInner({
  value,
  onChange,
  onAddressSelect,
  placeholder,
  id,
  required,
}: AddressAutocompleteProps) {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [justSelected, setJustSelected] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!placesLib || justSelected) return;
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }
        setIsLoading(true);
        const res = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: trimmed,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['ca'],
          region: 'ca',
          language: 'en',
          locationBias: {
            west: -114.25,
            south: 53.15,
            east: -112.95,
            north: 53.85,
          },
        });
        if (!cancelled) {
          const next = res.suggestions ?? [];
          setSuggestions(next);
          setActiveIndex(-1);
          setIsOpen(next.length > 0);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placesLib, value, justSelected]);

  const handleSelect = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!suggestion.placePrediction) return;
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['formattedAddress', 'addressComponents', 'location'],
        });

        const components = place.addressComponents ?? [];
        const getPart = (type: string) =>
          components.find((c) => c.types.includes(type))?.longText || '';

        const subpremise = getPart('subpremise');
        const streetNumber = getPart('street_number');
        const route = getPart('route');
        const locality =
          getPart('locality') ||
          getPart('sublocality_level_1') ||
          getPart('postal_town') ||
          getPart('administrative_area_level_2');
        const postalCode = getPart('postal_code');

        const baseStreet = [streetNumber, route].filter(Boolean).join(' ');
        const streetLine =
          (subpremise && baseStreet ? `${subpremise}-${baseStreet}` : baseStreet) ||
          suggestion.placePrediction.mainText?.text ||
          place.formattedAddress ||
          value;

        const resolvedCity = resolveCommunityName(locality, place.formattedAddress || '');

        setJustSelected(true);
        onChange(streetLine);
        onAddressSelect({
          streetAddress: streetLine,
          city: resolvedCity,
          postalCode: postalCode || undefined,
          formattedAddress: place.formattedAddress || undefined,
        });
      } catch {
        const fallback =
          suggestion.placePrediction.mainText?.text ||
          suggestion.placePrediction.text?.text ||
          value;
        const resolvedCity = resolveCommunityName(
          '',
          suggestion.placePrediction.secondaryText?.text || ''
        );
        setJustSelected(true);
        onChange(fallback);
        onAddressSelect({ streetAddress: fallback, city: resolvedCity });
      } finally {
        // Reset session token after Place selection per Places API (New) best practice
        sessionTokenRef.current = null;
        setSuggestions([]);
        setIsOpen(false);
        setActiveIndex(-1);
      }
    },
    [onAddressSelect, onChange, value]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      void handleSelect(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#EC4899]" />
        <input
          id={id}
          type="text"
          required={required}
          value={value}
          onChange={(e) => {
            setJustSelected(false);
            onChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder || 'Start typing your Edmonton, Leduc, or Beaumont address...'}
          autoComplete="street-address"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#170C30] pl-10 pr-12 py-3 text-base text-[#1E0A3C] dark:text-white placeholder:text-slate-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#EC4899]/25 transition-all"
        />
        {isLoading ? (
          <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-[#EC4899]" />
        ) : justSelected && value ? (
          <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
        ) : value ? (
          <button
            type="button"
            onClick={() => {
              setJustSelected(false);
              onChange('');
              setSuggestions([]);
              setIsOpen(false);
            }}
            className="absolute right-1 top-1/2 -translate-y-1/2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-400 hover:text-[#EC4899] cursor-pointer"
            aria-label="Clear street address"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#1B0E38] shadow-2xl"
        >
          {suggestions.map((suggestion, idx) => {
            const mainText = suggestion.placePrediction?.mainText?.text;
            const secondaryText = suggestion.placePrediction?.secondaryText?.text;
            const fullText = suggestion.placePrediction?.text?.text;
            const isHighlighted = idx === activeIndex;
            return (
              <li key={idx} role="option" aria-selected={isHighlighted}>
                <button
                  type="button"
                  onClick={() => void handleSelect(suggestion)}
                  className={`flex min-h-[44px] w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-fuchsia-100/90 dark:bg-fuchsia-900/60'
                      : 'hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60'
                  }`}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-[#1E0A3C] dark:text-white truncate">
                      {mainText || fullText}
                    </span>
                    {secondaryText && (
                      <span className="block text-xs text-slate-500 dark:text-fuchsia-200/75 truncate">
                        {secondaryText}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="border-t border-fuchsia-100 dark:border-fuchsia-900/60 bg-fuchsia-50/60 dark:bg-[#130829] px-3.5 py-1.5 text-[11px] text-slate-500 dark:text-fuchsia-300/75 text-right">
            Powered by Google
          </li>
        </ul>
      )}
    </div>
  );
}

export function AddressAutocompleteInput(props: AddressAutocompleteProps) {
  const apiKey = useMapsApiKey();

  if (!apiKey) {
    return (
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#EC4899]" />
        <input
          id={props.id}
          type="text"
          required={props.required}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          placeholder={props.placeholder || 'e.g., 8306 Chappelle Way SW'}
          autoComplete="street-address"
          className="w-full rounded-xl border-2 border-fuchsia-200 dark:border-fuchsia-800/70 bg-white dark:bg-[#170C30] pl-10 pr-3.5 py-3 text-base text-[#1E0A3C] dark:text-white placeholder:text-slate-400 focus:border-[#EC4899] focus:outline-none focus:ring-2 focus:ring-[#EC4899]/25"
        />
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} region="CA" language="en">
      <PlacesAutocompleteInner {...props} />
    </APIProvider>
  );
}
