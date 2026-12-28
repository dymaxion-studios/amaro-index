import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoAlbersUsa, geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import type { GeoProjection } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import world from 'world-atlas/countries-110m.json';
import { ITALY_GEO_NAMES } from '../lib/regions';

// Catalog names that differ from the world map's.
const MAP_NAMES: Record<string, string> = { USA: 'United States of America', 'Czech Republic': 'Czechia' };
const CATALOG_NAMES = Object.fromEntries(Object.entries(MAP_NAMES).map(([k, v]) => [v, k]));

type Shape = Feature<Geometry, { name: string }>;

/** Countries that open into a map of their own regions. */
const REGION_MAPS: Record<string, { noun: string; load: () => Promise<Shape[]>; projection: () => GeoProjection }> = {
  Italy: {
    noun: 'regions',
    load: async () => {
      const topo = (await import('../geo/italy-regions.json')).default as unknown as Topology<{
        regions: GeometryCollection<{ reg_name: string }>;
      }>;
      const fc = feature(topo, topo.objects.regions) as FeatureCollection<Geometry, { reg_name: string }>;
      return fc.features.map((f) => ({
        ...f,
        properties: { name: ITALY_GEO_NAMES[f.properties.reg_name] || f.properties.reg_name },
      }));
    },
    projection: geoMercator,
  },
  USA: {
    noun: 'states',
    load: async () => {
      const topo = (await import('us-atlas/states-10m.json')).default as unknown as Topology<{
        states: GeometryCollection<{ name: string }>;
      }>;
      return (feature(topo, topo.objects.states) as FeatureCollection<Geometry, { name: string }>).features;
    },
    projection: geoAlbersUsa,
  },
};

export const hasRegionMap = (country: string) => country in REGION_MAPS;

// One hue, light to dark. Five steps, with thresholds chosen for the data in view.
const RAMP = ['#f6d6c9', '#eba58b', '#d86a45', '#b23a17', '#7f1d08'];
const EMPTY = '#ececec';
const WORLD_STEPS = [1, 3, 10, 30, 100];
const REGION_STEPS = [1, 3, 6, 11, 21];

const binsFor = (steps: number[]) =>
  steps.map((min, i) => ({
    min,
    color: RAMP[i],
    label: i === steps.length - 1 ? `${min}+` : steps[i + 1] - 1 === min ? `${min}` : `${min}–${steps[i + 1] - 1}`,
  }));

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
  /** Bottles per region of the selected country. */
  regionCounts: Map<string, number>;
  region: string;
  onRegion: (region: string) => void;
  /** True once a country has been chosen, rather than shown by default. */
  explicit: boolean;
}

const WorldMap: React.FC<Props> = ({ counts, selected, onSelect, regionCounts, region, onRegion, explicit }) => {
  const [view, setView] = useState<'world' | 'europe'>('world');
  // Which country's regions are open, if any.
  const [open, setOpen] = useState<string>('');
  const [regions, setRegions] = useState<Shape[] | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; name: string; n: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // Choosing a country, on the map, in the list or by link, opens its regions when it has them.
  useEffect(() => {
    if (explicit && hasRegionMap(selected)) setOpen(selected);
  }, [explicit, selected]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setRegions(null);
    REGION_MAPS[open].load().then((f) => alive && setRegions(f));
    return () => {
      alive = false;
    };
  }, [open]);

  const countries = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
    return fc.features.filter((f) => f.properties.name !== 'Antarctica');
  }, []);

  const drilled = Boolean(open && open === selected && regions);
  const bins = binsFor(drilled ? REGION_STEPS : WORLD_STEPS);
  const colorFor = (n: number) => [...bins].reverse().find((b) => n >= b.min)?.color || EMPTY;

  const shapes = useMemo(() => {
    if (drilled && regions) {
      const fc = { type: 'FeatureCollection', features: regions } as FeatureCollection;
      const path = geoPath(REGION_MAPS[open].projection().fitExtent([[20, 16], [W - 20, H - 16]], fc));
      return regions.map((f) => ({ name: f.properties.name, d: path(f) || '', n: regionCounts.get(f.properties.name) || 0 }));
    }
    const projection =
      view === 'world'
        ? geoNaturalEarth1().fitSize([W, H], { type: 'FeatureCollection', features: countries } as FeatureCollection)
        : geoMercator().fitSize([W, H], EUROPE);
    const path = geoPath(projection);
    return countries.map((f) => {
      const name = CATALOG_NAMES[f.properties.name] || f.properties.name;
      return { name, d: path(f) || '', n: counts.get(name) || 0 };
    });
  }, [countries, counts, view, drilled, regions, open, regionCounts]);

  const current = drilled ? region : selected;
  const pick = (name: string) => {
    setTip(null);
    if (drilled) return onRegion(name === region ? '' : name);
    onSelect(name);
    if (hasRegionMap(name)) setOpen(name);
  };
  const back = () => {
    setOpen('');
    setTip(null);
    if (region) onRegion('');
  };

  const move = (e: React.MouseEvent, name: string, n: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, name, n });
  };

  // Filled shapes draw above empty ones, and the selected shape above all, so outlines stay whole.
  const ordered = [...shapes].sort((a, b) => Number(a.name === current) - Number(b.name === current) || Number(a.n > 0) - Number(b.n > 0));
  const placed = drilled ? [...regionCounts.values()].reduce((s, n) => s + n, 0) : 0;
  const total = counts.get(selected) || 0;

  return (
    <div className="map" ref={box}>
      <div className="map-bar">
        <div className="map-crumb">
          {drilled ? (
            <>
              <button onClick={back}>World</button>
              <span>/</span>
              <b>{selected}</b>
            </>
          ) : (
            <b>World</b>
          )}
        </div>
        <div className="legend">
          {bins.map((b) => (
            <span key={b.label} className="map-key">
              <i style={{ background: b.color }} />
              {b.label}
            </span>
          ))}
          <span className="muted">bottles</span>
        </div>
        {!drilled && (
          <div className="seg" role="group" aria-label="Map view">
            <button className={view === 'world' ? 'on' : ''} onClick={() => setView('world')}>World</button>
            <button className={view === 'europe' ? 'on' : ''} onClick={() => setView('europe')}>Europe</button>
          </div>
        )}
      </div>
      <svg
        key={drilled ? open : 'world'}
        className="map-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={drilled ? `Map of bottles by region in ${selected}` : 'Map of bottles by country'}
        onMouseLeave={() => setTip(null)}
      >
        {ordered.map((s, i) => (
          <path
            key={`${s.name}-${i}`}
            d={s.d}
            fill={colorFor(s.n)}
            className={`${s.n ? 'has' : ''} ${s.name === current ? 'sel' : ''}`}
            onClick={s.n ? () => pick(s.name) : undefined}
            onMouseMove={s.n || drilled ? (e) => move(e, s.name, s.n) : () => setTip(null)}
            tabIndex={s.n ? 0 : undefined}
            role={s.n ? 'button' : undefined}
            aria-label={s.n ? `${s.name}: ${s.n} ${s.n === 1 ? 'bottle' : 'bottles'}` : undefined}
            onKeyDown={s.n ? (e) => e.key === 'Enter' && pick(s.name) : undefined}
          />
        ))}
      </svg>
      <p className="map-note">
        {drilled
          ? `${placed} of ${total} bottles from ${selected} have a region or town recorded. Select a region to filter the list.`
          : 'Select a country to see its bottles.'}
      </p>
      {tip && (
        <div className="map-tip" style={{ left: tip.x, top: tip.y }}>
          <b>{tip.name}</b> {tip.n} {tip.n === 1 ? 'bottle' : 'bottles'}
          {!drilled && hasRegionMap(tip.name) && <em> · click for {REGION_MAPS[tip.name].noun}</em>}
        </div>
      )}
    </div>
  );
};

export default WorldMap;
