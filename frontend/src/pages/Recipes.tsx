import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recipesAPI, READ_ONLY } from '../services/api';
import { useCatalog } from '../lib/catalog';
import type { Recipe, RecipeDraft } from '../types/index';
import { Empty, Loading } from '../components/States';
import RecipeEntry from '../components/RecipeEntry';

const BLANK: RecipeDraft = { title: '', amaroIds: [], ingredients: '', method: '', glass: '', garnish: '', submittedBy: '', sourceUrl: '', website: '' };

const Recipes: React.FC = () => {
  const { amaros, loading } = useCatalog();
  const [params, setParams] = useSearchParams();
  const bottle = params.get('bottle') || '';
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [failed, setFailed] = useState(false);

  const [draft, setDraft] = useState<RecipeDraft>({ ...BLANK, amaroIds: bottle ? [bottle] : [] });
  const [find, setFind] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    recipesAPI.list().then(setRecipes).catch(() => setFailed(true));
  }, []);

  const byId = useMemo(() => new Map(amaros.map((a) => [a.id, a])), [amaros]);
  const shown = useMemo(() => (recipes || []).filter((r) => !bottle || r.amaros.some((a) => a.id === bottle)).sort((a, b) => a.title.localeCompare(b.title)), [recipes, bottle]);
  // Bottles that have at least one recipe, for the filter.
  const used = useMemo(() => {
    const m = new Map<string, string>();
    (recipes || []).forEach((r) => r.amaros.forEach((a) => m.set(a.id, a.name)));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [recipes]);
  const matches = useMemo(() => {
    const t = find.trim().toLowerCase();
    if (t.length < 2) return [];
    return amaros.filter((a) => a.name.toLowerCase().includes(t) && !draft.amaroIds.includes(a.id)).slice(0, 8);
  }, [find, amaros, draft.amaroIds]);

  const set = (k: keyof RecipeDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await recipesAPI.submit(draft);
      setSent(true);
      setDraft(BLANK);
    } catch (err) {
      const message = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(message || 'The recipe could not be sent. Try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  if (loading || (!recipes && !failed)) return <Loading />;

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">Recipes</p>
        <h1>Recipes</h1>
        <p className="lede">Drinks made with bottles in the catalog. Anyone can submit one; each is reviewed before it is listed.</p>
      </header>

      <div className="toolbar">
        <select value={bottle} onChange={(e) => setParams(e.target.value ? { bottle: e.target.value } : {}, { replace: true })} aria-label="Bottle">
          <option value="">Any bottle</option>
          {used.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
          {bottle && !used.some(([id]) => id === bottle) && byId.get(bottle) && <option value={bottle}>{byId.get(bottle)!.name}</option>}
        </select>
        <span className="count"><b>{shown.length}</b> {shown.length === 1 ? 'recipe' : 'recipes'}</span>
      </div>

      {failed ? (
        <Empty title="Recipes could not be loaded.">Try again in a moment.</Empty>
      ) : shown.length === 0 ? (
        <Empty title="No recipes for this bottle yet.">Submit one below.</Empty>
      ) : (
        <div className="recipes">
          {shown.map((r) => (
            <RecipeEntry key={r.id} recipe={r} />
          ))}
        </div>
      )}

      <div className="section-head" id="submit">
        <h2>Submit a recipe</h2>
      </div>
      {READ_ONLY ? (
        <p className="muted">Submissions are not open on this site yet.</p>
      ) : sent ? (
        <div className="stack">
          <p>Recipe received. It will be listed once it has been reviewed.</p>
          <button className="btn ghost" onClick={() => setSent(false)}>Submit another</button>
        </div>
      ) : (
        <form className="recipe-form" onSubmit={submit}>
          <label className="field">
            Name of the drink
            <input value={draft.title} onChange={set('title')} maxLength={120} required />
          </label>
          <div className="field">
            <label htmlFor="bottle-find">Bottles from the catalog</label>
            {draft.amaroIds.length > 0 && (
              <div className="chips">
                {draft.amaroIds.map((id) => (
                  <button type="button" key={id} className="chip plain on" onClick={() => setDraft((d) => ({ ...d, amaroIds: d.amaroIds.filter((x) => x !== id) }))}>
                    {byId.get(id)?.name || id} ×
                  </button>
                ))}
              </div>
            )}
            <input id="bottle-find" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Type a bottle name" autoComplete="off" />
            {matches.length > 0 && (
              <div className="chips">
                {matches.map((a) => (
                  <button type="button" key={a.id} className="chip plain" onClick={() => { setDraft((d) => ({ ...d, amaroIds: [...d.amaroIds, a.id].slice(0, 6) })); setFind(''); }}>
                    {a.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <label className="field">
            Ingredients, one per line
            <textarea value={draft.ingredients} onChange={set('ingredients')} rows={5} maxLength={1500} required />
          </label>
          <label className="field">
            Method
            <textarea value={draft.method} onChange={set('method')} rows={4} maxLength={3000} required />
          </label>
          <div className="recipe-form-row">
            <label className="field">Glass (optional)<input value={draft.glass} onChange={set('glass')} maxLength={60} /></label>
            <label className="field">Garnish (optional)<input value={draft.garnish} onChange={set('garnish')} maxLength={120} /></label>
          </div>
          <div className="recipe-form-row">
            <label className="field">Your name (optional)<input value={draft.submittedBy} onChange={set('submittedBy')} maxLength={60} /></label>
            <label className="field">Source link (optional)<input type="url" value={draft.sourceUrl} onChange={set('sourceUrl')} maxLength={300} placeholder="https://" /></label>
          </div>
          {/* Hidden from people; bots fill it in and are discarded. */}
          <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={draft.website} onChange={set('website')} name="website" />
          {error && <p className="error">{error}</p>}
          <div>
            <button className="btn" disabled={sending || !draft.amaroIds.length}>{sending ? 'Sending' : 'Submit recipe'}</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Recipes;
