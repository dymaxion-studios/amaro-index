import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { amarosAPI, userTastingsAPI } from '../services/api';
import { FLAVORS, cleanName, describe, flavorValue, hasProfile, similarTo, styleColor, urlOf, useCatalog } from '../lib/catalog';
import AmaroCard from '../components/AmaroCard';
import FlavorGlyph from '../components/FlavorGlyph';
import FlavorIcon from '../components/FlavorIcon';
import Plate from '../components/Plate';
import RecipeEntry from '../components/RecipeEntry';
import NoteForm from '../components/NoteForm';
import BottleHistory from '../components/BottleHistory';
import { recipesAPI } from '../services/api';
import type { Recipe } from '../types/index';
import { Empty, Loading } from '../components/States';
import type { Amaro, UserTastingHistory } from '../types/index';
import { useAuth } from '../context/AuthContext';

const AmaroDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [amaro, setAmaro] = useState<Amaro | null>(null);
  const [loading, setLoading] = useState(true);
  const { amaros: catalog } = useCatalog();
  const [tasting, setTasting] = useState<UserTastingHistory | null>(null);
  const [showAddNote, setShowAddNote] = useState(false);
  const [personalNotes, setPersonalNotes] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    setRecipes([]);
    if (id) recipesAPI.list(id).then(setRecipes).catch(() => setRecipes([]));
  }, [id]);

  useEffect(() => {
    if (id) {
      setLoading(true);
      setTasting(null);
      setShowAddNote(false);
      window.scrollTo(0, 0);
      fetchAmaro();
      if (isAuthenticated) {
        checkTasted();
      }
    }
  }, [id, isAuthenticated]);

  const fetchAmaro = async () => {
    try {
      const data = await amarosAPI.getById(id!);
      setAmaro(data);
    } catch (error) {
      console.error('Failed to fetch amaro:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkTasted = async () => {
    try {
      const result = await userTastingsAPI.checkTasted(id!);
      if (result.tasted && result.tasting) {
        setTasting(result.tasting);
        setPersonalNotes(result.tasting.personalNotes || '');
        setRating(result.tasting.rating || 0);
      }
    } catch (error) {
      console.error('Failed to check tasting:', error);
    }
  };

  const handleAddTasting = async () => {
    try {
      const newTasting = await userTastingsAPI.addTasting(id!, personalNotes, rating || undefined);
      setTasting(newTasting);
      setShowAddNote(false);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add tasting');
    }
  };

  const handleUpdateTasting = async () => {
    if (!tasting) return;
    try {
      const updated = await userTastingsAPI.updateTasting(tasting.id, personalNotes, rating || undefined);
      setTasting(updated);
      setShowAddNote(false);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update tasting');
    }
  };

  const handleRemoveTasting = async () => {
    if (!tasting || !confirm('Remove this from your tasting history?')) return;
    try {
      await userTastingsAPI.removeTasting(tasting.id);
      setTasting(null);
      setPersonalNotes('');
      setRating(0);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to remove tasting');
    }
  };

  const similar = useMemo(() => (amaro ? similarTo(amaro, catalog, 6) : []), [amaro, catalog]);

  if (loading) return <Loading />;
  if (!amaro)
    return (
      <Empty title="Bottle not found.">
        <Link to="/" className="link">Back to the catalog</Link>
      </Empty>
    );

  const tint = styleColor(amaro.style?.name);
  const profiled = hasProfile(amaro);
  const says = describe(amaro);
  const bars = FLAVORS.map((f) => ({ ...f, value: flavorValue(amaro.flavorProfile, f.key) }))
    .filter((f) => f.value !== null)
    .sort((a, b) => (b.value as number) - (a.value as number));
  const places = (amaro.locations || [])
    .map((l) => [l.location.city, l.location.region, l.location.country].filter(Boolean).join(', '))
    .filter(Boolean);
  const makers = amaro.manufacturers || [];
  const extras = [
    ['Body', amaro.flavorProfile?.body],
    ['Balance', amaro.flavorProfile?.balance],
    ['Linger', amaro.flavorProfile?.linger],
  ].filter(([, v]) => v) as [string, string][];

  const tastingForm = (onSave: () => void) => (
    <div className="stack">
      <label className="field">
        Rating, 1 to 5
        <input
          type="number"
          min="1"
          max="5"
          value={rating || ''}
          onChange={(e) => setRating(parseInt(e.target.value) || 0)}
          style={{ width: 110 }}
        />
      </label>
      <label className="field">
        Personal notes
        <textarea value={personalNotes} onChange={(e) => setPersonalNotes(e.target.value)} rows={4} />
      </label>
      <div className="toolbar">
        <button className="btn" onClick={onSave}>Save</button>
        <button className="btn ghost" onClick={() => setShowAddNote(false)}>Cancel</button>
      </div>
    </div>
  );

  return (
    <article className="rise" key={amaro.id}>
      <section className="detail">
        <div>
          <p className="kicker">
            <Link to="/">Catalog</Link>
            {amaro.style?.name && (
              <>
                <span>/</span>
                <Link to={`/explore/styles?style=${encodeURIComponent(amaro.style.name)}`}>{amaro.style.name}</Link>
              </>
            )}
          </p>
          <h1>{amaro.name}</h1>
          {says && <p className="says">{says}</p>}
          {amaro.description && <p className="lede">{amaro.description}</p>}

          <dl className="facts">
            <div>
              <dt>Style</dt>
              <dd>
                {amaro.style?.name ? (
                  <span className="tag" style={{ ['--tag' as string]: tint }}>{amaro.style.name}</span>
                ) : (
                  <span className="muted">Unclassified</span>
                )}
              </dd>
            </div>
            <div>
              <dt>Strength</dt>
              <dd>{amaro.abv ? `${amaro.abv}% ABV` : <span className="muted">Unknown</span>}</dd>
            </div>
            <div>
              <dt>From</dt>
              <dd>{places.length ? places.join(' · ') : <span className="muted">Unknown</span>}</dd>
            </div>
            <div>
              <dt>Producer</dt>
              <dd>
                {makers.length ? (
                  makers.map((m, i) => {
                    const href = urlOf(m.manufacturer.website, m.manufacturer.name);
                    const name = cleanName(m.manufacturer.name);
                    return (
                      <React.Fragment key={m.id}>
                        {i > 0 && ', '}
                        {href ? <a href={href} target="_blank" rel="noopener noreferrer">{name} ↗</a> : name}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <span className="muted">Unknown</span>
                )}
              </dd>
            </div>
            {extras.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="figure">
          <Plate amaro={amaro} large labels />
          {amaro.imageUrl && amaro.imageSource && (
            <figcaption className="count">
              Image: <a className="link" href={amaro.imageSource} target="_blank" rel="noopener noreferrer">producer's site ↗</a>
            </figcaption>
          )}
          {!profiled && !amaro.imageUrl && <figcaption className="count">No flavor profile recorded yet</figcaption>}
        </figure>
      </section>

      {isAuthenticated && (
        <section className="panel" style={{ marginTop: 40 }}>
          {!tasting ? (
            !showAddNote ? (
              <button className="btn" onClick={() => setShowAddNote(true)}>Mark as tasted</button>
            ) : (
              <>
                <h3 style={{ marginBottom: 16 }}>Add to your tasting history</h3>
                {tastingForm(handleAddTasting)}
              </>
            )
          ) : (
            <>
              <h3 style={{ marginBottom: 12 }}>Your tasting</h3>
              {!showAddNote ? (
                <>
                  <p>Rating: {tasting.rating ? `${tasting.rating} / 5` : 'Not rated'}</p>
                  <p>{tasting.personalNotes || 'No notes'}</p>
                  <div className="toolbar">
                    <button className="btn ghost small" onClick={() => setShowAddNote(true)}>Edit</button>
                    <button className="btn ghost small danger" onClick={handleRemoveTasting}>Remove</button>
                  </div>
                </>
              ) : (
                tastingForm(handleUpdateTasting)
              )}
            </>
          )}
        </section>
      )}

      {profiled && (
        <>
          <div className="section-head">
            <h2>Flavor profile</h2>
            <span className="count">Scored 0 to 10</span>
          </div>
          <div className={amaro.imageUrl ? 'profile' : ''}>
          {amaro.imageUrl && <FlavorGlyph amaro={amaro} size={420} labels />}
          <div className="bars">
            {bars.map((f, i) => (
              <div className="bar" key={f.key}>
                <span className="bar-name"><FlavorIcon flavor={f.key} size={18} />{f.label}</span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${(f.value as number) * 10}%`, ['--c' as string]: f.color, animationDelay: `${i * 35}ms`, display: 'block' }}
                  />
                </span>
                <span className="bar-num">{(f.value as number).toFixed(1)}</span>
              </div>
            ))}
          </div>
          </div>
        </>
      )}

      <BottleHistory name={amaro.name} />

      <div className="section-head">
        <h2>Tasting notes</h2>
        <span className="count"><b>{amaro.tastingNotes?.length || 0}</b> on file</span>
      </div>
      {amaro.tastingNotes && amaro.tastingNotes.length > 0 && (
        <>
          <div className="notes">
            {amaro.tastingNotes.map((note) => {
              const src = urlOf(note.reviewer?.source, note.reviewer?.name);
              const by = cleanName(note.reviewer?.name);
              return (
                <div key={note.id} className="note">
                  {by && (
                    <p className="note-by">
                      {src ? <a href={src} target="_blank" rel="noopener noreferrer">{by} ↗</a> : by}
                    </p>
                  )}
                  <dl>
                    {([['Color', note.color], ['Nose', note.nose], ['Taste', note.taste], ['Aftertaste', note.aftertaste], ['Opinion', note.opinion]] as const)
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <React.Fragment key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </React.Fragment>
                      ))}
                  </dl>
                </div>
              );
            })}
          </div>
        </>
      )}
      <div style={{ marginTop: 20 }}>
        <NoteForm key={amaro.id} amaroId={amaro.id} />
      </div>

      <div className="section-head">
        <h2>Recipes</h2>
        <span className="count"><Link className="link" to={`/recipes?bottle=${amaro.id}#submit`}>Submit a recipe</Link></span>
      </div>
      {recipes.length ? (
        <div className="recipes">
          {recipes.map((r) => (
            <RecipeEntry key={r.id} recipe={r} />
          ))}
        </div>
      ) : (
        <p className="muted">No recipes for this bottle yet.</p>
      )}

      {similar.length > 0 && (
        <>
          <div className="section-head">
            <h2>Similar bottles</h2>
            <span className="count">By flavor profile</span>
          </div>
          <div className="grid">
            {similar.map(({ amaro: b, score }) => (
              <AmaroCard key={b.id} amaro={b} note={`${Math.round(score * 100)}% match`} />
            ))}
          </div>
        </>
      )}
    </article>
  );
};

export default AmaroDetail;
