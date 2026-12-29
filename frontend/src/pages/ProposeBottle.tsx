import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { bottleSubmissionsAPI } from '../services/api';
import { useCatalog, countryOf } from '../lib/catalog';
import type { BottleDraft } from '../types/index';
import { Loading } from '../components/States';

const BLANK: BottleDraft = { name: '', producer: '', country: '', region: '', city: '', style: '', abv: '', description: '', sourceUrl: '', submittedBy: '', website: '' };

/** Propose a bottle that is missing from the catalog. It is added once a reviewer approves it. */
const ProposeBottle: React.FC = () => {
  const { amaros, loading } = useCatalog();
  const [draft, setDraft] = useState<BottleDraft>(BLANK);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const styles = useMemo(() => [...new Set(amaros.map((a) => a.style?.name).filter((s): s is string => Boolean(s)))].sort(), [amaros]);
  const countries = useMemo(() => [...new Set(amaros.map(countryOf).filter((c): c is string => Boolean(c)))].sort(), [amaros]);
  // Bottles already in the catalog with a similar name, so the same one is not proposed twice.
  const existing = useMemo(() => {
    const t = draft.name.trim().toLowerCase();
    if (t.length < 3) return [];
    return amaros.filter((a) => a.name.toLowerCase().includes(t)).slice(0, 5);
  }, [draft.name, amaros]);

  const set = (k: keyof BottleDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await bottleSubmissionsAPI.submit(draft);
      setSent(true);
      setDraft(BLANK);
    } catch (err) {
      const message = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(message || 'The bottle could not be sent. Try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Catalog</p>
        <h1>Propose a bottle</h1>
        <p className="lede">Add a bottle that is missing from the catalog. Each proposal is checked against the link you give before it is listed.</p>
      </header>

      {sent ? (
        <div className="stack">
          <p>Bottle received. It will be added once it has been reviewed.</p>
          <button className="btn ghost" onClick={() => setSent(false)}>Propose another</button>
        </div>
      ) : (
        <form className="recipe-form" onSubmit={submit}>
          <div className="field">
            <label htmlFor="bottle-name">Name of the bottle</label>
            <input id="bottle-name" value={draft.name} onChange={set('name')} maxLength={120} required />
            {existing.length > 0 && (
              <div className="chips">
                <span className="muted">Already in the catalog:</span>
                {existing.map((a) => (
                  <Link key={a.id} to={`/amaros/${a.id}`} className="chip plain">{a.name}</Link>
                ))}
              </div>
            )}
          </div>
          <label className="field">
            Producer
            <input value={draft.producer} onChange={set('producer')} maxLength={120} required />
          </label>
          <div className="recipe-form-row">
            <label className="field">
              Country
              <input value={draft.country} onChange={set('country')} maxLength={60} list="country-list" required />
              <datalist id="country-list">{countries.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label className="field">Region or state (optional)<input value={draft.region} onChange={set('region')} maxLength={60} /></label>
          </div>
          <div className="recipe-form-row">
            <label className="field">Town or city (optional)<input value={draft.city} onChange={set('city')} maxLength={60} /></label>
            <label className="field">
              Style (optional)
              <select value={draft.style} onChange={set('style')}>
                <option value="">Not sure</option>
                {styles.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <div className="recipe-form-row">
            <label className="field">Strength, % alcohol (optional)<input value={draft.abv} onChange={set('abv')} inputMode="decimal" maxLength={6} placeholder="28" /></label>
            <label className="field">Link to the producer or a retailer<input type="url" value={draft.sourceUrl} onChange={set('sourceUrl')} maxLength={300} placeholder="https://" required /></label>
          </div>
          <label className="field">
            Description (optional)
            <textarea value={draft.description} onChange={set('description')} rows={4} maxLength={1200} />
          </label>
          <label className="field">Your name (optional)<input value={draft.submittedBy} onChange={set('submittedBy')} maxLength={60} /></label>
          {/* Hidden from people; bots fill it in and are discarded. */}
          <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={draft.website} onChange={set('website')} name="website" />
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" disabled={sending}>{sending ? 'Sending' : 'Submit bottle'}</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProposeBottle;
