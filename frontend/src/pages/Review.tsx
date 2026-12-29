import React, { useState } from 'react';
import { recipesAPI, bottleSubmissionsAPI, noteSubmissionsAPI } from '../services/api';
import type { BottleSubmission, NoteSubmission, Recipe } from '../types/index';
import RecipeEntry from '../components/RecipeEntry';

const KEY = 'amaro-review-key';

/** Approve or reject submitted recipes, bottles and tasting notes. Needs the server's review key. */
const Review: React.FC = () => {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY) || '');
  const [pending, setPending] = useState<Recipe[] | null>(null);
  const [bottles, setBottles] = useState<BottleSubmission[]>([]);
  const [notes, setNotes] = useState<NoteSubmission[]>([]);
  const [error, setError] = useState('');

  const load = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    try {
      const [recipes, proposed, sentNotes] = await Promise.all([recipesAPI.pending(key), bottleSubmissionsAPI.pending(key), noteSubmissionsAPI.pending(key)]);
      setNotes(sentNotes);
      setPending(recipes);
      setBottles(proposed);
      sessionStorage.setItem(KEY, key);
    } catch (err) {
      setPending(null);
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Could not load submissions.');
    }
  };

  const decide = async (id: string, decision: 'approve' | 'reject') => {
    try {
      await recipesAPI.review(id, decision, key);
      setPending((p) => (p || []).filter((r) => r.id !== id));
    } catch {
      setError('That decision could not be saved.');
    }
  };

  const decideBottle = async (id: string, decision: 'approve' | 'reject') => {
    setError('');
    try {
      await bottleSubmissionsAPI.review(id, decision, key);
      setBottles((b) => b.filter((x) => x.id !== id));
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'That decision could not be saved.');
    }
  };

  const decideNote = async (id: string, decision: 'approve' | 'reject') => {
    setError('');
    try {
      await noteSubmissionsAPI.review(id, decision, key);
      setNotes((n) => n.filter((x) => x.id !== id));
    } catch {
      setError('That decision could not be saved.');
    }
  };

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Review</p>
        <h1>Submissions</h1>
      </header>
      <form className="toolbar" onSubmit={load}>
        <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Review key" aria-label="Review key" autoComplete="off" />
        <button className="btn" disabled={!key}>Load pending</button>
      </form>
      {error && <p className="error" style={{ marginTop: 16 }}>{error}</p>}
      {pending && (
        <>
          <div className="section-head"><h2>Bottles</h2></div>
          <p className="count"><b>{bottles.length}</b> pending</p>
          <div className="recipes">
            {bottles.map((b) => (
              <article key={b.id} className="recipe">
                <h3>{b.name}</h3>
                <p className="muted">
                  {[b.producer, [b.city, b.region, b.country].filter(Boolean).join(', '), b.style, b.abv != null ? `${b.abv}%` : null].filter(Boolean).join(' · ')}
                </p>
                {b.description && <p>{b.description}</p>}
                <p className="muted">
                  <a href={b.sourceUrl} target="_blank" rel="noreferrer">{b.sourceUrl}</a>
                  {b.submittedBy ? ` · from ${b.submittedBy}` : ''}
                </p>
                <div className="toolbar" style={{ marginTop: 12 }}>
                  <button className="btn small" onClick={() => decideBottle(b.id, 'approve')}>Approve and add</button>
                  <button className="btn ghost small danger" onClick={() => decideBottle(b.id, 'reject')}>Reject</button>
                </div>
              </article>
            ))}
          </div>
          <div className="section-head"><h2>Tasting notes</h2></div>
          <p className="count"><b>{notes.length}</b> pending</p>
          <div className="recipes">
            {notes.map((n) => (
              <article key={n.id} className="recipe">
                <h3>{n.amaro.name}</h3>
                <dl className="note-review">
                  {([['Color', n.color], ['Nose', n.nose], ['Taste', n.taste], ['Aftertaste', n.aftertaste], ['Opinion', n.opinion]] as const)
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <React.Fragment key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </React.Fragment>
                    ))}
                </dl>
                {n.submittedBy && <p className="muted">From {n.submittedBy}</p>}
                <div className="toolbar" style={{ marginTop: 12 }}>
                  <button className="btn small" onClick={() => decideNote(n.id, 'approve')}>Approve</button>
                  <button className="btn ghost small danger" onClick={() => decideNote(n.id, 'reject')}>Reject</button>
                </div>
              </article>
            ))}
          </div>
          <div className="section-head"><h2>Recipes</h2></div>
          <p className="count"><b>{pending.length}</b> pending</p>
          <div className="recipes">
            {pending.map((r) => (
              <RecipeEntry key={r.id} recipe={r}>
                <div className="toolbar" style={{ marginTop: 12 }}>
                  <button className="btn small" onClick={() => decide(r.id, 'approve')}>Approve</button>
                  <button className="btn ghost small danger" onClick={() => decide(r.id, 'reject')}>Reject</button>
                </div>
              </RecipeEntry>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Review;
