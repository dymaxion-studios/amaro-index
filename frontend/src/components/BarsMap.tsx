import React, { useMemo, useRef, useState } from 'react';
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import world from 'world-atlas/countries-110m.json';

export interface Spot {
  /** City label, with region where there is one. */
  place: string;
  country: string;
  lat: number;
  lon: number;
  count: number;
}

const W = 960;
const H = 460;
const MAP_NAMES: Record<string, string> = { 'United States': 'United States of America' };

interface Props {
  spots: Spot[];
  /** Country the guide is filtered to; the map zooms to its bars. */
  country: string;
  place: string;
  onCountry: (country: string) => void;
  onPlace: (spot: Spot) => void;
}

const BarsMap: React.FC<Props> = ({ spots, country, place, onCountry, onPlace }) => {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const countries = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
    return fc.features.filter((f) => f.properties.name !== 'Antarctica');
  }, []);

  const withBars = useMemo(() => new Set(spots.map((s) => MAP_NAMES[s.country] || s.country)), [spots]);
  const inView = useMemo(() => spots.filter((s) => !country || s.country === country), [spots, country]);

  const { paths, dots } = useMemo(() => {
    let projection;
    if (country && inView.length) {
      // Frame the selected country's bars, with room around them so a single city is not a blank zoom.
      const lons = inView.map((s) => s.lon);
      const lats = inView.map((s) => s.lat);
      const padX = Math.max(4, (Math.max(...lons) - Math.min(...lons)) * 0.25);
      const padY = Math.max(3, (Math.max(...lats) - Math.min(...lats)) * 0.25);
      const frame: Feature = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'MultiPoint',
          coordinates: [
            [Math.min(...lons) - padX, Math.min(...lats) - padY],
            [Math.max(...lons) + padX, Math.max(...lats) + padY],
          ],
        },
      };
      projection = geoMercator().fitExtent([[30, 30], [W - 30, H - 30]], frame);
    } else {
      projection = geoNaturalEarth1().fitSize([W, H], { type: 'FeatureCollection', features: countries } as FeatureCollection);
    }
    const path = geoPath(projection);
    return {
      paths: countries.map((f) => ({ name: f.properties.name, d: path(f) || '' })),
      dots: inView
        .map((s) => {
          const xy = projection([s.lon, s.lat]);
          return xy ? { ...s, x: xy[0], y: xy[1], r: (country ? 6 : 4) + Math.sqrt(s.count) * (country ? 3 : 2) } : null;
        })
        .filter((d): d is Spot & { x: number; y: number; r: number } => Boolean(d))
        .sort((a, b) => b.count - a.count),
    };
  }, [countries, inView, country]);

  const catalogName = (mapName: string) => Object.keys(MAP_NAMES).find((k) => MAP_NAMES[k] === mapName) || mapName;
  const move = (e: React.MouseEvent, text: string) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, text });
  };

  return (
    <div className="map bars-map" ref={box}>
      <div className="map-bar">
        <div className="map-crumb">
          {country ? (
            <>
              <button onClick={() => onCountry('')}>World</button>
              <span>/</span>
              <b>{country}</b>
            </>
          ) : (
            <b>World</b>
          )}
        </div>
        <span className="map-note" style={{ margin: 0 }}>
          {country ? 'Select a city to list its bars.' : 'Select a country or a city.'}
        </span>
      </div>
      <svg key={country || 'world'} className="map-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of amaro bars" onMouseLeave={() => setTip(null)}>
        {paths.map((p, i) => {
          const has = withBars.has(p.name);
          return (
            <path
              key={`${p.name}-${i}`}
              d={p.d}
              className={`land ${has ? 'has' : ''}`}
              onClick={has && !country ? () => onCountry(catalogName(p.name)) : undefined}
              onMouseMove={has && !country ? (e) => move(e, catalogName(p.name)) : () => setTip(null)}
            />
          );
        })}
        {dots.map((d) => (
          <circle
            key={d.place + d.country}
            cx={d.x}
            cy={d.y}
            r={d.r}
            className={`spot ${d.place === place ? 'sel' : ''}`}
            tabIndex={0}
            role="button"
            aria-label={`${d.place}: ${d.count} ${d.count === 1 ? 'bar' : 'bars'}`}
            onClick={() => onPlace(d)}
            onKeyDown={(e) => e.key === 'Enter' && onPlace(d)}
            onMouseMove={(e) => move(e, `${d.place} · ${d.count} ${d.count === 1 ? 'bar' : 'bars'}`)}
          />
        ))}
      </svg>
      {tip && (
        <div className="map-tip" style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </div>
      )}
    </div>
  );
};

export default BarsMap;
