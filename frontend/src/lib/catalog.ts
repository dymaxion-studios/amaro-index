import { useEffect, useState } from 'react';
import { amarosAPI } from '../services/api';
import type { Amaro, FlavorProfile } from '../types/index';
import { resolveRegion } from './regions';

export type FlavorKey =
  | 'bitterness' | 'sweetness' | 'citrus' | 'darkFruit' | 'warmSpices'
  | 'mint' | 'menthol' | 'herbalGrassy' | 'woodResin' | 'floral'
  | 'vegetal' | 'nutty' | 'vanilla' | 'cocoa' | 'smokyRoasty';

// Ordered around the wheel so neighbours taste related.
export const FLAVORS: { key: FlavorKey; label: string; short: string; color: string }[] = [
  { key: 'bitterness', label: 'Bitterness', short: 'Bitter', color: '#1f3d34' },
  { key: 'herbalGrassy', label: 'Herbal', short: 'Herbal', color: '#4d8b5f' },
  { key: 'vegetal', label: 'Vegetal', short: 'Vegetal', color: '#7d9a3c' },
  { key: 'mint', label: 'Mint', short: 'Mint', color: '#3aa58c' },
  { key: 'menthol', label: 'Menthol', short: 'Menthol', color: '#3f8fb5' },
  { key: 'floral', label: 'Floral', short: 'Floral', color: '#c0569a' },
  { key: 'citrus', label: 'Citrus', short: 'Citrus', color: '#f0a202' },
  { key: 'sweetness', label: 'Sweetness', short: 'Sweet', color: '#e8743b' },
  { key: 'darkFruit', label: 'Dark fruit', short: 'Fruit', color: '#8e2f5c' },
  { key: 'vanilla', label: 'Vanilla', short: 'Vanilla', color: '#d9b25f' },
  { key: 'nutty', label: 'Nutty', short: 'Nutty', color: '#b07a45' },
  { key: 'cocoa', label: 'Cocoa', short: 'Cocoa', color: '#6b4226' },
  { key: 'smokyRoasty', label: 'Smoke', short: 'Smoke', color: '#57534e' },
  { key: 'woodResin', label: 'Wood', short: 'Wood', color: '#8b6f47' },
  { key: 'warmSpices', label: 'Warm spice', short: 'Spice', color: '#c8401f' },
];

export const FLAVOR_BY_KEY = Object.fromEntries(FLAVORS.map((f) => [f.key, f])) as Record<
  FlavorKey,
  (typeof FLAVORS)[number]
>;

const STYLE_COLORS: Record<string, string> = {
  Aromatic: '#b4691f',
  Aperitivo: '#e2452b',
  Fernet: '#1f3d34',
  Alpine: '#4d8b5f',
  Chinato: '#8e2f5c',
  Genepy: '#a9a22c',
  Sweet: '#e39a3b',
  Tartufo: '#3b3230',
  Cola: '#7b4a2a',
  Felsina: '#5b21b6',
  Carciofo: '#6b7a3a',
  Citrus: '#f0a202',
  Cardamom: '#8a6fb0',
  Krauterlikor: '#3f8fb5',
  Rubarbaro: '#a8324a',
};

export const styleColor = (name?: string | null) => (name && STYLE_COLORS[name]) || '#9a9488';

export const flavorValue = (p: FlavorProfile | undefined | null, key: FlavorKey): number | null => {
  const v = p?.[key];
  return typeof v === 'number' ? Math.max(0, Math.min(10, v)) : null;
};

export const flavorVector = (a: Amaro): number[] => FLAVORS.map((f) => flavorValue(a.flavorProfile, f.key) ?? 0);

/** True when there is enough flavor data to draw and compare. */
export const hasProfile = (a: Amaro): boolean =>
  FLAVORS.filter((f) => (flavorValue(a.flavorProfile, f.key) ?? 0) > 0).length >= 3;

// The source spreadsheets spell a few countries more than one way.
const COUNTRY_FIXES: Record<string, string> = { Usa: 'USA', Uk: 'United Kingdom', 'The Netherlands': 'Netherlands' };

export const countryOf = (a: Amaro): string | undefined => {
  const c = a.locations?.[0]?.location.country;
  return c ? COUNTRY_FIXES[c] || c : undefined;
};
export const regionOf = (a: Amaro): string | undefined => resolveRegion(a);

const isUrl = (s: string) => /^https?:\/\//i.test(s.trim());

/** Some names in the source spreadsheets are raw URLs: show the host instead. */
export const cleanName = (s?: string | null): string => {
  if (!s) return '';
  if (!isUrl(s)) return s;
  try {
    return new URL(s.trim().replace(/^Http/, 'http')).hostname.replace(/^www\./, '');
  } catch {
    return s;
  }
};

export const urlOf = (...candidates: (string | undefined | null)[]): string | undefined => {
  const hit = candidates.find((c) => c && isUrl(c));
  return hit ? hit.trim().replace(/^Http/, 'http') : undefined;
};

export const makerOf = (a: Amaro): string => cleanName(a.manufacturers?.[0]?.manufacturer.name);

/** The strongest flavors, loudest first. */
export const topFlavors = (a: Amaro, n = 3) =>
  FLAVORS.map((f) => ({ ...f, value: flavorValue(a.flavorProfile, f.key) ?? 0 }))
    .filter((f) => f.value > 0)
    .sort((x, y) => y.value - x.value)
    .slice(0, n);

const list = (words: string[]) =>
  words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;

/** One plain sentence describing a flavor profile. */
export const describe = (a: Amaro): string | null => {
  if (!hasProfile(a)) return null;
  const all = FLAVORS.map((f) => ({ ...f, value: flavorValue(a.flavorProfile, f.key) }));
  const loud = all.filter((f) => (f.value ?? 0) >= 7).sort((x, y) => (y.value ?? 0) - (x.value ?? 0)).slice(0, 4);
  const lead = loud.length ? loud : topFlavors(a, 2).map((f) => ({ ...f, value: f.value as number | null }));
  const quiet = all.filter((f) => f.value !== null && (f.value as number) <= 1).slice(0, 3);
  let s = `Leads with ${list(lead.map((f) => f.label.toLowerCase()))}`;
  if (quiet.length) s += `, with little to no ${list(quiet.map((f) => f.label.toLowerCase()))}`;
  return `${s}.`;
};

/** Nearest bottles by cosine similarity of their flavor profiles. */
export const similarTo = (a: Amaro, all: Amaro[], n = 6): { amaro: Amaro; score: number }[] => {
  if (!hasProfile(a)) return [];
  const va = flavorVector(a);
  const norm = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  const na = norm(va);
  return all
    .filter((b) => b.id !== a.id && hasProfile(b))
    .map((b) => {
      const vb = flavorVector(b);
      const dot = va.reduce((s, x, i) => s + x * vb[i], 0);
      // Blend direction (cosine) with overall intensity so twins rank above lookalikes.
      const dist = Math.sqrt(va.reduce((s, x, i) => s + (x - vb[i]) ** 2, 0)) / Math.sqrt(15 * 100);
      return { amaro: b, score: 0.6 * (dot / (na * norm(vb))) + 0.4 * (1 - dist) };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, n);
};

/** The spreadsheets carry a few HTML entities through into the notes. */
const decode = (s?: string | null) => (s ? s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'") : s);

const tidy = (a: Amaro): Amaro => ({
  ...a,
  tastingNotes: a.tastingNotes?.map((n) => ({
    ...n,
    color: decode(n.color) ?? undefined,
    nose: decode(n.nose) ?? undefined,
    taste: decode(n.taste) ?? undefined,
    aftertaste: decode(n.aftertaste) ?? undefined,
    opinion: decode(n.opinion) ?? undefined,
  })),
});

let cache: Promise<Amaro[]> | null = null;

export const loadCatalog = (): Promise<Amaro[]> => {
  if (!cache) {
    cache = amarosAPI
      .getAll({ limit: 1000 })
      .then((r) => r.data.map(tidy))
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
};

/** The whole catalog, fetched once and shared by every page. */
export const useCatalog = () => {
  const [amaros, setAmaros] = useState<Amaro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    loadCatalog()
      .then((d) => alive && setAmaros(d))
      .catch(() => alive && setError(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return { amaros, loading, error };
};
