import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { READ_ONLY } from '../services/api';

const Navigation: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [showExplore, setShowExplore] = useState(false);

  return (
    <nav style={{
      backgroundColor: '#333',
      padding: '15px 20px',
      marginBottom: '0',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px', fontWeight: 'bold' }}>
            Amaro Index
          </Link>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Browse</Link>
          <Link to="/search" style={{ color: 'white', textDecoration: 'none' }}>Advanced Search</Link>

          <div
            style={{ position: 'relative', display: 'inline-block' }}
            onMouseEnter={() => setShowExplore(true)}
            onMouseLeave={() => setShowExplore(false)}
          >
            <span style={{ color: 'white', cursor: 'pointer' }}>Explore</span>
            {showExplore && (
              <div style={{
                position: 'absolute',
                backgroundColor: '#444',
                minWidth: '160px',
                zIndex: 1,
                top: '100%',
                left: 0,
              }}
              >
              <Link to="/explore/flavors" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Flavor Profiles
              </Link>
              <Link to="/explore/style-deep-dive" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Style Deep Dive
              </Link>
              <Link to="/explore/tasting-notes" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Tasting Notes
              </Link>
              <Link to="/explore/regions" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Regional Explorer
              </Link>
              <Link to="/explore/manufacturers" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Manufacturers
              </Link>
              <Link to="/explore/locations" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Locations
              </Link>
              <Link to="/explore/styles" style={{ color: 'white', padding: '12px 16px', textDecoration: 'none', display: 'block' }}>
                Style Categories
              </Link>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none' }}>
                My Tastings
              </Link>
              <span style={{ color: 'white' }}>Hello, {user?.name}</span>
              <button
                onClick={logout}
                style={{
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                }}
              >
                Logout
              </button>
            </>
          ) : READ_ONLY ? null : (
            <>
              <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
              <Link to="/signup" style={{ color: 'white', textDecoration: 'none' }}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
