import React from 'react';
import { Link } from 'react-router-dom';
import type { Recipe } from '../types/index';

/** One recipe, set like an entry in a receipt book. */
const RecipeEntry: React.FC<{ recipe: Recipe; children?: React.ReactNode }> = ({ recipe, children }) => (
  <article className="recipe">
    <div className="recipe-bottles">
      {recipe.amaros.map((a) => (
        <Link key={a.id} to={`/amaros/${a.id}`} title={a.name} className="recipe-bottle">
          {a.imageUrl ? <img src={a.imageUrl} alt={a.name} loading="lazy" /> : <span>{a.name.slice(0, 1)}</span>}
        </Link>
      ))}
    </div>
    <div>
      <h3>{recipe.title}</h3>
      <p className="note-by">
        With{' '}
        {recipe.amaros.map((a, i) => (
          <React.Fragment key={a.id}>
            {i > 0 && ', '}
            <Link to={`/amaros/${a.id}`}>{a.name}</Link>
          </React.Fragment>
        ))}
      </p>
      <ul className="recipe-list">
        {recipe.ingredients.split('\n').filter(Boolean).map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      <p className="recipe-method">{recipe.method}</p>
      <p className="count">
        {[recipe.glass && `Glass: ${recipe.glass}`, recipe.garnish && `Garnish: ${recipe.garnish}`, recipe.submittedBy && `From ${recipe.submittedBy}`]
          .filter(Boolean)
          .join(' · ')}
        {recipe.sourceUrl && (
          <>
            {' · '}
            <a className="link" href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer nofollow">Source ↗</a>
          </>
        )}
      </p>
      {children}
    </div>
  </article>
);

export default RecipeEntry;
