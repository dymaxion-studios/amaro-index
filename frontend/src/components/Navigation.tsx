import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { READ_ONLY } from '../services/api';
import Mark from './Mark';

const links = [
  { to: '/', label: 'Catalog', end: true },
  { to: '/explore/flavors', label: 'Flavors' },
  { to: '/explore/styles', label: 'Styles' },
  { to: '/explore/regions', label: 'Regions' },
  { to: '/explore/tasting-notes', label: 'Notes' },
  { to: '/explore/producers', label: 'Producers' },
];

const Navigation: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const today = new Date();

  return (
    <header className="nav">
      <div className="wrap mast">
        <div className="mast-date">
          <b>{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</b>
          All the bitter that's fit to pour
        </div>
        <Link to="/" className="brand">
          <Mark className="brand-mark" />
          Amaro Index
        </Link>
        <div className="mast-side">
          {isAuthenticated ? (
            <div className="nav-user">
              <span className="muted">{user?.name}</span>
              <button className="btn ghost small" onClick={logout}>
                Log out
              </button>
            </div>
          ) : READ_ONLY ? null : (
            <div className="nav-user">
              <Link to="/login" className="btn ghost small">
                Log in
              </Link>
              <Link to="/signup" className="btn small">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
      <div className="wrap">
        <nav className="nav-in nav-links" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
          {isAuthenticated && <NavLink to="/dashboard">My tastings</NavLink>}
        </nav>
      </div>
    </header>
  );
};

export default Navigation;
