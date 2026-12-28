import type { Amaro } from '../types/index';

/**
 * The source spreadsheets record a place loosely: sometimes a region, sometimes a
 * province or a town, spelled several ways. This resolves each bottle to one
 * canonical region so they can be counted and mapped.
 */

const key = (s?: string | null) => (s || '').trim().toLowerCase();

const ITALY: Record<string, string[]> = {
  Piedmont: ['piedmont', 'piemonte', 'alessandria', 'asti', 'alba', 'andorno', 'canelli', 'castelnuovo don bosco', 'cocconato', 'cuneo', "piobesi d'alba", "serralung d'alba", 'turin', 'novi ligure', 'canale', 'rivoli'],
  'Aosta Valley': ['aosta valley', "valle d'aosta", 'hone'],
  Lombardy: ['lombardy', 'lombardia', 'angera', 'lecco', 'milan', 'saronno', 'valtellina'],
  'Trentino-Alto Adige': ['trentino-alto adige', 'trentino', 'aldeno', 'trento'],
  Veneto: ['veneto', 'vicenza', 'bassano del grappa', 'conselve', 'padova', 'schiavon', 'torreglia', 'costabissara'],
  'Friuli-Venezia Giulia': ['friuli-venezia giulia', 'friuli', 'fruili', 'udine', 'cividale del friuli', 'percoto', 'povoletto'],
  Liguria: ['liguria'],
  'Emilia-Romagna': ['emilia-romagna', 'emiglia-romana', 'bologna', 'modena'],
  Tuscany: ['tuscany', 'toscana', 'firenze', 'florence', 'fivizzano', 'livorno'],
  Umbria: ['umbria', 'bastia umbra', 'pontenuovo de torgiano', 'orvieto'],
  Marche: ['marche', 'marcha', 'le marche', 'valfornace', 'acqualagna', 'acoli piceno'],
  Lazio: ['lazio', 'collepardo', 'rome', 'sora'],
  Abruzzo: ['abruzzo', 'villa santa maria'],
  Molise: ['molise', 'palata'],
  Campania: ['campania', 'napoli', 'massa lubrense', 'mondragone', 'ischia', 'benevento'],
  Puglia: ['puglia', 'taranto', 'manfredonia'],
  Basilicata: ['basilicata', 'pisticci'],
  Calabria: ['calabria', 'limbadi'],
  Sicily: ['sicily', 'sicilia', 'caltanissetta', 'caltanisseetta', 'marsala', 'santa venerina', 'mt etna'],
  Sardinia: ['sardinia', 'sardegna'],
};

const US_STATES: Record<string, string> = {
  ca: 'California', il: 'Illinois', co: 'Colorado', pa: 'Pennsylvania', ny: 'New York', or: 'Oregon',
  wa: 'Washington', md: 'Maryland', sc: 'South Carolina', mn: 'Minnesota', la: 'Louisiana',
  'washington dc': 'District of Columbia',
};

const invert = (table: Record<string, string[]>) => {
  const out: Record<string, string> = {};
  Object.entries(table).forEach(([region, names]) => names.forEach((n) => (out[n] = region)));
  return out;
};

const LOOKUP: Record<string, Record<string, string>> = {
  Italy: invert(ITALY),
  Usa: US_STATES,
  USA: US_STATES,
};

const title = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

/** The canonical region for a bottle, or undefined when the source gives no usable place. */
export const resolveRegion = (a: Amaro): string | undefined => {
  const loc = a.locations?.[0]?.location;
  if (!loc) return undefined;
  const table = LOOKUP[loc.country];
  if (!table) return loc.region ? title(loc.region) : undefined;
  // A recorded region wins over the town; fall back to the town when there is no region.
  return table[key(loc.region)] || table[key(loc.city)] || undefined;
};

/** Italian region names as the boundary file spells them. */
export const ITALY_GEO_NAMES: Record<string, string> = {
  Piemonte: 'Piedmont',
  "Valle d'Aosta/Vallée d'Aoste": 'Aosta Valley',
  Lombardia: 'Lombardy',
  'Trentino-Alto Adige/Südtirol': 'Trentino-Alto Adige',
  Toscana: 'Tuscany',
  Sicilia: 'Sicily',
  Sardegna: 'Sardinia',
};
