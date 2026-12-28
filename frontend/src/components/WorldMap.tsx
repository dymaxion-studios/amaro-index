import React, { useMemo, useRef, useState } from 'react';
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import world from 'world-atlas/countries-110m.json';

// Catalog names that differ from the map's.
const MAP_NAMES: Record<string, string> = { USA: 'United States of America', 'Czech Republic': 'Czechia' };
const CATALOG_NAMES = Object.fromEntries(Object.entries(MAP_NAMES).map(([k, v]) => [v, k]));

// One hue, light to dark, for bottle counts.
const BINS = [
  { min: 100, label: '100+', color: '#7f1d08' },
  { min: 30, label: '30–99', color: '#b23a17' },
  { min: 10, label: '10–29', color: '#d86a45' },
  { min: 3, label: '3–9', color: '#eba58b' },
  { min: 1, label: '1–2', color: '#f6d6c9' },
];
const EMPTY = '#ececec';
const colorFor = (n: number) => BINS.find((b) => n >= b.min)?.color || EMPTY;

const W = 960;
const H = 500;
const EUROPE: Feature = {
  type: 'Feature',
  properties: {},
  geometry: { type: 'MultiPoint', coordinates: [[-24, 35], [34, 35], [-24, 67], [34, 67]] },
};

interface Props {
  counts: Map<string, number>;
  selected: string;
  onSelect: (country: string) => void;
}

const WorldMap: React.FC<Props> = ({ counts, selected, onSelect }) => {
  const [view, setView] = useState<'world' | 'europe'>('world');
  const [tip, setTip] = useState<{ x: number; y: number; name: string; n: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const countries = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
    return fc.features.filter((f) => f.properties.name !== 'Antarctica');
  }, []);

  const shapes = useMemo(() => {
    const projection =
      view === 'world'
        ? geoNaturalEarth1().fitSize([W, H], { type: 'FeatureCollection', features: countries } as FeatureCollection)
        : geoMercator().fitSize([W, H], EUROPE);
    const path = geoPath(projection);
    return countries.map((f) => {
      const name = CATALOG_NAMES[f.properties.name] || f.properties.name;
      return { name, d: path(f) || '', n: counts.get(name) || 0 };
    });
  }, [countries, counts, view]);

  const move = (e: React.MouseEvent, name: string, n: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, name, n });
  };

  // Draw producing countries last so their outlines sit on top; the selected one last of all.
  const ordered = [...shapes].sort((a, b) => Number(a.name === selected) - Number(b.name === selected) || Number(a.n > 0) - Number(b.n > 0));

  return (
    <div className="map" ref={box}>
      <div className="map-bar">
        <div className="legend">
          {[...BINS].reverse().map((b) => (
            <span key={b.label} className="map-key">
              <i style={{ background: b.color }} />
              {b.label}
            </span>
          ))}
          <span className="muted">bottles</span>
        </div>
        <div className="seg" role="group" aria-label="Map view">
          <button className={view === 'world' ? 'on' : ''} onClick={() => setView('world')}>World</button>
          <button className={view === 'europe' ? 'on' : ''} onClick={() => setView('europe')}>Europe</button>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of bottles by country" onMouseLeave={() => setTip(null)}>
        {ordered.map((s, i) => (
          <path
            key={`${s.name}-${i}`}
            d={s.d}
            fill={colorFor(s.n)}
            className={`${s.n ? 'has' : ''} ${s.name === selected ? 'sel' : ''}`}
            onClick={s.n ? () => onSelect(s.name) : undefined}
            onMouseMove={s.n ? (e) => move(e, s.name, s.n) : () => setTip(null)}
            tabIndex={s.n ? 0 : undefined}
            role={s.n ? 'button' : undefined}
            aria-label={s.n ? `${s.name}: ${s.n} bottles` : undefined}
            onKeyDown={s.n ? (e) => e.key === 'Enter' && onSelect(s.name) : undefined}
          />
        ))}
      </svg>
      {tip && (
        <div className="map-tip" style={{ left: tip.x, top: tip.y }}>
          <b>{tip.name}</b> {tip.n} {tip.n === 1 ? 'bottle' : 'bottles'}
        </div>
      )}
    </div>
  );
};

export default WorldMap;
