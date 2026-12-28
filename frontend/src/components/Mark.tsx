import React from 'react';

/** The Amaro Index mark: a small flavor wheel. */
const Mark: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <polygon points="16,3 24,10 27,19 18,26 8,23 6,12" fill="#d9431e" fillOpacity="0.16" stroke="#d9431e" strokeWidth="1.2" strokeLinejoin="round" />
    <circle cx="16" cy="3" r="2.2" fill="#d9431e" />
    <circle cx="24" cy="10" r="2.2" fill="#f0a202" />
    <circle cx="27" cy="19" r="2.2" fill="#5b21b6" />
    <circle cx="18" cy="26" r="2.2" fill="#c0569a" />
    <circle cx="8" cy="23" r="2.2" fill="#2d5f4d" />
    <circle cx="6" cy="12" r="2.2" fill="#3f8fb5" />
  </svg>
);

export default Mark;
