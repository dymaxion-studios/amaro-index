import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { amarosAPI } from '../services/api';
import type { Amaro } from '../types/index';

const BrowseAmaros: React.FC = () => {
  const [amaros, setAmaros] = useState<Amaro[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 50;

  useEffect(() => {
    fetchAmaros();
  }, [page, search]);

  const fetchAmaros = async () => {
    setLoading(true);
    try {
      const response = await amarosAPI.getAll({
        page,
        limit,
        search: search || undefined,
      });
      setAmaros(response.data);
      setTotalPages(response.pagination.totalPages);
    } catch (error) {
      console.error('Failed to fetch amaros:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchAmaros();
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Browse Amaros</h1>

      <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '8px', width: '300px', marginRight: '10px' }}
        />
        <button type="submit" style={{ padding: '8px 20px' }}>Search</button>
      </form>

      {loading ? (
        <p>Loading...</p>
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
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {amaros.map((amaro) => (
                <tr key={amaro.id}>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    <Link to={`/amaros/${amaro.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>
                      {amaro.name}
                    </Link>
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
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    <Link to={`/amaros/${amaro.id}`}>View Details</Link>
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
    </div>
  );
};

export default BrowseAmaros;
