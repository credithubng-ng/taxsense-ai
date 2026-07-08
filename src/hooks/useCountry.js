import { useState } from 'react';

export const COUNTRIES = {
  NG: { code: 'NG', name: 'Nigeria', flag: '🇳🇬', law: 'Nigeria Tax Act 2025' },
  UK: { code: 'UK', name: 'United Kingdom', flag: '🇬🇧', law: 'UK Finance Act 2025/26' },
};

function detectCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Europe/London') return 'UK';
  } catch {}
  return 'NG';
}

export function useCountry() {
  const [country, setCountryState] = useState(() => {
    try {
      const stored = localStorage.getItem('taxsense_country');
      if (stored && COUNTRIES[stored]) return stored;
    } catch {}
    return detectCountry();
  });

  const setCountry = (code) => {
    setCountryState(code);
    try { localStorage.setItem('taxsense_country', code); } catch {}
  };

  return [country, setCountry];
}