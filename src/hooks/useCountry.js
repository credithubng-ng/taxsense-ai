import { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';

export const AUTO_JURISDICTION = 'AUTO';

// Bootstrap records keep existing deployments working until the same jurisdictions
// have been created in Base44. All additional jurisdictions come from the database.
export const COUNTRIES = {
  NG: {
    code: 'NG',
    name: 'Nigeria',
    flag: '🇳🇬',
    currency_code: 'NGN',
    law: 'Nigeria Tax Act 2025',
    locale_regions: ['NG'],
    time_zones: ['Africa/Lagos'],
    status: 'active',
  },
  UK: {
    code: 'UK',
    name: 'United Kingdom',
    flag: '🇬🇧',
    currency_code: 'GBP',
    law: 'UK Finance Act 2025/26',
    locale_regions: ['GB'],
    time_zones: ['Europe/London', 'Europe/Belfast', 'Europe/Guernsey', 'Europe/Isle_of_Man', 'Europe/Jersey'],
    status: 'active',
  },
};

const bootstrapJurisdictions = Object.values(COUNTRIES);

/**
 * @typedef {Object} Jurisdiction
 * @property {string} code
 * @property {string} name
 * @property {string} flag
 * @property {string} currency_code
 * @property {string} law
 * @property {string[]} locale_regions
 * @property {string[]} time_zones
 */

const normalise = record => ({
  ...record,
  code: String(record.code || '').toUpperCase(),
  law: record.law_label || record.law || '',
  locale_regions: record.locale_regions || record.localeRegions || [],
  time_zones: record.time_zones || record.timeZones || [],
});

function localeRegion(locale) {
  if (!locale) return '';
  try {
    return new Intl.Locale(locale).region || '';
  } catch {
    return locale.match(/[-_]([A-Z]{2})(?:[-_]|$)/i)?.[1]?.toUpperCase() || '';
  }
}

function detectJurisdiction(jurisdictions) {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const match = jurisdictions.find(item => item.time_zones.includes(timeZone));
    if (match) return match.code;
  } catch {}

  try {
    const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
    const regions = locales.map(localeRegion);
    const match = jurisdictions.find(item =>
      item.locale_regions.some(region => regions.includes(String(region).toUpperCase()))
    );
    if (match) return match.code;
  } catch {}

  const configuredDefault = import.meta.env.VITE_DEFAULT_TAX_JURISDICTION;
  return jurisdictions.some(item => item.code === configuredDefault)
    ? configuredDefault
    : jurisdictions[0]?.code || '';
}

/** @returns {[string, (code: string) => void, Jurisdiction[], string, Jurisdiction|null]} */
export function useCountry() {
  const [jurisdictions, setJurisdictions] = useState(bootstrapJurisdictions);
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem('taxsense_jurisdiction_mode') || AUTO_JURISDICTION; }
    catch { return AUTO_JURISDICTION; }
  });
  const [country, setCountryState] = useState(() => {
    try {
      const stored = localStorage.getItem('taxsense_country');
      if (stored) return stored;
    } catch {}
    return detectJurisdiction(bootstrapJurisdictions);
  });

  useEffect(() => {
    let active = true;
    base44.entities.Jurisdiction.filter({ status: 'active' }, 'name')
      .then(records => {
        if (!active || !records?.length) return;
        const available = records.map(normalise);
        setJurisdictions(available);
        setCountryState(current => {
          if (mode !== AUTO_JURISDICTION && available.some(item => item.code === current)) return current;
          return detectJurisdiction(available);
        });
      })
      .catch(() => {
        // Bootstrap jurisdictions remain available during schema rollout or offline use.
      });
    return () => { active = false; };
  }, [mode]);

  const setCountry = code => {
    if (code === AUTO_JURISDICTION) {
      const detected = detectJurisdiction(jurisdictions);
      setMode(AUTO_JURISDICTION);
      setCountryState(detected);
      try {
        localStorage.setItem('taxsense_jurisdiction_mode', AUTO_JURISDICTION);
        localStorage.removeItem('taxsense_country');
      } catch {}
      return;
    }
    if (!jurisdictions.some(item => item.code === code)) return;
    setMode('MANUAL');
    setCountryState(code);
    try {
      localStorage.setItem('taxsense_jurisdiction_mode', 'MANUAL');
      localStorage.setItem('taxsense_country', code);
    } catch {}
  };

  const countryInfo = useMemo(
    () => jurisdictions.find(item => item.code === country) || jurisdictions[0] || null,
    [country, jurisdictions]
  );

  return [countryInfo?.code || '', setCountry, jurisdictions, mode, countryInfo];
}
