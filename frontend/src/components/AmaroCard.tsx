import React from 'react';
import { Link } from 'react-router-dom';
import type { Amaro } from '../types/index';
import { countryOf, topFlavors } from '../lib/catalog';
import FlavorIcon from './FlavorIcon';
import Plate from './Plate';

const AmaroCard: React.FC<{ amaro: Amaro; note?: React.ReactNode }> = ({ amaro, note }) => {
  const lead = topFlavors(amaro, 3);
  return (
    <Link to={`/amaros/${amaro.id}`} className="card">
      <Plate amaro={amaro} />
      <span className="card-body">
        <span className="card-name">{amaro.name}</span>
        <span className="card-meta">
          {[amaro.style?.name, countryOf(amaro), amaro.abv ? `${amaro.abv}%` : null].filter(Boolean).join(' · ')}
        </span>
        {lead.length > 0 && (
          <span className="card-flavors">
            {lead.map((f) => (
              <FlavorIcon key={f.key} flavor={f.key} size={17} title={f.label} />
            ))}
          </span>
        )}
        {note && <span className="card-note">{note}</span>}
      </span>
    </Link>
  );
};

export default AmaroCard;
