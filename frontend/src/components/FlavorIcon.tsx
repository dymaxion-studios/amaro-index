import React from 'react';
import type { FlavorKey } from '../lib/catalog';

/** One line drawing per flavor, on a 24-unit grid, in the manner of a herbal's woodcuts. */
export const FLAVOR_ICONS: Record<FlavorKey, React.ReactNode> = {
  // Gentian root
  bitterness: (
    <>
      <path d="M12 3.5v5.5M12 6.5c-2-2.2-4.2-2.2-5.5-1 1.2 2.2 3.4 2.6 5.5 1zM12 6.5c2-2.2 4.2-2.2 5.5-1-1.2 2.2-3.4 2.6-5.5 1z" />
      <path d="M10 9h4l-.8 6L12 21.5 10.8 15z" />
      <path d="M10.4 12.5l-3 1.8M13.6 12.5l3 1.8M11 16.5l-2 1.8M13 16.5l2 1.8" />
    </>
  ),
  // Honeycomb cell and drop
  sweetness: (
    <>
      <path d="M12 2.8l7.5 4.3v8.8L12 20.2l-7.5-4.3V7.1z" />
      <path d="M12 7.5c1.9 2.3 2.8 3.7 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.3.9-2.7 2.8-5z" />
    </>
  ),
  // Cut orange
  citrus: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 5.5v13M6.4 8.8l11.2 6.4M6.4 15.2l11.2-6.4" />
    </>
  ),
  // Cherries
  darkFruit: (
    <>
      <circle cx="7.5" cy="16.5" r="3.7" />
      <circle cx="16" cy="17.5" r="3.7" />
      <path d="M7.5 12.8C8.5 8.5 11.5 5.5 15.5 4M16 13.8c.3-3.8.1-7-.5-9.8" />
      <path d="M15.5 4c2-1.6 4.2-1.3 5.5 0-1.6 1.6-3.8 1.6-5.5 0z" />
    </>
  ),
  // Star anise
  warmSpices: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <path key={r} transform={`rotate(${r} 12 12)`} d="M12 10.5c-1.5-1.8-1.5-5.2 0-7.5 1.5 2.3 1.5 5.7 0 7.5z" />
      ))}
      <circle cx="12" cy="12" r="1.3" />
    </>
  ),
  // Mint leaves
  mint: (
    <>
      <path d="M12 21.5V11" />
      <path d="M12 15.5c-4.2 0-7.2-2.8-7.5-7.5 4.5.2 7.3 3 7.5 7.5zM12 15.5c4.2 0 7.2-2.8 7.5-7.5-4.5.2-7.3 3-7.5 7.5z" />
      <path d="M12 11c-1.7-2.4-1.7-5.4 0-8.2 1.7 2.8 1.7 5.8 0 8.2z" />
    </>
  ),
  // Ice crystal
  menthol: (
    <>
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
      <path d="M9.8 4.8L12 7l2.2-2.2M9.8 19.2L12 17l2.2 2.2M4.6 10.8l3-.8-.8-3M19.4 13.2l-3 .8.8 3M4.6 13.2l3 .8-.8 3M19.4 10.8l-3-.8.8-3" />
    </>
  ),
  // Wormwood sprig
  herbalGrassy: (
    <>
      <path d="M6.5 21.5C8.5 15 12 8.5 17.5 2.5" />
      <path d="M8.2 16.5l-4-1.2M9.8 12.8l-4.3-2M12 9.3L8.3 6.5M14.7 5.8L12 3M9 17l4.5.8M10.8 13.2l4.7 1.3M13 9.6l4.7.6M15.3 6.2l3.9-.3" />
    </>
  ),
  // Fir
  woodResin: (
    <>
      <path d="M12 2.5l3.8 5h-2l4.2 5.2h-2.5L20 18H4l4.5-5.3H6L10.2 7.5h-2z" />
      <path d="M12 18v3.5" />
    </>
  ),
  // Five-petal flower
  floral: (
    <>
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={r} transform={`rotate(${r} 12 12)`} d="M12 10c-2.8-1.8-3.2-5.2 0-7.3 3.2 2.1 2.8 5.5 0 7.3z" />
      ))}
      <circle cx="12" cy="12" r="1.8" />
    </>
  ),
  // Artichoke
  vegetal: (
    <>
      <path d="M12 2.8c4.2 3 6.2 6.2 6.2 9.7a6.2 6.2 0 0 1-12.4 0c0-3.5 2-6.7 6.2-9.7z" />
      <path d="M7 10.5c1.6 1.7 3.3 1.7 5 0 1.7 1.7 3.4 1.7 5 0M8 14.5c1.3 1.3 2.7 1.3 4 0 1.3 1.3 2.7 1.3 4 0M12 6.5c-1 1.2-1 2.6 0 4 1-1.4 1-2.8 0-4z" />
      <path d="M12 18.7V22" />
    </>
  ),
  // Acorn
  nutty: (
    <>
      <path d="M5.5 10.5c0-3.2 2.9-5.5 6.5-5.5s6.5 2.3 6.5 5.5z" />
      <path d="M7 10.5c0 5.2 2.4 9.3 5 10.5 2.6-1.2 5-5.3 5-10.5" />
      <path d="M12 5V2.8M8.5 8h7" />
    </>
  ),
  // Vanilla pods
  vanilla: (
    <>
      <path d="M5.5 21c.5-1 1-1.6 1.6-2.5C10 14 13 8.5 14.5 3c1 .2 1.3.8 1 1.8C14 10.5 11 16 7.5 20.5c-.7.8-1.4 1-2 .5z" />
      <path d="M11 21.5c3.2-4.2 5.8-9.3 7.2-15 .9.3 1.2.9.9 1.9-1.3 5-3.5 9.5-6.3 13.3-.6.7-1.3.6-1.8-.2z" />
      <path d="M8.5 12l6.5 2.5" />
    </>
  ),
  // Cacao pod
  cocoa: (
    <>
      <path d="M12 2.5c4 3 5.8 6.3 5.8 9.5S16 18.5 12 21.5C8 18.5 6.2 15.2 6.2 12S8 5.5 12 2.5z" />
      <path d="M12 2.5v19M9.3 5.2c-1.2 4.3-1.2 9.3 0 13.6M14.7 5.2c1.2 4.3 1.2 9.3 0 13.6" />
    </>
  ),
  // Flame
  smokyRoasty: (
    <>
      <path d="M12 21.5c-3.4 0-6.2-2.6-6.2-6.2 0-3.2 2.2-4.7 3.2-7.3.5 2 1.5 3 2.5 3.5C11 8 12.2 5 14.7 2.8c0 3.7 3.5 5.7 3.5 12.5 0 3.6-2.8 6.2-6.2 6.2z" />
      <path d="M12 21.5c-1.5 0-2.7-1.2-2.7-2.8 0-1.7 1.4-2.5 2.7-4.3 1.3 1.8 2.7 2.6 2.7 4.3 0 1.6-1.2 2.8-2.7 2.8z" />
    </>
  ),
};

interface Props {
  flavor: FlavorKey;
  size?: number;
  className?: string;
  title?: string;
}

const FlavorIcon: React.FC<Props> = ({ flavor, size = 18, className, title }) => (
  <svg
    className={`ficon ${className || ''}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    role={title ? 'img' : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
  >
    {title && <title>{title}</title>}
    {FLAVOR_ICONS[flavor]}
  </svg>
);

export default FlavorIcon;
