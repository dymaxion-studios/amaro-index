import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { amarosAPI, userTastingsAPI } from '../services/api';
import type { Amaro, UserTastingHistory } from '../types/index';
import { useAuth } from '../context/AuthContext';

const AmaroDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [amaro, setAmaro] = useState<Amaro | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasting, setTasting] = useState<UserTastingHistory | null>(null);
  const [showAddNote, setShowAddNote] = useState(false);
  const [personalNotes, setPersonalNotes] = useState('');
  const [rating, setRating] = useState<number>(0);

  useEffect(() => {
    if (id) {
      fetchAmaro();
      if (isAuthenticated) {
        checkTasted();
      }
    }
  }, [id, isAuthenticated]);

  const fetchAmaro = async () => {
    try {
      const data = await amarosAPI.getById(id!);
      setAmaro(data);
    } catch (error) {
      console.error('Failed to fetch amaro:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkTasted = async () => {
    try {
      const result = await userTastingsAPI.checkTasted(id!);
      if (result.tasted && result.tasting) {
        setTasting(result.tasting);
        setPersonalNotes(result.tasting.personalNotes || '');
        setRating(result.tasting.rating || 0);
      }
    } catch (error) {
      console.error('Failed to check tasting:', error);
    }
  };

  const handleAddTasting = async () => {
    try {
      const newTasting = await userTastingsAPI.addTasting(id!, personalNotes, rating || undefined);
      setTasting(newTasting);
      setShowAddNote(false);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add tasting');
    }
  };

  const handleUpdateTasting = async () => {
    if (!tasting) return;
    try {
      const updated = await userTastingsAPI.updateTasting(tasting.id, personalNotes, rating || undefined);
      setTasting(updated);
      setShowAddNote(false);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update tasting');
    }
  };

  const handleRemoveTasting = async () => {
    if (!tasting || !confirm('Remove this from your tasting history?')) return;
    try {
      await userTastingsAPI.removeTasting(tasting.id);
      setTasting(null);
      setPersonalNotes('');
      setRating(0);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to remove tasting');
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;
  if (!amaro) return <div style={{ padding: '20px' }}>Amaro not found</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <Link to="/" style={{ marginBottom: '20px', display: 'inline-block' }}>Back to Browse</Link>

      <h1>{amaro.name}</h1>

      {isAuthenticated && (
        <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', border: '1px solid #ddd' }}>
          {!tasting ? (
            !showAddNote ? (
              <button onClick={() => setShowAddNote(true)} style={{ padding: '10px 20px' }}>
                Mark as Tasted
              </button>
            ) : (
              <div>
                <h3>Add to Your Tasting History</h3>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Rating (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={rating || ''}
                    onChange={(e) => setRating(parseInt(e.target.value) || 0)}
                    style={{ padding: '5px', width: '100px' }}
                  />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Personal Notes</label>
                  <textarea
                    value={personalNotes}
                    onChange={(e) => setPersonalNotes(e.target.value)}
                    rows={4}
                    style={{ width: '100%', padding: '8px' }}
                  />
                </div>
                <button onClick={handleAddTasting} style={{ padding: '10px 20px', marginRight: '10px' }}>
                  Save
                </button>
                <button onClick={() => setShowAddNote(false)} style={{ padding: '10px 20px' }}>
                  Cancel
                </button>
              </div>
            )
          ) : (
            <div>
              <h3>Your Tasting</h3>
              {!showAddNote ? (
                <>
                  <p>Rating: {tasting.rating || 'Not rated'}</p>
                  <p>Notes: {tasting.personalNotes || 'No notes'}</p>
                  <button onClick={() => setShowAddNote(true)} style={{ padding: '8px 16px', marginRight: '10px' }}>
                    Edit
                  </button>
                  <button onClick={handleRemoveTasting} style={{ padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none' }}>
                    Remove
                  </button>
                </>
              ) : (
                <div>
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Rating (1-5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={rating || ''}
                      onChange={(e) => setRating(parseInt(e.target.value) || 0)}
                      style={{ padding: '5px', width: '100px' }}
                    />
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Personal Notes</label>
                    <textarea
                      value={personalNotes}
                      onChange={(e) => setPersonalNotes(e.target.value)}
                      rows={4}
                      style={{ width: '100%', padding: '8px' }}
                    />
                  </div>
                  <button onClick={handleUpdateTasting} style={{ padding: '10px 20px', marginRight: '10px' }}>
                    Save
                  </button>
                  <button onClick={() => setShowAddNote(false)} style={{ padding: '10px 20px' }}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <h2>Details</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold' }}>ABV</td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>{amaro.abv ? `${amaro.abv}%` : 'N/A'}</td>
              </tr>
              <tr>
                <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold' }}>Style</td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>{amaro.style?.name || 'N/A'}</td>
              </tr>
              <tr>
                <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold' }}>Country</td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {amaro.locations?.map(l => l.location.country).join(', ') || 'N/A'}
                </td>
              </tr>
              <tr>
                <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold' }}>Manufacturer</td>
                <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                  {amaro.manufacturers?.map(m => m.manufacturer.name).join(', ') || 'N/A'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {amaro.flavorProfile && (
          <div>
            <h2>Flavor Profile</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {amaro.flavorProfile.bitterness !== null && amaro.flavorProfile.bitterness !== undefined && (
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>Bitterness</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{amaro.flavorProfile.bitterness}/4</td>
                  </tr>
                )}
                {amaro.flavorProfile.sweetness !== null && amaro.flavorProfile.sweetness !== undefined && (
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>Sweetness</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{amaro.flavorProfile.sweetness}/4</td>
                  </tr>
                )}
                {amaro.flavorProfile.citrus !== null && amaro.flavorProfile.citrus !== undefined && (
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>Citrus</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{amaro.flavorProfile.citrus}/4</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {amaro.tastingNotes && amaro.tastingNotes.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h2>Tasting Notes</h2>
          {amaro.tastingNotes.map(note => (
            <div key={note.id} style={{ marginBottom: '15px', padding: '15px', backgroundColor: '#f8f9fa', border: '1px solid #ddd' }}>
              {note.color && <p><strong>Color:</strong> {note.color}</p>}
              {note.nose && <p><strong>Nose:</strong> {note.nose}</p>}
              {note.taste && <p><strong>Taste:</strong> {note.taste}</p>}
              {note.aftertaste && <p><strong>Aftertaste:</strong> {note.aftertaste}</p>}
              {note.opinion && <p><strong>Opinion:</strong> {note.opinion}</p>}
              {note.reviewer && <p><em>- {note.reviewer.name}</em></p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AmaroDetail;
