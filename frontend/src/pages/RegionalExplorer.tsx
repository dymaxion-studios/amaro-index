import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { amarosAPI, locationsAPI } from '../services/api';
import type { Amaro, Location } from '../types/index';

interface RegionStats {
  country: string;
  count: number;
  styles: { [key: string]: number };
  regions: string[];
}

const RegionalExplorer: React.FC = () => {
  const [amaros, setAmaros] = useState<Amaro[]>([]);
  const [regionStats, setRegionStats] = useState<RegionStats[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [countryAmaros, setCountryAmaros] = useState<Amaro[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      filterAmarosByCountry(selectedCountry);
    }
  }, [selectedCountry, amaros]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await amarosAPI.getAll({ limit: 1000 });
      setAmaros(response.data);
      calculateRegionStats(response.data);

      if (response.data.length > 0) {
        const firstCountry = response.data[0].locations?.[0]?.location.country;
        if (firstCountry) {
          setSelectedCountry(firstCountry);
        }
      }
    } catch (error) {
      console.error('Failed to fetch amaros:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateRegionStats = (amarosData: Amaro[]) => {
    const statsMap: { [key: string]: RegionStats } = {};

    amarosData.forEach(amaro => {
      const country = amaro.locations?.[0]?.location.country;
      const region = amaro.locations?.[0]?.location.region;
      const style = amaro.style?.name || 'Unknown';

      if (country) {
        if (!statsMap[country]) {
          statsMap[country] = {
            country,
            count: 0,
            styles: {},
            regions: [],
          };
        }

        statsMap[country].count++;
        statsMap[country].styles[style] = (statsMap[country].styles[style] || 0) + 1;

        if (region && !statsMap[country].regions.includes(region)) {
          statsMap[country].regions.push(region);
        }
      }
    });

    const stats = Object.values(statsMap).sort((a, b) => b.count - a.count);
    setRegionStats(stats);
  };

  const filterAmarosByCountry = (country: string) => {
    const filtered = amaros.filter(
      amaro => amaro.locations?.[0]?.location.country === country
    );
    setCountryAmaros(filtered);
  };

  const getTopStyles = (styles: { [key: string]: number }, limit: number = 3) => {
    return Object.entries(styles)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([style, count]) => `${style} (${count})`)
      .join(', ');
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Regional Explorer</h1>
      <p>Explore amaros by their country and region of origin</p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '20px',
        marginTop: '20px',
      }}>
        <div style={{
          backgroundColor: '#f8f9fa',
          padding: '20px',
          border: '1px solid #ddd',
          borderRadius: '4px',
          height: 'fit-content',
        }}>
          <h3 style={{ marginTop: 0 }}>Countries ({regionStats.length})</h3>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            Select a country to view details
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {regionStats.map(stat => (
              <button
                key={stat.country}
                onClick={() => setSelectedCountry(stat.country)}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  backgroundColor: selectedCountry === stat.country ? '#007bff' : 'white',
                  color: selectedCountry === stat.country ? 'white' : 'black',
                  border: '1px solid #ddd',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (selectedCountry !== stat.country) {
                    e.currentTarget.style.backgroundColor = '#e9ecef';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedCountry !== stat.country) {
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                  {stat.country}
                </div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>
                  {stat.count} amaro{stat.count !== 1 ? 's' : ''}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          {selectedCountry && (
            <>
              <div style={{
                backgroundColor: 'white',
                padding: '25px',
                marginBottom: '20px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}>
                <h2 style={{ marginTop: 0 }}>{selectedCountry}</h2>

                {(() => {
                  const stats = regionStats.find(s => s.country === selectedCountry);
                  return stats ? (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                        <div>
                          <div style={{
                            fontSize: '36px',
                            fontWeight: 'bold',
                            color: '#007bff',
                          }}>
                            {stats.count}
                          </div>
                          <div style={{ color: '#666', marginTop: '5px' }}>
                            Total Amaros
                          </div>
                        </div>

                        <div>
                          <div style={{
                            fontSize: '36px',
                            fontWeight: 'bold',
                            color: '#28a745',
                          }}>
                            {Object.keys(stats.styles).length}
                          </div>
                          <div style={{ color: '#666', marginTop: '5px' }}>
                            Different Styles
                          </div>
                        </div>
                      </div>

                      {stats.regions.length > 0 && (
                        <div style={{ marginTop: '20px' }}>
                          <strong>Regions:</strong>
                          <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {stats.regions.map(region => (
                              <span
                                key={region}
                                style={{
                                  padding: '6px 12px',
                                  backgroundColor: '#e7f5ff',
                                  border: '1px solid #007bff',
                                  borderRadius: '12px',
                                  fontSize: '14px',
                                }}
                              >
                                {region}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div style={{ marginTop: '20px' }}>
                        <strong>Top Styles:</strong>
                        <p style={{ marginTop: '8px' }}>{getTopStyles(stats.styles, 5)}</p>
                      </div>
                    </>
                  ) : null;
                })()}
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '25px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}>
                <h3 style={{ marginTop: 0 }}>
                  Amaros from {selectedCountry} ({countryAmaros.length})
                </h3>

                {countryAmaros.length === 0 ? (
                  <p>No amaros found from this country.</p>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f0f0f0' }}>
                        <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
                        <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Style</th>
                        <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Region</th>
                        <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>ABV</th>
                        <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Manufacturer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {countryAmaros.map(amaro => (
                        <tr key={amaro.id}>
                          <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                            <Link to={`/amaros/${amaro.id}`}>{amaro.name}</Link>
                          </td>
                          <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                            {amaro.style?.name || '-'}
                          </td>
                          <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                            {amaro.locations?.[0]?.location.region || '-'}
                          </td>
                          <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                            {amaro.abv ? `${amaro.abv}%` : '-'}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegionalExplorer;
