import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { amarosAPI } from '../services/api';
import type { Amaro, TastingNote } from '../types/index';

interface TastingNoteWithAmaro extends TastingNote {
  amaroName: string;
  amaroId: string;
}

const TastingNotesBrowser: React.FC = () => {
  const [tastingNotes, setTastingNotes] = useState<TastingNoteWithAmaro[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<TastingNoteWithAmaro[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReviewer, setSelectedReviewer] = useState('');
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  useEffect(() => {
    fetchTastingNotes();
  }, []);

  useEffect(() => {
    filterNotes();
  }, [searchTerm, selectedReviewer, tastingNotes]);

  const fetchTastingNotes = async () => {
    setLoading(true);
    try {
      const response = await amarosAPI.getAll({ limit: 1000 });
      const allNotes: TastingNoteWithAmaro[] = [];

      response.data.forEach(amaro => {
        if (amaro.tastingNotes) {
          amaro.tastingNotes.forEach(note => {
            allNotes.push({
              ...note,
              amaroName: amaro.name,
              amaroId: amaro.id,
            });
          });
        }
      });

      setTastingNotes(allNotes);
    } catch (error) {
      console.error('Failed to fetch tasting notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterNotes = () => {
    let filtered = [...tastingNotes];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(note =>
        note.amaroName.toLowerCase().includes(term) ||
        note.reviewer?.name.toLowerCase().includes(term) ||
        note.nose?.toLowerCase().includes(term) ||
        note.taste?.toLowerCase().includes(term) ||
        note.opinion?.toLowerCase().includes(term)
      );
    }

    if (selectedReviewer) {
      filtered = filtered.filter(note => note.reviewer?.name === selectedReviewer);
    }

    setFilteredNotes(filtered);
  };

  const uniqueReviewers = Array.from(
    new Set(tastingNotes.map(note => note.reviewer?.name).filter(Boolean))
  ).sort();

  const toggleExpand = (noteId: string) => {
    setExpandedNoteId(expandedNoteId === noteId ? null : noteId);
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Tasting Notes Browser</h1>
      <p>Explore community tasting notes from various reviewers</p>

      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '20px',
        marginBottom: '20px',
        marginTop: '20px',
        border: '1px solid #ddd'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Search Notes
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by amaro name, reviewer, or tasting note content..."
              style={{ width: '100%', padding: '8px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Filter by Reviewer
            </label>
            <select
              value={selectedReviewer}
              onChange={(e) => setSelectedReviewer(e.target.value)}
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="">All Reviewers</option>
              {uniqueReviewers.map(reviewer => (
                <option key={reviewer} value={reviewer}>{reviewer}</option>
              ))}
            </select>
          </div>
        </div>

        {(searchTerm || selectedReviewer) && (
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedReviewer('');
            }}
            style={{
              marginTop: '15px',
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      <p style={{ marginBottom: '20px' }}>
        Showing {filteredNotes.length} tasting note{filteredNotes.length !== 1 ? 's' : ''}
        {tastingNotes.length !== filteredNotes.length && ` (filtered from ${tastingNotes.length} total)`}
      </p>

      {filteredNotes.length === 0 ? (
        <p>No tasting notes found matching your criteria.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              style={{
                backgroundColor: 'white',
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                <div>
                  <h3 style={{ margin: '0 0 8px 0' }}>
                    <Link to={`/amaros/${note.amaroId}`} style={{ color: '#007bff', textDecoration: 'none' }}>
                      {note.amaroName}
                    </Link>
                  </h3>
                  {note.reviewer && (
                    <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                      Reviewed by: <strong>{note.reviewer.name}</strong>
                      {note.reviewer.source && ` (${note.reviewer.source})`}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => toggleExpand(note.id)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  {expandedNoteId === note.id ? 'Collapse' : 'Expand'}
                </button>
              </div>

              {note.color && (
                <div style={{ marginBottom: '12px' }}>
                  <strong style={{ color: '#555' }}>Color:</strong>
                  <p style={{ margin: '4px 0 0 0' }}>{note.color}</p>
                </div>
              )}

              {expandedNoteId === note.id && (
                <>
                  {note.nose && (
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#555' }}>Nose:</strong>
                      <p style={{ margin: '4px 0 0 0' }}>{note.nose}</p>
                    </div>
                  )}

                  {note.taste && (
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#555' }}>Taste:</strong>
                      <p style={{ margin: '4px 0 0 0' }}>{note.taste}</p>
                    </div>
                  )}

                  {note.aftertaste && (
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#555' }}>Aftertaste:</strong>
                      <p style={{ margin: '4px 0 0 0' }}>{note.aftertaste}</p>
                    </div>
                  )}

                  {note.opinion && (
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#555' }}>Opinion:</strong>
                      <p style={{ margin: '4px 0 0 0' }}>{note.opinion}</p>
                    </div>
                  )}
                </>
              )}

              {expandedNoteId !== note.id && (note.nose || note.taste) && (
                <p style={{ color: '#666', fontSize: '14px', margin: '10px 0 0 0', fontStyle: 'italic' }}>
                  Click "Expand" to view full tasting notes
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TastingNotesBrowser;
