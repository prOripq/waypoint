import { useEffect, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import ArticleForm from './ArticleForm.jsx';
import ArticleReview from './ArticleReview.jsx';
import { createCorpusRepository, exportCorpus, LABELS, LANGUAGES } from './corpusRepository.js';
import './corpus.css';

const localCorpus = createCorpusRepository();

function CorpusList({ records, selected, onSelect }) {
  return (
    <section className="panel corpus-list" aria-labelledby="corpus-list-title">
      <div className="panel-heading"><h2 id="corpus-list-title">Articles</h2><p>{records.filter(({ label }) => label !== 'unreviewed').length} of {records.length} reviewed</p></div>
      {records.map((record) => (
        <button type="button" className="corpus-record" key={record.id} aria-current={record.id === selected ? 'true' : undefined}
          onClick={() => onSelect(record.id)}>
          <strong lang={record.language}>{record.headline}</strong>
          <span>{LANGUAGES[record.language]} · {LABELS[record.label]}</span>
        </button>
      ))}
      {!records.length && <p className="empty-message">No articles in this language.</p>}
    </section>
  );
}

function downloadSnapshot(records) {
  const file = new Blob([exportCorpus(records)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'waypoint-corpus.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CorpusPage({ repository = localCorpus }) {
  const [records, setRecords] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [language, setLanguage] = useState('');
  const [selected, setSelected] = useState('');
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    repository.list().then(
      (next) => { if (active) setRecords(next); },
      (error) => { if (active) setLoadError(error.message); },
    );
    return () => { active = false; };
  }, [repository, attempt]);

  function retry() {
    setLoadError('');
    setAttempt((count) => count + 1);
  }

  async function add(draft) {
    const next = await repository.add(draft);
    setRecords(next);
    setLanguage(draft.language);
    setSelected(next[0].id);
    setAdding(false);
    setNotice('Article added.');
  }

  async function review(id, label, rationale) {
    setRecords(await repository.review(id, label, rationale));
    setNotice('Review saved.');
  }

  if (loadError) {
    return <section role="alert" className="panel state-panel"><h2>Couldn’t load the corpus</h2><p>{loadError}</p><button className="button secondary" onClick={retry}>Try again</button></section>;
  }
  if (!records) return <p className="panel state-panel" role="status">Loading corpus…</p>;

  const visible = records.filter((record) => !language || record.language === language);
  const article = visible.find(({ id }) => id === selected) ?? visible[0];

  return (
    <div className="corpus">
      <div className="corpus-toolbar">
        <div className="corpus-filter"><label htmlFor="corpus-language">Language</label>
          <select id="corpus-language" value={language} disabled={adding} onChange={(event) => { setLanguage(event.target.value); setNotice(''); }}>
            <option value="">All languages</option>
            {Object.entries(LANGUAGES).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </div>
        <div className="corpus-actions">
          <button type="button" className="button secondary" onClick={() => { downloadSnapshot(records); setNotice(`Exported all ${records.length} articles.`); }}>
            <Download size={16} aria-hidden="true" /> Export JSON
          </button>
          <button type="button" className="button primary" disabled={adding} onClick={() => { setAdding(true); setNotice(''); }}>
            <Plus size={16} aria-hidden="true" /> Add article
          </button>
        </div>
      </div>
      <div role="status" aria-live="polite" className="corpus-notice">{notice}</div>
      {adding ? <ArticleForm onAdd={add} onClose={() => setAdding(false)} initialLanguage={language} /> : (
        <div className="corpus-layout">
          <CorpusList records={visible} selected={article?.id} onSelect={(id) => { setSelected(id); setNotice(''); }} />
          {article && <ArticleReview key={article.id} article={article} onReview={review} />}
        </div>
      )}
    </div>
  );
}
