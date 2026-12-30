import React, { useEffect, useState } from 'react';

export interface History {
  history: string;
  curios: string[];
  sources: { title: string; url: string }[];
}

// Loaded on first use so the histories stay out of the main bundle.
let cache: Promise<Record<string, History>> | null = null;
const load = () => (cache ||= import('../data/histories.json').then((m) => m.default as Record<string, History>));

/** History of one bottle: a short summary, a few odd facts and the pages it was written from. */
const BottleHistory: React.FC<{ name: string }> = ({ name }) => {
  const [entry, setEntry] = useState<History | null>(null);

  useEffect(() => {
    let live = true;
    setEntry(null);
    load().then((all) => live && setEntry(all[name] || null));
    return () => {
      live = false;
    };
  }, [name]);

  if (!entry) return null;

  return (
    <>
      <div className="section-head">
        <h2>History</h2>
      </div>
      <div className="history">
        <div className="history-text">
          {entry.history.split('\n\n').map((p, i) => (
            <p key={i} className={i === 0 ? 'lede' : undefined}>{p}</p>
          ))}
          {entry.sources.length > 0 && (
            <p className="history-sources">
              Sources:{' '}
              {entry.sources.map((s, i) => (
                <React.Fragment key={s.url}>
                  {i > 0 && ' · '}
                  <a className="link" href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗</a>
                </React.Fragment>
              ))}
            </p>
          )}
        </div>
        {entry.curios.length > 0 && (
          <aside className="curios">
            <h3>Curiosities</h3>
            <ul>
              {entry.curios.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  );
};

export default BottleHistory;
