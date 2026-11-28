import { useState } from 'react';
import { APIProvider, AdvancedMarker, Map as GoogleMap, Pin } from '@vis.gl/react-google-maps';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { LOCATIONS, type ServiceLocation } from '../data/locationsData';
import { useMapsApiKey } from '../hooks/useMapsApiKey';

interface ServiceAreaMapProps {
  onNavigate: (path: string) => void;
  focusLocation?: ServiceLocation;
}

export function ServiceAreaMap({ onNavigate, focusLocation }: ServiceAreaMapProps) {
  const apiKey = useMapsApiKey();
  const [selected, setSelected] = useState<ServiceLocation>(focusLocation ?? LOCATIONS[0]);

  if (!apiKey) {
    return (
      <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#140D26] p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1A0B2E] dark:text-white mb-2">
          <MapPin className="h-4 w-4 text-[#6D28D9]" />
          Greater Edmonton Dispatch Radius
        </div>
        <p className="text-sm text-slate-600 dark:text-purple-200/80">
          Headquartered at 8306 Chappelle Way SW, Edmonton, AB — dispatching crews daily across all 10 surrounding communities.
        </p>
      </div>
    );
  }

  const center = focusLocation
    ? { lat: focusLocation.lat, lng: focusLocation.lng }
    : { lat: 53.505, lng: -113.52 };

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-fuchsia-200/80 dark:border-fuchsia-800/60 bg-white dark:bg-[#160C2E] shadow-md tidyups-glow-card">
      <div className="h-[380px] sm:h-[420px] w-full relative">
        <APIProvider apiKey={apiKey} region="CA" language="en">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={center}
            defaultZoom={focusLocation ? 11 : 9.4}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="h-full w-full"
          >
            {LOCATIONS.map((loc) => {
              const isSelected = selected.slug === loc.slug;
              return (
                <AdvancedMarker
                  key={loc.slug}
                  position={{ lat: loc.lat, lng: loc.lng }}
                  title={`${loc.city} — ${loc.region}`}
                  onClick={() => setSelected(loc)}
                >
                  <Pin
                    background={isSelected ? '#EC4899' : '#9333EA'}
                    glyphColor="#FFFFFF"
                    borderColor="#FFFFFF"
                    scale={isSelected ? 1.2 : 0.95}
                  />
                </AdvancedMarker>
              );
            })}
          </GoogleMap>
        </APIProvider>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-fuchsia-100 dark:border-fuchsia-900/60 bg-gradient-to-r from-fuchsia-50/70 via-white to-purple-50/70 dark:from-[#1A0D38] dark:via-[#140A2B] dark:to-[#240B3B] px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold text-[#9333EA] dark:text-[#F472B6]">
            <span>{selected.region}</span>
            <span>·</span>
            <span className="font-mono">{selected.postalPrefixes.slice(0, 3).join(', ')}</span>
          </div>
          <h3 className="font-display text-lg font-bold text-[#1E0A3C] dark:text-white">
            {selected.city}, AB
          </h3>
          <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 line-clamp-1">
            {selected.tagline}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(selected.slug)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl tidyups-btn-primary px-4 py-2 text-sm font-bold cursor-pointer"
        >
          View {selected.city}
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
