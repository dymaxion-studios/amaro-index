import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { styleCategoriesAPI } from '../services/api';
import type { StyleCategory } from '../types/index';
import { styleColor, useCatalog } from '../lib/catalog';
import AmaroCard from '../components/AmaroCard';
import { Empty, Loading } from '../components/States';

const LEVELS = ['Strong', 'Moderate', 'Low'];

const StyleDeepDive: React.FC = () => {
  const { amaros, loading: catalogLoading } = useCatalog();
  const [styles, setStyles] = useState<StyleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    styleCategoriesAPI
      .getAll()
      .then(setStyles)
      .catch((e) => console.error('Failed to fetch styles:', e))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    amaros.forEach((a) => a.style?.name && (m[a.style.name] = (m[a.style.name] || 0) + 1));
    return m;
  }, [amaros]);

  const ordered = useMemo(
    () => styles.filter((s) => !/^\d+$/.test(s.name)).sort((a, b) => (counts[b.name] || 0) - (counts[a.name] || 0) || a.name.localeCompare(b.name)),
    [styles, counts],
  );

  const selected = ordered.find((s) => s.name === params.get('style')) || ordered[0];

  const bottles = useMemo(
    () => (selected ? amaros.filter((a) => a.style?.name === selected.name).sort((a, b) => a.name.localeCompare(b.name)) : []),
    [amaros, selected],
  );

  if (loading || catalogLoading) return <Loading />;

  const grouped: Record<string, string[]> = {};
  selected?.flavorIntensities?.forEach((fi) => {
    const level = fi.intensity.charAt(0).toUpperCase() + fi.intensity.slice(1).toLowerCase();
    (grouped[level] = grouped[level] || []).push(fi.flavorDescriptor.name);
  });
  const tint = styleColor(selected?.name);

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Styles</p>
        <h1>The dialects of bitter.</h1>
        <p className="lede">Amaro is a family, not a recipe. Pick a branch to see what defines it and which bottles belong.</p>
      </header>

      <div className="style-grid">
        {ordered.map((s) => (
          <button
            key={s.id}
            className={`style-tile ${selected?.id === s.id ? 'on' : ''}`}
            style={{ ['--c' as string]: styleColor(s.name) }}
            onClick={() => setParams({ style: s.name }, { replace: true })}
          >
            <b>{s.name}</b>
            <span>{counts[s.name] || 0} bottles</span>
          </button>
        ))}
      </div>

      {selected && (
        <section key={selected.id} className="rise">
          <div className="section-head">
            <h2>{selected.name}</h2>
            <span className="count"><b>{bottles.length}</b> in the catalog</span>
          </div>
          <div className="swatch" style={{ ['--c' as string]: tint }} />

          {selected.description && <p className="lede" style={{ marginBottom: 28 }}>{selected.description}</p>}

          <dl className="facts" style={{ marginBottom: 36 }}>
            {selected.colorDescription && (
              <div>
                <dt>In the glass</dt>
                <dd>{selected.colorDescription}</dd>
              </div>
            )}
            {selected.examples && (
              <div>
                <dt>Classic examples</dt>
                <dd>{selected.examples}</dd>
              </div>
            )}
          </dl>

          {Object.keys(grouped).length > 0 && (
            <dl className="intensity">
              {LEVELS.filter((l) => grouped[l]?.length).map((level, i) => (
                <React.Fragment key={level}>
                  <dt>{level}</dt>
                  <dd className="chips">
                    {grouped[level].map((flavor) => (
                      <span
                        key={flavor}
                        className={`chip ${i === 0 ? 'on plain' : ''} ${i === 2 ? 'plain' : ''}`}
                        style={{ ['--dot' as string]: tint, ...(i === 0 ? { background: tint, borderColor: tint } : {}) }}
                      >
                        {flavor}
                      </span>
                    ))}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          )}

          <div className="section-head">
            <h2>The bottles</h2>
          </div>
          {bottles.length === 0 ? (
            <Empty title="An empty shelf.">No bottles in the catalog carry this style yet.</Empty>
          ) : (
            <div className="grid">
              {bottles.map((a) => (
                <AmaroCard key={a.id} amaro={a} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default StyleDeepDive;
