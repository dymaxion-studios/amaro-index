import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Amaro } from '../types/index';
import { cleanName, countryOf, urlOf, useCatalog } from '../lib/catalog';
import { Empty, Loading, SearchIcon } from '../components/States';

interface Producer {
  id: string;
  name: string;
  site?: string;
  country?: string;
  bottles: Amaro[];
}

const ExploreManufacturers: React.FC = () => {
  const { amaros, loading } = useCatalog();
  const [term, setTerm] = useState('');

  const producers = useMemo(() => {
    const m = new Map<string, Producer>();
    amaros.forEach((a) =>
      (a.manufacturers || []).forEach(({ manufacturer }) => {
        const p = m.get(manufacturer.id) || {
          id: manufacturer.id,
          name: cleanName(manufacturer.name),
          site: urlOf(manufacturer.website, manufacturer.name),
          country: countryOf(a),
          bottles: [],
        };
        p.bottles.push(a);
        m.set(manufacturer.id, p);
      }),
    );
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [amaros]);

  const filtered = useMemo(() => {
    const t = term.trim().toLowerCase();
    if (!t) return producers;
    return producers.filter(
      (p) => p.name.toLowerCase().includes(t) || p.country?.toLowerCase().includes(t) || p.bottles.some((b) => b.name.toLowerCase().includes(t)),
    );
  }, [producers, term]);

  if (loading) return <Loading />;

  let letter = '';

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Producers</p>
        <h1>Who makes this stuff?</h1>
        <p className="lede">{producers.length} distilleries, monasteries and family firms, and what each one bottles.</p>
      </header>

      <div className="toolbar">
        <label className="search">
          <SearchIcon />
          <input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search producers, countries or bottles…" aria-label="Search producers" />
        </label>
      </div>
      <p className="count" style={{ margin: '20px 0 8px' }}>
        <b>{filtered.length}</b> {filtered.length === 1 ? 'producer' : 'producers'}
      </p>

      {filtered.length === 0 ? (
        <Empty title="No one by that name.">Try another search.</Empty>
      ) : (
        <div className="producers">
          {filtered.map((p) => {
            const first = (p.name[0] || '#').toUpperCase();
            const head = /[A-Z]/.test(first) ? first : '#';
            const showLetter = head !== letter;
            letter = head;
            return (
              <React.Fragment key={p.id}>
                {showLetter && <div className="letter">{head}</div>}
                <div className="producer">
                  <h3>
                    <span>{p.name}</span>
                    {p.site && (
                      <a href={p.site} target="_blank" rel="noopener noreferrer">Site ↗</a>
                    )}
                  </h3>
                  {p.country && <span className="count">{p.country}</span>}
                  <ul>
                    {p.bottles.map((b) => (
                      <li key={b.id}>
                        <Link to={`/amaros/${b.id}`}>{b.name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExploreManufacturers;
