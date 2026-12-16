import { seedTasks } from './seedTasks.js';
import { validateTask } from './tasks.js';

export function createMockTaskApi({ storage, createId, delay = 650 }) {
  const key = 'waypoint.newsResearch.tasks.v1';
  let shouldFailNextRead = false;

  function readTasks() {
    const saved = storage.getItem(key);
    return saved === null ? structuredClone(seedTasks) : JSON.parse(saved);
  }

  function writeTasks(tasks) {
    storage.setItem(key, JSON.stringify(tasks));
  }

  return {
    failNextRead() {
      shouldFailNextRead = true;
    },
    async list({ signal } = {}) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      signal?.throwIfAborted();
      if (shouldFailNextRead) {
        shouldFailNextRead = false;
        throw new Error('The demo task request failed. Try again to restore your workspace.');
      }
      return readTasks();
    },
    async create(draft) {
      const fields = validateTask(draft);
      await new Promise((resolve) => setTimeout(resolve, delay / 2));
      const task = { id: createId(), ...fields };
      writeTasks([task, ...readTasks()]);
      return task;
    },
    async update(id, draft) {
      const fields = validateTask(draft);
      await new Promise((resolve) => setTimeout(resolve, delay / 2));
      const tasks = readTasks();
      if (!tasks.some((task) => task.id === id)) throw new Error('This task could not be found.');
      const task = { id, ...fields };
      writeTasks([task, ...tasks.filter((current) => current.id !== id)]);
      return task;
    },
  };
}
