import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { countryOf, regionOf, styleColor, useCatalog } from '../lib/catalog';
import AmaroCard from '../components/AmaroCard';
import { Loading } from '../components/States';
import WorldMap from '../components/WorldMap';

const RegionalExplorer: React.FC = () => {
  const { amaros, loading } = useCatalog();
  const [params, setParams] = useSearchParams();

  const countries = useMemo(() => {
    const m = new Map<string, number>();
    amaros.forEach((a) => {
      const c = countryOf(a);
      if (c) m.set(c, (m.get(c) || 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [amaros]);

  const selected = params.get('country') || countries[0]?.[0] || '';
  const region = params.get('region') || '';

  const here = useMemo(() => amaros.filter((a) => countryOf(a) === selected), [amaros, selected]);

  // The country, or the one region of it that is selected.
  const scope = useMemo(() => here.filter((a) => !region || regionOf(a) === region), [here, region]);

  const styles = useMemo(() => {
    const m = new Map<string, number>();
    scope.forEach((a) => {
      const s = a.style?.name || 'Unclassified';
      m.set(s, (m.get(s) || 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [scope]);

  const regions = useMemo(() => {
    const m = new Map<string, number>();
    here.forEach((a) => {
      const r = regionOf(a);
      if (r) m.set(r, (m.get(r) || 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [here]);

  const bottles = useMemo(
    () => [...scope].sort((a, b) => a.name.localeCompare(b.name)),
    [scope],
  );

  if (loading) return <Loading />;

  const max = countries[0]?.[1] || 1;
  const abvs = scope.map((a) => a.abv).filter((v): v is number => typeof v === 'number' && v > 0);
  const avg = abvs.length ? abvs.reduce((s, v) => s + v, 0) / abvs.length : null;

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Regions</p>
        <h1>Regions</h1>
        <p className="lede">Bottles from {countries.length} countries. Select one on the map or in the list. Italy and the USA break down by region and state.</p>
      </header>

      <WorldMap
        counts={new Map(countries)}
        selected={selected}
        onSelect={(c) => setParams({ country: c }, { replace: true })}
        regionCounts={new Map(regions)}
        region={region}
        explicit={params.has('country')}
        onRegion={(r) => setParams(r ? { country: selected, region: r } : { country: selected }, { replace: true })}
      />

      <div className="split">
        <nav className="country-list" aria-label="Countries">
          {countries.map(([c, n]) => (
            <button key={c} className={`country ${c === selected ? 'on' : ''}`} onClick={() => setParams({ country: c }, { replace: true })}>
              <span className="country-row">
                {c}
                <span>{n}</span>
              </span>
              <i style={{ width: `${(n / max) * 100}%` }} />
            </button>
          ))}
        </nav>

        <section key={selected + region} className="rise">
          <h2 style={{ fontSize: 'clamp(34px, 4vw, 52px)' }}>{region ? `${region}, ${selected}` : selected}</h2>
          <div className="stats" style={{ marginTop: 22 }}>
            <div className="stat"><b>{scope.length}</b><span>Bottles</span></div>
            <div className="stat"><b>{styles.filter(([s]) => s !== 'Unclassified').length}</b><span>Styles</span></div>
            {!region && <div className="stat"><b>{regions.length}</b><span>Regions</span></div>}
            {avg !== null && <div className="stat"><b>{avg.toFixed(0)}%</b><span>Average ABV</span></div>}
          </div>

          <div className="mix" title="Style mix">
            {styles.map(([s, n]) => (
              <i key={s} style={{ flex: n, background: styleColor(s === 'Unclassified' ? null : s) }} title={`${s}: ${n}`} />
            ))}
          </div>
          <div className="legend">
            {styles.slice(0, 8).map(([s, n]) => (
              <span key={s} className="tag" style={{ ['--tag' as string]: styleColor(s === 'Unclassified' ? null : s) }}>
                {s} {n}
              </span>
            ))}
          </div>

          {regions.length > 0 && (
            <div className="chips" style={{ marginTop: 28 }}>
              <button className={`chip plain ${!region ? 'on' : ''}`} onClick={() => setParams({ country: selected }, { replace: true })}>
                All regions
              </button>
              {regions.map(([r, n]) => (
                <button
                  key={r}
                  className={`chip plain ${region === r ? 'on' : ''}`}
                  onClick={() => setParams({ country: selected, region: r }, { replace: true })}
                >
                  {r} <small>{n}</small>
                </button>
              ))}
            </div>
          )}

          <div className="section-head" style={{ marginTop: 36 }}>
            <h2>Bottles from {region || selected}</h2>
            <span className="count"><b>{bottles.length}</b> bottles</span>
          </div>
          <div className="grid">
            {bottles.map((a) => (
              <AmaroCard key={a.id} amaro={a} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default RegionalExplorer;
