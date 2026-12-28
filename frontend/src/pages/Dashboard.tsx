import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userTastingsAPI } from '../services/api';
import type { UserTastingHistory } from '../types/index';
import { useAuth } from '../context/AuthContext';
import { Empty, Loading } from '../components/States';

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

  if (loading) return <Loading />;

  return (
    <div className="rise">
      <header className="page-head">
        <p className="kicker">My tastings</p>
        <h1>{user?.name ? `${user.name}'s shelf.` : 'Your shelf.'}</h1>
        <p className="lede">
          {tastings.length === 0
            ? 'Nothing logged yet.'
            : `${tastings.length} ${tastings.length === 1 ? 'bottle' : 'bottles'} tasted so far.`}
        </p>
      </header>

      {tastings.length === 0 ? (
        <Empty title="An empty shelf.">
          <Link to="/" className="link">Browse the catalog to get started</Link>
        </Empty>
      ) : (
        <div className="table-scroll">
          <table className="rank">
            <thead>
              <tr>
                <th>Bottle</th>
                <th>Rating</th>
                <th>Notes</th>
                <th>Tasted</th>
              </tr>
            </thead>
            <tbody>
              {tastings.map((tasting) => (
                <tr key={tasting.id}>
                  <td className="name">
                    <Link to={`/amaros/${tasting.amaroId}`}>{tasting.amaro.name}</Link>
                  </td>
                  <td className="score">{tasting.rating ? `${tasting.rating}/5` : <span className="muted">–</span>}</td>
                  <td>{tasting.personalNotes || <span className="muted">No notes</span>}</td>
                  <td className="n" style={{ width: 'auto' }}>{new Date(tasting.tastedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
