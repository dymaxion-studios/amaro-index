import React from 'react';
import Mark from './Mark';

export const Loading: React.FC<{ label?: string }> = ({ label = 'Pouring' }) => (
  <div className="loading">
    <Mark />
    {label}
  </div>
);

export const Empty: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
  <div className="empty">
    <b>{title}</b>
    {children}
  </div>
);

export const SearchIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="9" cy="9" r="6" />
    <path d="M14 14l4 4" strokeLinecap="round" />
  </svg>
);
