import React from 'react';
import type { Amaro } from '../types/index';
import FlavorGlyph from './FlavorGlyph';

/**
 * The picture for a catalog entry: the bottle in an arched frame when an image
 * is on file, and its flavor wheel otherwise.
 */
const Plate: React.FC<{ amaro: Amaro; large?: boolean; labels?: boolean }> = ({ amaro, large, labels }) => (
  <span className={`plate ${large ? 'plate-lg' : ''} ${amaro.imageUrl ? 'has-bottle' : ''}`}>
    {amaro.imageUrl ? (
      <img src={amaro.imageUrl} alt={`Bottle of ${amaro.name}`} loading="lazy" width={800} height={800} />
    ) : (
      <FlavorGlyph amaro={amaro} size={large ? 420 : 120} labels={labels} />
    )}
  </span>
);

export default Plate;
