import React, { useState, useEffect } from 'react';
import { locationsAPI } from '../services/api';
import type { Location } from '../types/index';

const ExploreLocations: React.FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const data = await locationsAPI.getAll();
      setLocations(data);
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Locations</h1>
      <p>Total: {locations.length}</p>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f0f0f0' }}>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Country</th>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Region</th>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>City</th>
          </tr>
        </thead>
        <tbody>
          {locations.map((location) => (
            <tr key={location.id}>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>{location.country}</td>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>{location.region || '-'}</td>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>{location.city || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExploreLocations;
