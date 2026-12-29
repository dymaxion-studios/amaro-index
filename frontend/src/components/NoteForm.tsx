import React, { useState } from 'react';
import { noteSubmissionsAPI } from '../services/api';
import type { NoteDraft } from '../types/index';

const BLANK = { color: '', nose: '', taste: '', aftertaste: '', opinion: '', submittedBy: '', website: '' };

/** Tasting note form for one bottle. The note is listed once a reviewer approves it. */
const NoteForm: React.FC<{ amaroId: string }> = ({ amaroId }) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(BLANK);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const set = (k: keyof typeof BLANK) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await noteSubmissionsAPI.submit({ ...draft, amaroId } as NoteDraft);
      setSent(true);
      setDraft(BLANK);
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'The note could not be sent. Try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  if (sent) return <p>Note received. It will be listed once it has been reviewed.</p>;
  if (!open) return <button className="btn ghost" onClick={() => setOpen(true)}>Add a tasting note</button>;

  return (
    <form className="recipe-form" onSubmit={submit}>
      <p className="muted" style={{ margin: 0 }}>Fill in the parts you have something to say about.</p>
      <label className="field">Color<input value={draft.color} onChange={set('color')} maxLength={200} /></label>
      <label className="field">Nose<textarea value={draft.nose} onChange={set('nose')} rows={2} maxLength={1200} /></label>
      <label className="field">Taste<textarea value={draft.taste} onChange={set('taste')} rows={3} maxLength={1200} /></label>
      <label className="field">Aftertaste<textarea value={draft.aftertaste} onChange={set('aftertaste')} rows={2} maxLength={1200} /></label>
      <label className="field">Opinion<textarea value={draft.opinion} onChange={set('opinion')} rows={3} maxLength={1200} /></label>
      <label className="field">Your name (optional)<input value={draft.submittedBy} onChange={set('submittedBy')} maxLength={60} /></label>
      {/* Hidden from people; bots fill it in and are discarded. */}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={draft.website} onChange={set('website')} name="website" />
      {error && <p className="error">{error}</p>}
      <div className="toolbar">
        <button className="btn" disabled={sending}>{sending ? 'Sending' : 'Submit note'}</button>
        <button type="button" className="btn ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
};

export default NoteForm;
