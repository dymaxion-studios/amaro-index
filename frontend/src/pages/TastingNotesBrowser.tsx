import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Amaro, TastingNote } from '../types/index';
import { cleanName, urlOf, useCatalog } from '../lib/catalog';
import { Empty, Loading, SearchIcon } from '../components/States';

const PAGE = 30;
const FIELDS = [
  ['Color', 'color'],
  ['Nose', 'nose'],
  ['Taste', 'taste'],
  ['Aftertaste', 'aftertaste'],
  ['Verdict', 'opinion'],
] as const;

const length = (n: TastingNote) => FIELDS.reduce((s, [, k]) => s + (n[k]?.length || 0), 0);

const TastingNotesBrowser: React.FC = () => {
  const { amaros, loading } = useCatalog();
  const [term, setTerm] = useState('');
  const [reviewer, setReviewer] = useState('');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [shown, setShown] = useState(PAGE);

  const notes = useMemo(
    () =>
      amaros
        .flatMap((a: Amaro) => (a.tastingNotes || []).map((n) => ({ note: n, amaro: a, by: cleanName(n.reviewer?.name) })))
        .filter((n) => length(n.note) > 0)
        .sort((a, b) => length(b.note) - length(a.note)),
    [amaros],
  );

  const reviewers = useMemo(() => {
    const m = new Map<string, number>();
    notes.forEach((n) => n.by && m.set(n.by, (m.get(n.by) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [notes]);

  const filtered = useMemo(() => {
    const t = term.trim().toLowerCase();
    return notes.filter((n) => {
      if (reviewer && n.by !== reviewer) return false;
      if (!t) return true;
      return [n.amaro.name, n.by, ...FIELDS.map(([, k]) => n.note[k])].some((s) => s && s.toLowerCase().includes(t));
    });
  }, [notes, term, reviewer]);

  if (loading) return <Loading />;

  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Tasting notes</p>
        <h1>In their own words.</h1>
        <p className="lede">
          {notes.length} notes from people who actually drank the stuff. Search for a word like <em>smoke</em>,{' '}
          <em>orange</em> or <em>medicinal</em>.
        </p>
      </header>

      <div className="toolbar">
        <label className="search">
          <SearchIcon />
          <input
            type="search"
            value={term}
            onChange={(e) => { setTerm(e.target.value); setShown(PAGE); }}
            placeholder="Search every note…"
            aria-label="Search tasting notes"
          />
        </label>
        <select value={reviewer} onChange={(e) => { setReviewer(e.target.value); setShown(PAGE); }} aria-label="Reviewer">
          <option value="">Any reviewer</option>
          {reviewers.map(([r, n]) => (
            <option key={r} value={r}>{`${r} (${n})`}</option>
          ))}
        </select>
      </div>

      <p className="count" style={{ margin: '20px 0' }}>
        <b>{filtered.length}</b> {filtered.length === 1 ? 'note' : 'notes'}
      </p>

      {filtered.length === 0 ? (
        <Empty title="Nobody said that.">Try another word.</Empty>
      ) : (
        <>
          <div className="notes">
            {filtered.slice(0, shown).map(({ note, amaro, by }) => {
              const long = length(note) > 420;
              const src = urlOf(note.reviewer?.source, note.reviewer?.name);
              return (
                <div key={note.id} className={`note ${long && !open.has(note.id) ? 'clamp' : ''}`}>
                  <h3>
                    <Link to={`/amaros/${amaro.id}`}>{amaro.name}</Link>
                  </h3>
                  <p className="note-by">
                    {[amaro.style?.name, by].filter(Boolean).join(' · ')}
                    {src && (
                      <>
                        {' '}
                        <a href={src} target="_blank" rel="noopener noreferrer" aria-label="Open source">↗</a>
                      </>
                    )}
                  </p>
                  <dl>
                    {FIELDS.filter(([, k]) => note[k]).map(([label, k]) => (
                      <React.Fragment key={k}>
                        <dt>{label}</dt>
                        <dd>{note[k]}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                  {long && (
                    <button className="more" onClick={() => toggle(note.id)}>
                      {open.has(note.id) ? 'Less' : 'Read it all'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {shown < filtered.length && (
            <div className="center">
              <button className="btn ghost" onClick={() => setShown((s) => s + PAGE)}>Show more notes</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TastingNotesBrowser;
