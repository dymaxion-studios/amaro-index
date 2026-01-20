import React, { useState, useEffect } from 'react';
import { styleCategoriesAPI } from '../services/api';
import type { StyleCategory } from '../types/index';

const ExploreStyles: React.FC = () => {
  const [styles, setStyles] = useState<StyleCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStyles();
  }, []);

  const fetchStyles = async () => {
    try {
      const data = await styleCategoriesAPI.getAll();
      setStyles(data);
    } catch (error) {
      console.error('Failed to fetch styles:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Style Categories</h1>
      <p>Total: {styles.length}</p>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f0f0f0' }}>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Color Description</th>
            <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Examples</th>
          </tr>
        </thead>
        <tbody>
          {styles.map((style) => (
            <tr key={style.id}>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                <strong>{style.name}</strong>
              </td>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>{style.colorDescription || '-'}</td>
              <td style={{ padding: '10px', border: '1px solid #ddd' }}>{style.examples || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExploreStyles;
