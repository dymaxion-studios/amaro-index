import React from 'react';
import { Link } from 'react-router-dom';

const Out: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a className="link" href={href} target="_blank" rel="noopener noreferrer">{children} ↗</a>
);

const About: React.FC = () => (
  <div className="rise about">
    <header className="page-head">
      <p className="kicker">About</p>
      <h1>About this catalog</h1>
      <p className="lede">
        Amaro Index is a searchable catalog of amari and other bitter liqueurs: their styles, flavor profiles, producers,
        regions, tasting notes, recipes and the bars that pour them.
      </p>
    </header>

    <div className="section-head"><h2>Where the data comes from</h2></div>
    <p>
      The catalog began as three spreadsheets kept by the amaro community on Reddit and published in the{' '}
      <Out href="https://www.reddit.com/r/Amaro/">r/Amaro</Out> wiki: one of bottles and tasting notes, one of style
      categories and their typical flavors, and one of producers and places. The bottles, flavor scores and most of the
      tasting notes here are that community's work. Each tasting note links back to the reviewer or page it was taken from.
    </p>
    <p>
      Recipes, new bottles and new tasting notes can be <Link className="link" to="/recipes#submit">sent in by anyone</Link>,
      and are checked before they are listed. The bars guide was compiled from each bar's own site and published coverage.
      Bottle histories are short summaries written from the sources listed under each one.
    </p>

    <div className="section-head"><h2>Other credits</h2></div>
    <ul className="about-list">
      <li>Bottle images come from each producer's or importer's site and are credited on the bottle's page.</li>
      <li>Italian regional boundaries: ISTAT via <Out href="https://github.com/openpolis/geojson-italy">openpolis</Out>, CC-BY.</li>
      <li>World and United States map shapes: Natural Earth and the US Census Bureau, via the world-atlas and us-atlas packages.</li>
      <li>Bar locations were looked up with <Out href="https://www.openstreetmap.org/copyright">OpenStreetMap</Out> data.</li>
    </ul>

    <div className="section-head"><h2>Who made it</h2></div>
    <p>
      Built by <Out href="https://jackhulbert.com">Jack Hulbert</Out>. The code is open:{' '}
      <Out href="https://github.com/dymaxion-studios/amaro-index">source on GitHub</Out>. Corrections are welcome as issues there.
    </p>
  </div>
);

export default About;
