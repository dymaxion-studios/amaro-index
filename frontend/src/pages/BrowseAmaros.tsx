import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { Amaro } from '../types/index';
import { countryOf, flavorValue, hasProfile, makerOf, styleColor, topFlavors, useCatalog } from '../lib/catalog';
import AmaroCard from '../components/AmaroCard';
import Plate from '../components/Plate';
import { Empty, Loading, SearchIcon } from '../components/States';

const PAGE = 48;

const SORTS: Record<string, { label: string; fn: (a: Amaro, b: Amaro) => number }> = {
  pictured: { label: 'Pictured first', fn: (a, b) => Number(Boolean(b.imageUrl)) - Number(Boolean(a.imageUrl)) || a.name.localeCompare(b.name) },
  name: { label: 'A to Z', fn: (a, b) => a.name.localeCompare(b.name) },
  strong: { label: 'Strongest first', fn: (a, b) => (b.abv ?? -1) - (a.abv ?? -1) },
  light: { label: 'Lightest first', fn: (a, b) => (a.abv ?? 999) - (b.abv ?? 999) },
  bitter: {
    label: 'Most bitter',
    fn: (a, b) => (flavorValue(b.flavorProfile, 'bitterness') ?? -1) - (flavorValue(a.flavorProfile, 'bitterness') ?? -1),
  },
  sweet: {
    label: 'Sweetest',
    fn: (a, b) => (flavorValue(b.flavorProfile, 'sweetness') ?? -1) - (flavorValue(a.flavorProfile, 'sweetness') ?? -1),
  },
};

const STRENGTHS: Record<string, { label: string; test: (abv: number) => boolean }> = {
  low: { label: 'Under 20%', test: (v) => v < 20 },
  mid: { label: '20 to 30%', test: (v) => v >= 20 && v < 30 },
  high: { label: '30 to 40%', test: (v) => v >= 30 && v < 40 },
  max: { label: '40% and up', test: (v) => v >= 40 },
};

const BrowseAmaros: React.FC = () => {
  const { amaros, loading, error } = useCatalog();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [shown, setShown] = useState(PAGE);
  const [featuredIdx, setFeaturedIdx] = useState(0);

  const q = params.get('q') || '';
  const style = params.get('style') || '';
  const country = params.get('country') || '';
  const strength = params.get('abv') || '';
  const sort = params.get('sort') || 'pictured';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setShown(PAGE);
  };

  const profiled = useMemo(() => amaros.filter(hasProfile), [amaros]);
  // Bottles with a picture lead the page when there are any.
  const showcase = useMemo(() => {
    const pictured = amaros.filter((a) => a.imageUrl);
    return pictured.length ? pictured : profiled;
  }, [amaros, profiled]);

  useEffect(() => {
    if (profiled.length) setFeaturedIdx(Math.floor(Math.random() * profiled.length));
  }, [profiled.length]);

  // The featured wheel quietly moves on to another bottle every few seconds.
  useEffect(() => {
    if (!profiled.length) return;
    const t = setInterval(() => setFeaturedIdx((i) => (i + 1 + Math.floor(Math.random() * 40)) % profiled.length), 6000);
    return () => clearInterval(t);
  }, [profiled.length]);

  const featured = showcase[featuredIdx % Math.max(1, showcase.length)];

  const styles = useMemo(() => {
    const m = new Map<string, number>();
    amaros.forEach((a) => a.style?.name && m.set(a.style.name, (m.get(a.style.name) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [amaros]);

  const countries = useMemo(() => {
    const m = new Map<string, number>();
    amaros.forEach((a) => {
      const c = countryOf(a);
      if (c) m.set(c, (m.get(c) || 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [amaros]);

  const noteCount = useMemo(() => amaros.reduce((s, a) => s + (a.tastingNotes?.length || 0), 0), [amaros]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return amaros
      .filter((a) => {
        if (style && a.style?.name !== style) return false;
        if (country && countryOf(a) !== country) return false;
        if (strength && !(a.abv && STRENGTHS[strength]?.test(a.abv))) return false;
        if (!term) return true;
        return [a.name, a.style?.name, countryOf(a), makerOf(a), a.locations?.[0]?.location.region]
          .filter(Boolean)
          .some((s) => (s as string).toLowerCase().includes(term));
      })
      .sort((SORTS[sort] || SORTS.pictured).fn);
  }, [amaros, q, style, country, strength, sort]);

  const filtered = Boolean(q || style || country || strength);

  // Only pick bottles that have a flavor profile.
  const surprise = () => {
    const inView = results.filter(hasProfile);
    const pool = inView.length ? inView : profiled;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) navigate(`/amaros/${pick.id}`);
  };

  if (loading) return <Loading />;
  if (error) return <Empty title="The catalog could not be loaded.">Try again in a moment.</Empty>;

  return (
    <>
      <section className="hero rise">
        <div>
          <p className="kicker">Catalog</p>
          <h1>A catalog of {amaros.length} amari</h1>
          <p className="lede">
            Search by name, style, country or strength. Each bottle lists its origin and producer, with a flavor
            profile and tasting notes where the source data has them.
          </p>
          <div className="hero-actions">
            <button className="btn" onClick={surprise}>
              Random bottle
            </button>
            <Link to="/explore/flavors" className="btn ghost">
              Browse by flavor
            </Link>
            <Link to="/propose" className="btn ghost">
              Propose a bottle
            </Link>
          </div>
          <div className="stats">
            <div className="stat"><b>{amaros.length}</b><span>Bottles</span></div>
            <div className="stat"><b>{countries.length}</b><span>Countries</span></div>
            <div className="stat"><b>{styles.length}</b><span>Styles</span></div>
            <div className="stat"><b>{noteCount}</b><span>Tasting notes</span></div>
          </div>
        </div>
        {featured && (
          <div className="feature">
            <Plate amaro={featured} large labels />
            <div className="feature-cap">
              <span className="mono">
                Featured · {topFlavors(featured, 3).map((f) => f.short).join(' / ')}
              </span>
              <Link to={`/amaros/${featured.id}`}>{featured.name}</Link>
            </div>
          </div>
        )}
      </section>

      <section className="stack" id="catalog">
        <div className="toolbar">
          <label className="search">
            <SearchIcon />
            <input
              type="search"
              value={q}
              onChange={(e) => set('q', e.target.value)}
              placeholder="Search bottles, producers, places…"
              aria-label="Search the catalog"
            />
          </label>
          <select value={country} onChange={(e) => set('country', e.target.value)} aria-label="Country">
            <option value="">Any country</option>
            {countries.map(([c, n]) => (
              <option key={c} value={c}>{`${c} (${n})`}</option>
            ))}
          </select>
          <select value={strength} onChange={(e) => set('abv', e.target.value)} aria-label="Strength">
            <option value="">Any strength</option>
            {Object.entries(STRENGTHS).map(([k, s]) => (
              <option key={k} value={k}>{s.label}</option>
            ))}
          </select>
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'pictured' ? '' : e.target.value)} aria-label="Sort">
            {Object.entries(SORTS).map(([k, s]) => (
              <option key={k} value={k}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="chips">
          <button className={`chip plain ${!style ? 'on' : ''}`} onClick={() => set('style', '')}>
            All styles
          </button>
          {styles.map(([name, n]) => (
            <button
              key={name}
              className={`chip ${style === name ? 'on' : ''}`}
              style={{ ['--dot' as string]: styleColor(name) }}
              onClick={() => set('style', style === name ? '' : name)}
            >
              {name} <small>{n}</small>
            </button>
          ))}
        </div>

        <p className="count">
          <b>{results.length}</b> {results.length === 1 ? 'bottle' : 'bottles'}
          {filtered && (
            <>
              {' · '}
              <button className="more" style={{ margin: 0 }} onClick={() => { setParams({}, { replace: true }); setShown(PAGE); }}>
                Clear filters
              </button>
            </>
          )}
        </p>

        {results.length === 0 ? (
          <Empty title="No bottles match.">Try a different search, or clear the filters.</Empty>
        ) : (
          <>
            <div className="grid">
              {results.slice(0, shown).map((a) => (
                <AmaroCard key={a.id} amaro={a} />
              ))}
            </div>
            {shown < results.length && (
              <div className="center">
                <button className="btn ghost" onClick={() => setShown((s) => s + PAGE)}>
                  Show {Math.min(PAGE, results.length - shown)} more
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
};

export default BrowseAmaros;
