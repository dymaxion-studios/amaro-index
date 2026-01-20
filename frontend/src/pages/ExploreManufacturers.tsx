import React, { useState, useEffect } from 'react';
import { manufacturersAPI } from '../services/api';
import type { Manufacturer } from '../types/index';

const ExploreManufacturers: React.FC = () => {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchManufacturers();
  }, []);

  const fetchManufacturers = async () => {
    try {
      const data = await manufacturersAPI.getAll();
      setManufacturers(data);
    } catch (error) {
      console.error('Failed to fetch manufacturers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Manufacturers</h1>
      <p>Total: {manufacturers.length}</p>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f0f0f0' }}>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Website</th>
          </tr>
        </thead>
        <tbody>
          {manufacturers.map((manufacturer) => (
            <tr key={manufacturer.id}>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>{manufacturer.name}</td>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                {manufacturer.website ? (
                  <a href={manufacturer.website} target="_blank" rel="noopener noreferrer">
                    {manufacturer.website}
                  </a>
                ) : (
                  '-'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExploreManufacturers;
