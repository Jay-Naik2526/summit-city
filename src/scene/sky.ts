import { useEffect, useState } from 'react';

export type SkyPeriod = 'night' | 'dawn' | 'day' | 'dusk';

export function periodFor(date: Date): SkyPeriod {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17.5) return 'day';
  if (h >= 17.5 && h < 19.5) return 'dusk';
  return 'night';
}

/** Follows local time. `?sky=day` in the URL pins it, for checking each look. */
export function useSkyPeriod(): SkyPeriod {
  const pinned = (() => {
    if (typeof window === 'undefined') return null;
    const q = new URLSearchParams(window.location.search).get('sky');
    return q === 'night' || q === 'dawn' || q === 'day' || q === 'dusk' ? q : null;
  })();
  const [period, setPeriod] = useState<SkyPeriod>(() => pinned ?? periodFor(new Date()));
  useEffect(() => {
    if (pinned) return;
    const t = setInterval(() => setPeriod(periodFor(new Date())), 60_000);
    return () => clearInterval(t);
  }, [pinned]);
  return period;
}

export const SKY_LABEL: Record<SkyPeriod, string> = {
  night: 'Night',
  dawn: 'Dawn',
  day: 'Day',
  dusk: 'Dusk',
};
