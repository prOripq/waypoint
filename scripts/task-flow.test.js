import assert from 'node:assert/strict';
import test from 'node:test';
import { createMockTaskApi } from '../src/core/mockTaskApi.js';
import { taskReducer, initialTaskState } from '../src/core/taskReducer.js';
import { summarizeTasks } from '../src/core/tasks.js';

function setup() {
  const records = new Map();
  const storage = {
    getItem: (key) => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
  };
  return { storage, api: createMockTaskApi({ storage, createId: () => 'new-task', delay: 0 }) };
}

test('a cancelled read leaves the one-shot error available for the next real read', async () => {
  const { api } = setup();
  const controller = new AbortController();
  api.failNextRead();
  const cancelled = api.list({ signal: controller.signal });
  controller.abort();
  await assert.rejects(cancelled, { name: 'AbortError' });
  await assert.rejects(api.list(), /demo task request failed/);
  assert.equal((await api.list()).length, 12);
});

test('API acknowledgements move a task between status counts exactly once', async () => {
  const { api, storage } = setup();
  const ready = taskReducer(initialTaskState, { type: 'loadSucceeded', tasks: await api.list() });
  const task = await api.create({ title: '  Verify the release  ', status: 'todo', priority: 'High', assignee: 'Maya Chen' });
  assert.equal(task.title, 'Verify the release');
  const created = taskReducer(taskReducer(ready, { type: 'saveStarted' }), { type: 'saveSucceeded', task });
  assert.deepEqual(summarizeTasks(created.tasks), { todo: 5, doing: 3, done: 5, total: 13, completion: 38 });

  const updatedTask = await api.update(task.id, { ...task, status: 'done' });
  const updated = taskReducer(created, { type: 'saveSucceeded', task: updatedTask });
  assert.deepEqual(summarizeTasks(updated.tasks), { todo: 4, doing: 3, done: 6, total: 13, completion: 46 });
  const reloaded = createMockTaskApi({ storage, delay: 0 });
  assert.deepEqual(await reloaded.list(), updated.tasks);
});

test('invalid input and a missing task leave stored tasks untouched', async () => {
  const { api } = setup();
  const tasks = await api.list();
  await assert.rejects(api.create({ ...tasks[0], title: '  ' }), /Enter a task name/);
  await assert.rejects(api.update('missing', tasks[0]), /could not be found/);
  assert.deepEqual(await api.list(), tasks);
});

test('load and save failures have explicit transitions without losing task data', () => {
  const snapshot = { ...initialTaskState, phase: 'ready', tasks: [{ id: 'one' }] };
  const pending = taskReducer(snapshot, { type: 'loadStarted' });
  const failed = taskReducer(pending, { type: 'loadFailed', message: 'Failure' });
  assert.equal(failed.phase, 'error');
  assert.equal(failed.loadError, 'Failure');
  assert.equal(taskReducer(failed, { type: 'loadStarted' }).loadError, '');

  const saving = taskReducer(snapshot, { type: 'saveStarted' });
  assert.deepEqual(taskReducer(saving, { type: 'saveFailed' }), snapshot);
});
