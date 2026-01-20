import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { amarosAPI, styleCategoriesAPI, locationsAPI } from '../services/api';
import type { Amaro, StyleCategory, Location } from '../types/index';

const AdvancedSearch: React.FC = () => {
  const [amaros, setAmaros] = useState<Amaro[]>([]);
  const [allStyles, setAllStyles] = useState<StyleCategory[]>([]);
  const [allLocations, setAllLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter state
  const [searchName, setSearchName] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [minAbv, setMinAbv] = useState('');
  const [maxAbv, setMaxAbv] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    searchAmaros();
  }, [page]);

  const fetchFilters = async () => {
    try {
      const [styles, locations] = await Promise.all([
        styleCategoriesAPI.getAll(),
        locationsAPI.getAll(),
      ]);
      setAllStyles(styles);
      setAllLocations(locations);
    } catch (error) {
      console.error('Failed to fetch filters:', error);
    }
  };

  const searchAmaros = async () => {
    setLoading(true);
    try {
      const response = await amarosAPI.getAll({
        page,
        limit: 50,
        search: searchName || undefined,
        style: selectedStyle || undefined,
        country: selectedCountry || undefined,
      });

      // Client-side ABV filtering
      let filtered = response.data;
      if (minAbv) {
        filtered = filtered.filter(a => a.abv && a.abv >= parseFloat(minAbv));
      }
      if (maxAbv) {
        filtered = filtered.filter(a => a.abv && a.abv <= parseFloat(maxAbv));
      }

      setAmaros(filtered);
      setTotalPages(response.pagination.totalPages);
    } catch (error) {
      console.error('Failed to search amaros:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    searchAmaros();
  };

  const handleReset = () => {
    setSearchName('');
    setSelectedStyle('');
    setSelectedCountry('');
    setMinAbv('');
    setMaxAbv('');
    setPage(1);
  };

  const uniqueCountries = Array.from(
    new Set(allLocations.map(l => l.country))
  ).sort();

  return (
    <div style={{ padding: '20px' }}>
      <h1>Advanced Search</h1>

      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '20px',
        marginBottom: '20px',
        border: '1px solid #ddd'
      }}>
        <form onSubmit={handleSearch}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Name
              </label>
              <input
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Search by name..."
                style={{ width: '100%', padding: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Style Category
              </label>
              <select
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              >
                <option value="">All Styles</option>
                {allStyles.map(style => (
                  <option key={style.id} value={style.name}>{style.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              >
                <option value="">All Countries</option>
                {uniqueCountries.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Min ABV
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={minAbv}
                  onChange={(e) => setMinAbv(e.target.value)}
                  placeholder="Min"
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Max ABV
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={maxAbv}
                  onChange={(e) => setMaxAbv(e.target.value)}
                  placeholder="Max"
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none' }}>
              Search
            </button>
            <button type="button" onClick={handleReset} style={{ padding: '10px 20px' }}>
              Reset
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <p>Searching...</p>
      ) : (
        <>
          <p style={{ marginBottom: '15px' }}>
            Found {amaros.length} amaro{amaros.length !== 1 ? 's' : ''}
          </p>

          {amaros.length === 0 ? (
            <p>No amaros found matching your criteria. Try adjusting your filters.</p>
          ) : (
            <>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f0f0f0' }}>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>ABV</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Style</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Country</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Manufacturer</th>
                  </tr>
                </thead>
                <tbody>
                  {amaros.map((amaro) => (
                    <tr key={amaro.id}>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        <Link to={`/amaros/${amaro.id}`}>{amaro.name}</Link>
                      </td>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {amaro.abv ? `${amaro.abv}%` : '-'}
                      </td>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {amaro.style?.name || '-'}
                      </td>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {amaro.locations?.[0]?.location.country || '-'}
                      </td>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {amaro.manufacturers?.[0]?.manufacturer.name || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  style={{ padding: '8px 16px' }}
                >
                  Previous
                </button>
                <span>Page {page} of {totalPages}</span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  style={{ padding: '8px 16px' }}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default AdvancedSearch;
