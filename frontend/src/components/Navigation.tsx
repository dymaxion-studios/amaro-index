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

  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="brand">
          <Mark className="brand-mark" />
          Amaro Index
        </Link>
        <nav className="nav-links" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
          {isAuthenticated && <NavLink to="/dashboard">My tastings</NavLink>}
        </nav>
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
    </header>
  );
};

export default Navigation;
