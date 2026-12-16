import { initialCorpus } from './examples.js';

export const LANGUAGES = { ru: 'Russian', kk: 'Kazakh' };
export const LABELS = {
  unreviewed: 'Unreviewed',
  supported: 'Supported',
  contradicted: 'Contradicted',
  insufficient: 'Insufficient evidence',
};

const key = 'waypoint.corpus.v1';

function requiredText(value, field, limit) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > limit) throw new Error(`Enter ${field} (1–${limit} characters).`);
  return text;
}

function webAddress(value, field) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Enter a full HTTP or HTTPS URL for the ${field}.`);
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error(`Use an HTTP or HTTPS URL without login details for the ${field}.`);
  }
  return url.href;
}

export function createCorpusRepository({
  getStorage = () => window.localStorage,
  createId = () => crypto.randomUUID(),
  now = () => new Date().toISOString(),
  delay = 220,
} = {}) {
  const pause = () => new Promise((resolve) => setTimeout(resolve, delay));

  function read() {
    const raw = getStorage().getItem(key);
    if (raw === null) return initialCorpus();
    const records = JSON.parse(raw);
    if (!Array.isArray(records)) throw new Error('The saved corpus has an invalid format.');
    return records;
  }

  function write(records) {
    getStorage().setItem(key, JSON.stringify(records));
  }

  return {
    async list() {
      await pause();
      return read();
    },
    async add(draft) {
      if (!Object.hasOwn(LANGUAGES, draft.language)) throw new Error('Choose a supported language.');
      const article = {
        id: createId(),
        language: draft.language,
        headline: requiredText(draft.headline, 'a headline', 180),
        text: requiredText(draft.text, 'the article text', 30000),
        sourceUrl: webAddress(draft.sourceUrl, 'article'),
        referenceExcerpt: requiredText(draft.referenceExcerpt, 'the reference excerpt', 10000),
        referenceUrl: webAddress(draft.referenceUrl, 'reference'),
        provenance: 'user-supplied',
        label: 'unreviewed',
        rationale: '',
        reviewedAt: null,
      };
      await pause();
      const records = [article, ...read()];
      write(records);
      return records;
    },
    async review(id, label, rationale) {
      if (!Object.hasOwn(LABELS, label)) throw new Error('Choose an evidence label.');
      const isReviewed = label !== 'unreviewed';
      const note = isReviewed ? requiredText(rationale, 'a rationale', 3000) : '';
      await pause();
      const records = read();
      const index = records.findIndex((article) => article.id === id);
      if (index < 0) throw new Error('This article is no longer in the corpus.');
      records[index] = {
        ...records[index],
        label,
        rationale: note,
        reviewedAt: isReviewed ? now() : null,
      };
      write(records);
      return records;
    },
  };
}

export function exportCorpus(records) {
  return JSON.stringify({
    schemaVersion: 1,
    annotationUnit: 'claim expressed in the stored article text relative to the supplied reference excerpt',
    annotationMethod: 'manual',
    records,
  }, null, 2);
}
