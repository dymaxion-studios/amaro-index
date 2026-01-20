import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { amarosAPI } from '../services/api';
import type { Amaro } from '../types/index';

type FlavorKey = keyof Omit<Required<Amaro>['flavorProfile'], 'id' | 'amaroId' | 'body' | 'balance' | 'linger'>;

const FlavorExplorer: React.FC = () => {
  const [amaros, setAmaros] = useState<Amaro[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFlavors, setSelectedFlavors] = useState<FlavorKey[]>(['bitterness']);

  const flavorOptions = [
    { value: 'bitterness', label: 'Bitterness' },
    { value: 'sweetness', label: 'Sweetness' },
    { value: 'citrus', label: 'Citrus' },
    { value: 'darkFruit', label: 'Dark Fruit' },
    { value: 'warmSpices', label: 'Warm Spices' },
    { value: 'mint', label: 'Mint' },
    { value: 'menthol', label: 'Menthol' },
    { value: 'herbalGrassy', label: 'Herbal/Grassy' },
    { value: 'woodResin', label: 'Wood/Resin' },
    { value: 'floral', label: 'Floral' },
    { value: 'vegetal', label: 'Vegetal' },
    { value: 'nutty', label: 'Nutty' },
    { value: 'vanilla', label: 'Vanilla' },
    { value: 'cocoa', label: 'Cocoa' },
    { value: 'smokyRoasty', label: 'Smoky/Roasty' },
  ];

  useEffect(() => {
    fetchAmaros();
  }, []);

  const fetchAmaros = async () => {
    setLoading(true);
    try {
      const response = await amarosAPI.getAll({ limit: 1000 });
      setAmaros(response.data);
    } catch (error) {
      console.error('Failed to fetch amaros:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFlavor = (flavor: FlavorKey) => {
    if (selectedFlavors.includes(flavor)) {
      // Don't allow deselecting if it's the only one selected
      if (selectedFlavors.length === 1) return;
      setSelectedFlavors(selectedFlavors.filter(f => f !== flavor));
    } else {
      setSelectedFlavors([...selectedFlavors, flavor]);
    }
  };

  const calculateAverageScore = (amaro: Amaro): number => {
    const scores = selectedFlavors
      .map(flavor => amaro.flavorProfile?.[flavor] as number || 0)
      .filter(score => score > 0);

    if (scores.length === 0) return 0;
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  };

  const sortedAmaros = [...amaros]
    .filter(a => a.flavorProfile && selectedFlavors.some(flavor =>
      a.flavorProfile?.[flavor] !== null && a.flavorProfile?.[flavor] !== undefined && a.flavorProfile?.[flavor] > 0
    ))
    .sort((a, b) => {
      return calculateAverageScore(b) - calculateAverageScore(a);
    });

  const getFlavorBar = (value: number | undefined) => {
    if (!value) return null;
    const percentage = (value / 10) * 100;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '200px',
          height: '20px',
          backgroundColor: '#e0e0e0',
          borderRadius: '3px',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${percentage}%`,
            height: '100%',
            backgroundColor: value >= 7 ? '#28a745' : value >= 4 ? '#ffc107' : '#6c757d',
            transition: 'width 0.3s ease',
          }} />
        </div>
        <span style={{ fontWeight: 'bold', minWidth: '30px' }}>{value}/10</span>
      </div>
    );
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Flavor Profile Explorer</h1>
      <p>Explore amaros by their dominant flavor characteristics</p>

      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '20px',
        marginBottom: '20px',
        marginTop: '20px',
        border: '1px solid #ddd'
      }}>
        <label style={{ display: 'block', marginBottom: '15px', fontWeight: 'bold' }}>
          Select Flavor Characteristics (multi-select):
        </label>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '10px'
        }}>
          {flavorOptions.map(option => (
            <label
              key={option.value}
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '5px',
                backgroundColor: selectedFlavors.includes(option.value as FlavorKey) ? '#e3f2fd' : 'transparent',
                borderRadius: '4px',
              }}
            >
              <input
                type="checkbox"
                checked={selectedFlavors.includes(option.value as FlavorKey)}
                onChange={() => toggleFlavor(option.value as FlavorKey)}
                style={{ marginRight: '8px', cursor: 'pointer' }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <p style={{ marginBottom: '20px' }}>
        Showing {sortedAmaros.length} amaros ranked by average score across{' '}
        <strong>{selectedFlavors.length} selected flavor{selectedFlavors.length !== 1 ? 's' : ''}</strong>
        {selectedFlavors.length > 1 && (
          <span> ({selectedFlavors.map(f => flavorOptions.find(o => o.value === f)?.label).join(', ')})</span>
        )}
      </p>

      {sortedAmaros.length === 0 ? (
        <p>No amaros found with flavor profile data for this characteristic.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f0f0f0' }}>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Rank</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Style</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Country</th>
              <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Avg Score</th>
              {selectedFlavors.map(flavor => (
                <th key={flavor} style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>
                  {flavorOptions.find(f => f.value === flavor)?.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedAmaros.map((amaro, index) => (
              <tr key={amaro.id}>
                <td style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>
                  {index + 1}
                </td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                  <Link to={`/amaros/${amaro.id}`}>{amaro.name}</Link>
                </td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                  {amaro.style?.name || '-'}
                </td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                  {amaro.locations?.[0]?.location.country || '-'}
                </td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                  <strong>{calculateAverageScore(amaro).toFixed(1)}/10</strong>
                </td>
                {selectedFlavors.map(flavor => (
                  <td key={flavor} style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {getFlavorBar(amaro.flavorProfile?.[flavor] as number)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FlavorExplorer;
