import assert from 'node:assert/strict';
import test from 'node:test';
import { createCorpusRepository, exportCorpus } from '../src/features/corpus/corpusRepository.js';

function makeRepository() {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  return createCorpusRepository({
    getStorage: () => storage,
    createId: () => 'article-001',
    now: () => '2026-12-09T00:00:00.000Z',
    delay: 0,
  });
}

const draft = {
  language: 'kk',
  headline: 'Кітапхана жаңалығы',
  text: 'Оқу залы ашылды.',
  sourceUrl: 'https://example.org/article',
  referenceExcerpt: 'Оқу залы жұмыс істейді.',
  referenceUrl: 'https://example.org/reference',
};

test('demo and user records retain distinct provenance in the UTF-8 export', async () => {
  const repository = makeRepository();
  const seeds = await repository.list();
  assert.equal(seeds.length, 4);
  assert.deepEqual(seeds.map(({ language }) => language).sort(), ['kk', 'kk', 'ru', 'ru']);
  assert.ok(seeds.every((record) => record.provenance === 'synthetic-demo' && record.sourceUrl === null));
  const added = await repository.add(draft);
  const snapshot = JSON.parse(exportCorpus(added));
  assert.equal(snapshot.schemaVersion, 1);
  assert.equal(snapshot.annotationMethod, 'manual');
  assert.equal(snapshot.records.length, 5);
  assert.deepEqual(snapshot.records[0], {
    id: 'article-001', ...draft, provenance: 'user-supplied', label: 'unreviewed', rationale: '', reviewedAt: null,
  });
  assert.deepEqual(await repository.list(), added);
});

test('a manual decision requires a rationale and can be returned to unreviewed', async () => {
  const repository = makeRepository();
  const [example] = await repository.list();
  await assert.rejects(repository.review(example.id, 'contradicted', '   '), /rationale/);
  await assert.rejects(repository.review(example.id, 'fake', 'notes'), /evidence label/);
  const saved = await repository.review(example.id, 'supported', '  Both give the same time.  ');
  assert.equal(saved[0].rationale, 'Both give the same time.');
  assert.equal(saved[0].reviewedAt, '2026-12-09T00:00:00.000Z');
  assert.deepEqual((await repository.list())[0], saved[0]);
  const reset = await repository.review(example.id, 'unreviewed', '');
  assert.deepEqual(reset[0], example);
});

test('invalid language, missing article text and unsafe URLs leave the corpus unchanged', async () => {
  const repository = makeRepository();
  await assert.rejects(repository.add({ ...draft, language: 'en' }), /supported language/);
  await assert.rejects(repository.add({ ...draft, text: '' }), /article text/);
  await assert.rejects(repository.add({ ...draft, referenceUrl: 'javascript:alert(1)' }), /HTTP or HTTPS/);
  assert.equal((await repository.list()).length, 4);
});
