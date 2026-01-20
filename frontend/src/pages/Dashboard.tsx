import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userTastingsAPI } from '../services/api';
import type { UserTastingHistory } from '../types/index';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [tastings, setTastings] = useState<UserTastingHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTastings();
  }, []);

  const fetchTastings = async () => {
    try {
      const data = await userTastingsAPI.getMyTastings();
      setTastings(data);
    } catch (error) {
      console.error('Failed to fetch tastings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>My Tasting History</h1>
      <p>Welcome back, {user?.name}!</p>

      {tastings.length === 0 ? (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', border: '1px solid #ddd' }}>
          <p>You haven't tasted any amaros yet.</p>
          <Link to="/">Browse amaros to get started</Link>
        </div>
      ) : (
        <>
          <p style={{ marginTop: '20px', marginBottom: '20px' }}>
            You have tasted {tastings.length} amaro{tastings.length !== 1 ? 's' : ''}
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f0f0f0' }}>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Name</th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Rating</th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Personal Notes</th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Tasted On</th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tastings.map((tasting) => (
                <tr key={tasting.id}>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    <Link to={`/amaros/${tasting.amaroId}`} style={{ color: '#007bff', textDecoration: 'none' }}>
                      {tasting.amaro.name}
                    </Link>
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {tasting.rating ? `${tasting.rating}/5` : 'Not rated'}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {tasting.personalNotes || 'No notes'}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {new Date(tasting.tastedAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    <Link to={`/amaros/${tasting.amaroId}`}>View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default Dashboard;
