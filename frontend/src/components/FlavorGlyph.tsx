import React from 'react';
import type { Amaro } from '../types/index';
import { FLAVORS, flavorValue, hasProfile, styleColor } from '../lib/catalog';
import { FLAVOR_ICONS } from './FlavorIcon';

interface Props {
  amaro: Amaro;
  size?: number;
  /** Draw flavor names around the wheel. */
  labels?: boolean;
  className?: string;
}

/**
 * A bottle's fingerprint: fifteen flavors around a wheel, one dot per flavor,
 * pushed outward by its strength.
 */
const FlavorGlyph: React.FC<Props> = ({ amaro, size = 64, labels = false, className }) => {
  const pad = labels ? 92 : 6;
  const box = 200 + pad * 2;
  const c = box / 2;
  const R = 96;
  const tint = styleColor(amaro.style?.name);
  const known = hasProfile(amaro);

  const pts = FLAVORS.map((f, i) => {
    const angle = (i / FLAVORS.length) * Math.PI * 2 - Math.PI / 2;
    const v = flavorValue(amaro.flavorProfile, f.key) ?? 0;
    const r = 10 + (v / 10) * (R - 10);
    return {
      ...f,
      v,
      angle,
      x: c + Math.cos(angle) * r,
      y: c + Math.sin(angle) * r,
      ex: c + Math.cos(angle) * R,
      ey: c + Math.sin(angle) * R,
      ix: c + Math.cos(angle) * (R + 17),
      iy: c + Math.sin(angle) * (R + 17),
      lx: c + Math.cos(angle) * (R + 33),
      ly: c + Math.sin(angle) * (R + 33),
    };
  });

  const dot = labels ? 4.5 : 7;

  return (
    <svg
      className={`glyph ${className || ''}`}
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      role="img"
      aria-label={known ? `Flavor wheel for ${amaro.name}` : `No flavor profile for ${amaro.name}`}
    >
      <circle cx={c} cy={c} r={R} className="glyph-ring" />
      <circle cx={c} cy={c} r={R * 0.55} className="glyph-ring glyph-ring-inner" />
      {labels && pts.map((p) => <line key={p.key} x1={c} y1={c} x2={p.ex} y2={p.ey} className="glyph-spoke" />)}
      {known ? (
        <>
          <polygon
            points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
            fill={tint}
            fillOpacity={0.14}
            stroke={tint}
            strokeWidth={labels ? 1.5 : 3}
            strokeLinejoin="round"
          />
          {pts
            .filter((p) => p.v > 0)
            .map((p) => (
              <circle key={p.key} cx={p.x} cy={p.y} r={dot} fill={p.color}>
                {labels && <title>{`${p.label}: ${p.v.toFixed(1)} / 10`}</title>}
              </circle>
            ))}
        </>
      ) : (
        <circle cx={c} cy={c} r={labels ? 4 : 8} fill={tint} />
      )}
      {labels &&
        pts.map((p) => {
          const cos = Math.cos(p.angle);
          const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
          return (
            <g key={p.key} className={p.v >= 7 ? 'is-loud' : ''}>
            <g className="ficon" transform={`translate(${(p.ix - 10).toFixed(1)} ${(p.iy - 10).toFixed(1)}) scale(0.833)`}>
              {FLAVOR_ICONS[p.key]}
            </g>
            <text
              x={p.lx}
              y={p.ly}
              textAnchor={anchor}
              dominantBaseline="middle"
              className={`glyph-label ${p.v >= 7 ? 'is-loud' : ''}`}
            >
              {p.short}
            </text>
            </g>
          );
        })}
    </svg>
  );
};

export default FlavorGlyph;
