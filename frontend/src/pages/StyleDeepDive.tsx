import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { styleCategoriesAPI, amarosAPI } from '../services/api';
import type { StyleCategory, Amaro } from '../types/index';

const StyleDeepDive: React.FC = () => {
  const [styles, setStyles] = useState<StyleCategory[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<StyleCategory | null>(null);
  const [styleAmaros, setStyleAmaros] = useState<Amaro[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStyles();
  }, []);

  useEffect(() => {
    if (selectedStyle) {
      fetchStyleAmaros(selectedStyle.name);
    }
  }, [selectedStyle]);

  const fetchStyles = async () => {
    setLoading(true);
    try {
      const data = await styleCategoriesAPI.getAll();
      setStyles(data);
      if (data.length > 0) {
        setSelectedStyle(data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch styles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStyleAmaros = async (styleName: string) => {
    try {
      const response = await amarosAPI.getAll({
        style: styleName,
        limit: 100,
      });
      setStyleAmaros(response.data);
    } catch (error) {
      console.error('Failed to fetch amaros for style:', error);
    }
  };

  const getIntensityColor = (intensity: string) => {
    switch (intensity.toLowerCase()) {
      case 'strong':
        return '#28a745';
      case 'moderate':
        return '#ffc107';
      case 'low':
        return '#6c757d';
      default:
        return '#e0e0e0';
    }
  };

  const getIntensityBadge = (intensity: string) => {
    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        backgroundColor: getIntensityColor(intensity),
        color: 'white',
        fontWeight: 'bold',
        fontSize: '12px',
        textTransform: 'uppercase',
      }}>
        {intensity}
      </span>
    );
  };

  const groupedIntensities = selectedStyle?.flavorIntensities?.reduce((acc, fi) => {
    if (!acc[fi.intensity]) {
      acc[fi.intensity] = [];
    }
    acc[fi.intensity].push(fi.flavorDescriptor.name);
    return acc;
  }, {} as Record<string, string[]>);

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Style Category Deep Dive</h1>
      <p>Explore amaro styles and their characteristic flavor profiles</p>

      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '20px',
        marginBottom: '20px',
        marginTop: '20px',
        border: '1px solid #ddd'
      }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
          Select Style Category:
        </label>
        <select
          value={selectedStyle?.id || ''}
          onChange={(e) => {
            const style = styles.find(s => s.id === e.target.value);
            setSelectedStyle(style || null);
          }}
          style={{ padding: '10px', fontSize: '16px', width: '100%', maxWidth: '400px' }}
        >
          {styles.map(style => (
            <option key={style.id} value={style.id}>
              {style.name}
            </option>
          ))}
        </select>
      </div>

      {selectedStyle && (
        <div>
          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            marginBottom: '25px',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}>
            <h2 style={{ marginTop: 0 }}>{selectedStyle.name}</h2>

            {selectedStyle.description && (
              <p style={{ fontSize: '16px', lineHeight: '1.6' }}>
                {selectedStyle.description}
              </p>
            )}

            {selectedStyle.colorDescription && (
              <p style={{ marginTop: '15px' }}>
                <strong>Color:</strong> {selectedStyle.colorDescription}
              </p>
            )}

            {selectedStyle.examples && (
              <p style={{ marginTop: '10px' }}>
                <strong>Classic Examples:</strong> {selectedStyle.examples}
              </p>
            )}
          </div>

          {selectedStyle.flavorIntensities && selectedStyle.flavorIntensities.length > 0 && (
            <div style={{
              backgroundColor: 'white',
              padding: '25px',
              marginBottom: '25px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}>
              <h3 style={{ marginTop: 0 }}>Flavor Profile Matrix</h3>
              <p style={{ color: '#666', marginBottom: '20px' }}>
                Characteristic flavor intensities for this style category
              </p>

              {groupedIntensities && (
                <div>
                  {groupedIntensities['Strong'] && groupedIntensities['Strong'].length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ marginBottom: '10px' }}>
                        {getIntensityBadge('Strong')}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {groupedIntensities['Strong'].map(flavor => (
                          <span key={flavor} style={{
                            padding: '8px 16px',
                            backgroundColor: '#e7f5e7',
                            border: '1px solid #28a745',
                            borderRadius: '4px',
                          }}>
                            {flavor}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {groupedIntensities['Moderate'] && groupedIntensities['Moderate'].length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ marginBottom: '10px' }}>
                        {getIntensityBadge('Moderate')}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {groupedIntensities['Moderate'].map(flavor => (
                          <span key={flavor} style={{
                            padding: '8px 16px',
                            backgroundColor: '#fff9e6',
                            border: '1px solid #ffc107',
                            borderRadius: '4px',
                          }}>
                            {flavor}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {groupedIntensities['Low'] && groupedIntensities['Low'].length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ marginBottom: '10px' }}>
                        {getIntensityBadge('Low')}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {groupedIntensities['Low'].map(flavor => (
                          <span key={flavor} style={{
                            padding: '8px 16px',
                            backgroundColor: '#f0f0f0',
                            border: '1px solid #6c757d',
                            borderRadius: '4px',
                          }}>
                            {flavor}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}>
            <h3 style={{ marginTop: 0 }}>Amaros in this Category ({styleAmaros.length})</h3>

            {styleAmaros.length === 0 ? (
              <p>No amaros found in this category.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f0f0f0' }}>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>ABV</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Country</th>
                    <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Manufacturer</th>
                  </tr>
                </thead>
                <tbody>
                  {styleAmaros.map(amaro => (
                    <tr key={amaro.id}>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        <Link to={`/amaros/${amaro.id}`}>{amaro.name}</Link>
                      </td>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {amaro.abv ? `${amaro.abv}%` : '-'}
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
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StyleDeepDive;
