import { useCallback, useEffect, useRef, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Loader2 } from 'lucide-react';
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
}

function PlacesAutocompleteInner({
  value,
  onChange,
  onAddressSelect,
  placeholder,
  id,
}: AddressAutocompleteProps) {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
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
    if (trimmed.length < 3) {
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
          includedPrimaryTypes: ['street_address', 'premise', 'subpremise', 'route'],
          locationBias: {
            west: -114.2,
            south: 53.15,
            east: -113.0,
            north: 53.8,
          },
        });
        if (!cancelled) {
          setSuggestions(res.suggestions ?? []);
          setIsOpen((res.suggestions ?? []).length > 0);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 220);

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

        const streetNumber = getPart('street_number');
        const route = getPart('route');
        const locality = getPart('locality') || getPart('sublocality_level_1');
        const postalCode = getPart('postal_code');

        const streetLine =
          [streetNumber, route].filter(Boolean).join(' ') ||
          suggestion.placePrediction.mainText?.text ||
          place.formattedAddress ||
          value;

        setJustSelected(true);
        onChange(streetLine);
        onAddressSelect({
          streetAddress: streetLine,
          city: locality || undefined,
          postalCode: postalCode || undefined,
          formattedAddress: place.formattedAddress || undefined,
        });
      } catch {
        const fallback = suggestion.placePrediction.text?.text || value;
        setJustSelected(true);
        onChange(fallback);
        onAddressSelect({ streetAddress: fallback });
      } finally {
        // Reset session token after Place selection per Places API (New) best practice
        sessionTokenRef.current = null;
        setSuggestions([]);
        setIsOpen(false);
      }
    },
    [onAddressSelect, onChange, value]
  );

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-600 dark:text-purple-400" />
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => {
            setJustSelected(false);
            onChange(e.target.value);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder || 'Start typing your Edmonton street address...'}
          autoComplete="street-address"
          className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] pl-10 pr-9 py-2.5 text-sm text-[#1A0B2E] dark:text-white placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-purple-500" />
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#191030] shadow-xl"
        >
          {suggestions.map((suggestion, idx) => {
            const mainText = suggestion.placePrediction?.mainText?.text;
            const secondaryText = suggestion.placePrediction?.secondaryText?.text;
            const fullText = suggestion.placePrediction?.text?.text;
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => void handleSelect(suggestion)}
                  className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-sm hover:bg-purple-50 dark:hover:bg-purple-900/40 transition-colors cursor-pointer"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-purple-500" />
                  <span className="min-w-0">
                    <span className="block font-medium text-[#1A0B2E] dark:text-white truncate">
                      {mainText || fullText}
                    </span>
                    {secondaryText && (
                      <span className="block text-xs text-slate-500 dark:text-purple-200/70 truncate">
                        {secondaryText}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="border-t border-purple-100 dark:border-purple-900/60 bg-slate-50/80 dark:bg-[#120B24] px-3.5 py-1.5 text-[11px] text-slate-500 dark:text-purple-300/70 text-right">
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
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-600 dark:text-purple-400" />
        <input
          id={props.id}
          type="text"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          placeholder={props.placeholder || 'e.g., 8306 Chappelle Way SW'}
          autoComplete="street-address"
          className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] pl-10 pr-3.5 py-2.5 text-sm text-[#1A0B2E] dark:text-white placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20"
        />
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <PlacesAutocompleteInner {...props} />
    </APIProvider>
  );
}
