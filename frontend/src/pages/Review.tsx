import React, { useState } from 'react';
import { recipesAPI } from '../services/api';
import type { Recipe } from '../types/index';
import RecipeEntry from '../components/RecipeEntry';

const KEY = 'amaro-review-key';

/** Approve or reject submitted recipes. Needs the server's review key. */
const Review: React.FC = () => {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY) || '');
  const [pending, setPending] = useState<Recipe[] | null>(null);
  const [error, setError] = useState('');

  const load = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    try {
      setPending(await recipesAPI.pending(key));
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
          <p className="count" style={{ marginTop: 20 }}><b>{pending.length}</b> pending</p>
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
