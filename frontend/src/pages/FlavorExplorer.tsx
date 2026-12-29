import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Amaro } from '../types/index';
import { FLAVORS, FLAVOR_BY_KEY, countryOf, flavorValue, useCatalog } from '../lib/catalog';
import type { FlavorKey } from '../lib/catalog';
import FlavorGlyph from '../components/FlavorGlyph';
import FlavorIcon from '../components/FlavorIcon';
import { Empty, Loading } from '../components/States';

const PAGE = 40;

const FlavorExplorer: React.FC = () => {
  const { amaros, loading } = useCatalog();
  const [selected, setSelected] = useState<FlavorKey[]>(['bitterness', 'citrus']);
  const [shown, setShown] = useState(PAGE);

  const toggle = (key: FlavorKey) => {
    setShown(PAGE);
    setSelected((s) => (s.includes(key) ? (s.length === 1 ? s : s.filter((k) => k !== key)) : [...s, key]));
  };

  const ranked = useMemo(() => {
    const score = (a: Amaro) => selected.reduce((s, k) => s + (flavorValue(a.flavorProfile, k) ?? 0), 0) / selected.length;
    return amaros
      .filter((a) => selected.every((k) => flavorValue(a.flavorProfile, k) !== null))
      .map((a) => ({ amaro: a, score: score(a) }))
      .filter((r) => r.score > 0)
      .sort((x, y) => y.score - x.score || x.amaro.name.localeCompare(y.amaro.name));
  }, [amaros, selected]);

  if (loading) return <Loading />;

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Flavors</p>
        <h1>Flavors</h1>
        <p className="lede">Select one or more flavors to rank bottles by their average score.</p>
      </header>

      <div className="sigils">
        {FLAVORS.map((f) => (
          <button
            key={f.key}
            className={`sigil ${selected.includes(f.key) ? 'on' : ''}`}
            onClick={() => toggle(f.key)}
            aria-pressed={selected.includes(f.key)}
          >
            <FlavorIcon flavor={f.key} size={34} />
            {f.label}
          </button>
        ))}
      </div>

      <div className="section-head">
        <h2>{selected.map((k) => FLAVOR_BY_KEY[k].label).join(' + ')}</h2>
        <span className="count"><b>{ranked.length}</b> bottles ranked</span>
      </div>

      {ranked.length === 0 ? (
        <Empty title="No bottles have scores for every selected flavor.">Remove a flavor to see more.</Empty>
      ) : (
        <>
          <div className="table-scroll">
            <table className="rank">
              <thead>
                <tr>
                  <th>#</th>
                  <th></th>
                  <th>Bottle</th>
                  <th>Score</th>
                  {selected.map((k) => (
                    <th key={k}>{FLAVOR_BY_KEY[k].short}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ranked.slice(0, shown).map(({ amaro, score }, i) => (
                  <tr key={amaro.id}>
                    <td className="n">{String(i + 1).padStart(2, '0')}</td>
                    <td style={{ width: 52, padding: '6px 0' }}>
                      <FlavorGlyph amaro={amaro} size={44} />
                    </td>
                    <td className="name">
                      <Link to={`/amaros/${amaro.id}`}>{amaro.name}</Link>
                      <small>{[amaro.style?.name, countryOf(amaro)].filter(Boolean).join(' · ')}</small>
                    </td>
                    <td className="score">{score.toFixed(1)}</td>
                    {selected.map((k) => {
                      const v = flavorValue(amaro.flavorProfile, k) ?? 0;
                      return (
                        <td key={k}>
                          <div className="mini">
                            <span className="bar-track">
                              <span className="bar-fill" style={{ display: 'block', width: `${v * 10}%`, ['--c' as string]: FLAVOR_BY_KEY[k].color }} />
                            </span>
                            <span>{v.toFixed(1)}</span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown < ranked.length && (
            <div className="center">
              <button className="btn ghost" onClick={() => setShown((s) => s + PAGE)}>Show more</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FlavorExplorer;
