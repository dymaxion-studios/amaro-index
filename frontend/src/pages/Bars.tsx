import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import data from '../data/bars.json';
import { Empty, SearchIcon } from '../components/States';
import BarsMap from '../components/BarsMap';
import type { Spot } from '../components/BarsMap';

interface Bar {
  name: string;
  city: string;
  region?: string | null;
  country: string;
  address?: string | null;
  website?: string | null;
  note: string;
  source: string;
  lat?: number;
  lon?: number;
}

const placeOf = (b: Bar) => (b.region && b.region !== b.city ? `${b.city}, ${b.region}` : b.city);

const BARS = data as Bar[];

// Google Maps finds the business listing from its name and address.
const mapsUrl = (b: Bar) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([b.name, b.address || b.city, b.address ? '' : b.country].filter(Boolean).join(', '))}`;

const Bars: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const country = params.get('country') || '';
  const place = params.get('city') || '';
  const [q, setQ] = useState('');

  const pick = (next: { country?: string; city?: string }) => {
    const out: Record<string, string> = {};
    if (next.country) out.country = next.country;
    if (next.city) out.city = next.city;
    setParams(out, { replace: true });
  };

  // One dot per city, at the average position of its bars.
  const spots = useMemo(() => {
    const m = new Map<string, { place: string; country: string; lat: number; lon: number; count: number }>();
    BARS.forEach((b) => {
      if (b.lat == null || b.lon == null) return;
      const key = `${b.country}|${placeOf(b)}`;
      const s = m.get(key) || { place: placeOf(b), country: b.country, lat: 0, lon: 0, count: 0 };
      s.lat += b.lat;
      s.lon += b.lon;
      s.count += 1;
      m.set(key, s);
    });
    return [...m.values()].map((s): Spot => ({ ...s, lat: s.lat / s.count, lon: s.lon / s.count }));
  }, []);

  const countries = useMemo(() => {
    const m = new Map<string, number>();
    BARS.forEach((b) => m.set(b.country, (m.get(b.country) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    const shown = BARS.filter(
      (b) => (!country || b.country === country) && (!place || placeOf(b) === place) && (!t || [b.name, b.city, b.region, b.country].some((s) => s?.toLowerCase().includes(t))),
    );
    const byCountry = new Map<string, Map<string, Bar[]>>();
    shown.forEach((b) => {
      const cities = byCountry.get(b.country) || new Map<string, Bar[]>();
      // The region tells apart places that share a name, such as the two Vancouvers.
      cities.set(placeOf(b), [...(cities.get(placeOf(b)) || []), b]);
      byCountry.set(b.country, cities);
    });
    return {
      count: shown.length,
      list: countries
        .filter(([c]) => byCountry.has(c))
        .map(([c]) => ({
          country: c,
          cities: [...byCountry.get(c)!.entries()]
            .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
            .map(([city, bars]) => ({ city, bars: bars.sort((a, b) => a.name.localeCompare(b.name)) })),
        })),
    };
  }, [q, country, place, countries]);

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Bars</p>
        <h1>Amaro bars</h1>
        <p className="lede">
          Bars where amaro is the focus: {BARS.length} in {countries.length} countries. Each was checked against the bar's own site or
          published coverage. The list is not complete, and bars close, so confirm before you go.
        </p>
      </header>

      <BarsMap
        spots={spots}
        country={country}
        place={place}
        onCountry={(c) => pick({ country: c })}
        onPlace={(s) => pick(s.place === place ? { country: s.country } : { country: s.country, city: s.place })}
      />

      <div className="toolbar">
        <label className="search">
          <SearchIcon />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by bar or city" aria-label="Search bars" />
        </label>
        <select value={country} onChange={(e) => pick({ country: e.target.value })} aria-label="Country">
          <option value="">Any country</option>
          {countries.map(([c, n]) => (
            <option key={c} value={c}>{`${c} (${n})`}</option>
          ))}
        </select>
        <span className="count">
          <b>{groups.count}</b> {groups.count === 1 ? 'bar' : 'bars'}
          {place && (
            <>
              {' in '}{place}{' · '}
              <button className="more" style={{ margin: 0 }} onClick={() => pick({ country })}>Show all</button>
            </>
          )}
        </span>
      </div>

      {groups.count === 0 ? (
        <Empty title="No bars match.">Try a different search.</Empty>
      ) : (
        groups.list.map(({ country: c, cities }) => (
          <section key={c}>
            <div className="section-head">
              <h2>{c}</h2>
              <span className="count">{cities.reduce((n, x) => n + x.bars.length, 0)} bars</span>
            </div>
            <div className="bars-list">
              {cities.map(({ city, bars }) => (
                <div key={city} className="bar-city">
                  <h3>{city}</h3>
                  {bars.map((b) => (
                    <article key={b.name + b.address} className="bar-entry">
                      <h4>{b.name}</h4>
                      {b.address && <p className="count">{b.address}</p>}
                      <p>{b.note}</p>
                      <p className="bar-links">
                        <a className="link" href={mapsUrl(b)} target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
                        {b.website && <a className="link" href={b.website} target="_blank" rel="noopener noreferrer">Website ↗</a>}
                        <a className="link" href={b.source} target="_blank" rel="noopener noreferrer">Source ↗</a>
                      </p>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

export default Bars;
