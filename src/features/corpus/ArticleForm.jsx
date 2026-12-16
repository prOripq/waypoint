import { useState } from 'react';
import { LANGUAGES } from './corpusRepository.js';

const blank = { headline: '', language: 'ru', text: '', sourceUrl: '', referenceExcerpt: '', referenceUrl: '' };

export default function ArticleForm({ onAdd, onClose, initialLanguage }) {
  const [draft, setDraft] = useState({ ...blank, language: initialLanguage || 'ru' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function change(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onAdd(draft);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <form className="panel corpus-add" onSubmit={submit} aria-labelledby="add-article-title">
      <h2 id="add-article-title">Add an article</h2>
      <p>Choose one checkable claim and a reference for assessing it. The export includes the text and both source links.</p>
      <fieldset disabled={busy}>
        <div className="field-grid">
          <label className="field">Headline<input autoFocus name="headline" required maxLength={180} value={draft.headline} onChange={change} /></label>
          <div className="field"><label htmlFor="new-language">Article language</label>
            <select id="new-language" name="language" value={draft.language} onChange={change}>
              {Object.entries(LANGUAGES).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
            </select>
          </div>
        </div>
        <label className="field">Article text or claim<textarea name="text" required maxLength={30000} rows={3} value={draft.text} onChange={change} /></label>
        <label className="field">Article URL<input name="sourceUrl" type="url" required value={draft.sourceUrl} onChange={change} /></label>
        <label className="field">Reference excerpt<textarea name="referenceExcerpt" required maxLength={10000} rows={3} value={draft.referenceExcerpt} onChange={change} /></label>
        <label className="field">Reference URL<input name="referenceUrl" type="url" required value={draft.referenceUrl} onChange={change} /></label>
      </fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="corpus-actions">
        <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="submit" className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save article'}</button>
      </div>
    </form>
  );
}
