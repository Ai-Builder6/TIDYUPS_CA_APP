import { useEffect, useState } from 'react';

declare const __GOOGLE_MAPS_API_KEY__: string | undefined;

let cachedRuntimeKey: string | null = null;

function readStaticKey(): string {
  if (typeof __GOOGLE_MAPS_API_KEY__ === 'string' && __GOOGLE_MAPS_API_KEY__.trim()) {
    return __GOOGLE_MAPS_API_KEY__.trim();
  }
  const envKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
  if (typeof envKey === 'string' && envKey.trim()) {
    return envKey.trim();
  }
  return '';
}

export function useMapsApiKey(): string {
  const [apiKey, setApiKey] = useState<string>(() => cachedRuntimeKey ?? readStaticKey());

  useEffect(() => {
    if (apiKey) return;
    let cancelled = false;
    fetch('/api/config/maps')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { apiKey?: string } | null) => {
        if (!cancelled && data?.apiKey) {
          cachedRuntimeKey = data.apiKey;
          setApiKey(data.apiKey);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  return apiKey;
}
