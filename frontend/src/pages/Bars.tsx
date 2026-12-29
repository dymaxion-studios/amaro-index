import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import data from '../data/bars.json';
import { Empty, SearchIcon } from '../components/States';

interface Bar {
  name: string;
  city: string;
  region?: string | null;
  country: string;
  address?: string | null;
  website?: string | null;
  note: string;
  source: string;
}

const BARS = data as Bar[];

// Google Maps finds the business listing from its name and address.
const mapsUrl = (b: Bar) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([b.name, b.address || b.city, b.address ? '' : b.country].filter(Boolean).join(', '))}`;

const Bars: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const country = params.get('country') || '';
  const [q, setQ] = useState('');

  const countries = useMemo(() => {
    const m = new Map<string, number>();
    BARS.forEach((b) => m.set(b.country, (m.get(b.country) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    const shown = BARS.filter(
      (b) => (!country || b.country === country) && (!t || [b.name, b.city, b.region, b.country].some((s) => s?.toLowerCase().includes(t))),
    );
    const byCountry = new Map<string, Map<string, Bar[]>>();
    shown.forEach((b) => {
      const cities = byCountry.get(b.country) || new Map<string, Bar[]>();
      // The region tells apart places that share a name, such as the two Vancouvers.
      const place = b.region && b.region !== b.city ? `${b.city}, ${b.region}` : b.city;
      cities.set(place, [...(cities.get(place) || []), b]);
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
  }, [q, country, countries]);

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

      <div className="toolbar">
        <label className="search">
          <SearchIcon />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by bar or city" aria-label="Search bars" />
        </label>
        <select value={country} onChange={(e) => setParams(e.target.value ? { country: e.target.value } : {}, { replace: true })} aria-label="Country">
          <option value="">Any country</option>
          {countries.map(([c, n]) => (
            <option key={c} value={c}>{`${c} (${n})`}</option>
          ))}
        </select>
        <span className="count"><b>{groups.count}</b> {groups.count === 1 ? 'bar' : 'bars'}</span>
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
