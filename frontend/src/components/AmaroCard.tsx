import React from 'react';
import { Link } from 'react-router-dom';
import type { Amaro } from '../types/index';
import { countryOf, styleColor } from '../lib/catalog';
import FlavorGlyph from './FlavorGlyph';

const AmaroCard: React.FC<{ amaro: Amaro; note?: React.ReactNode }> = ({ amaro, note }) => (
  <Link to={`/amaros/${amaro.id}`} className="card">
    <FlavorGlyph amaro={amaro} size={60} />
    <span className="card-body">
      <span className="card-name">{amaro.name}</span>
      <span className="card-meta">
        {amaro.style?.name && (
          <span className="tag" style={{ ['--tag' as string]: styleColor(amaro.style.name) }}>
            {amaro.style.name}
          </span>
        )}
        {countryOf(amaro) && <span>{countryOf(amaro)}</span>}
        {amaro.abv ? <span>{amaro.abv}%</span> : null}
      </span>
      {note && <span className="card-note">{note}</span>}
    </span>
  </Link>
);

export default AmaroCard;
