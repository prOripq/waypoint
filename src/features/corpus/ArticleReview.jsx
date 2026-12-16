import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { LABELS, LANGUAGES } from './corpusRepository.js';

function EvidenceLink({ url, children }) {
  if (!url) return null;
  return <a className="text-link" href={url} target="_blank" rel="noreferrer">{children}<ExternalLink size={13} aria-hidden="true" /></a>;
}

export default function ArticleReview({ article, onReview }) {
  const [label, setLabel] = useState(article.label);
  const [rationale, setRationale] = useState(article.rationale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const synthetic = article.provenance === 'synthetic-demo';
  const changed = label !== article.label || rationale !== article.rationale;

  async function submit(event) {
    event.preventDefault();
    if (busy || !changed) return;
    setBusy(true);
    setError('');
    try {
      await onReview(article.id, label, rationale);
      setRationale(label === 'unreviewed' ? '' : rationale.trim());
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel corpus-detail" aria-labelledby="article-headline">
      <div className="corpus-source-type">{LANGUAGES[article.language]} · {synthetic ? 'Fictional practice record' : 'User-supplied article'}</div>
      <h2 id="article-headline" lang={article.language}>{article.headline}</h2>
      <div className="corpus-evidence">
        <h3>Article text</h3>
        <p lang={article.language}>{article.text}</p>
        <EvidenceLink url={article.sourceUrl}>Open article</EvidenceLink>
      </div>
      <div className="corpus-reference">
        <h3>Reference excerpt</h3>
        <p lang={synthetic ? article.language : undefined}>{article.referenceExcerpt}</p>
        {synthetic ? <small>Both excerpts were written for this exercise.</small> : <EvidenceLink url={article.referenceUrl}>Open reference</EvidenceLink>}
      </div>
      <form className="corpus-review" onSubmit={submit}>
        <h3>Manual evidence review</h3>
        <div className="field">
          <label htmlFor="evidence-label">Evidence label</label>
          <select id="evidence-label" value={label} onChange={(event) => { setLabel(event.target.value); setError(''); }} disabled={busy}>
            {Object.entries(LABELS).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </div>
        <label className="field">Rationale
          <textarea rows={3} required={label !== 'unreviewed'} disabled={label === 'unreviewed' || busy}
            maxLength={3000} value={label === 'unreviewed' ? '' : rationale}
            placeholder="Identify what the reference supports, contradicts or leaves unresolved."
            onChange={(event) => { setRationale(event.target.value); setError(''); }} />
        </label>
        {article.reviewedAt && <small>Last reviewed <time dateTime={article.reviewedAt}>{new Date(article.reviewedAt).toLocaleString()}</time></small>}
        {error && <p role="alert" className="form-error">{error}</p>}
        <div><button type="submit" className="button primary" disabled={!changed || busy}>{busy ? 'Saving…' : 'Save review'}</button></div>
      </form>
    </section>
  );
}
