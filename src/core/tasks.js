export const STATUSES = [
  { id: 'todo', label: 'To do', color: 'slate' },
  { id: 'doing', label: 'In progress', color: 'blue' },
  { id: 'done', label: 'Completed', color: 'green' },
];

export const PRIORITIES = ['Low', 'Medium', 'High'];

export const ASSIGNEES = [
  { name: 'Maya Chen', initials: 'MC', color: 'purple' },
  { name: 'Jordan Lee', initials: 'JL', color: 'blue' },
  { name: 'Sam Rivera', initials: 'SR', color: 'orange' },
];

export function validateTask(draft) {
  const title = draft.title.trim();
  if (!title || title.length > 80) {
    throw new Error('Enter a task name between 1 and 80 characters.');
  }
  if (!STATUSES.some(({ id }) => draft.status === id) || !PRIORITIES.includes(draft.priority)) {
    throw new Error('Choose a valid status and priority.');
  }
  if (!ASSIGNEES.some(({ name }) => name === draft.assignee)) {
    throw new Error('Choose a workspace member.');
  }
  return { title, status: draft.status, priority: draft.priority, assignee: draft.assignee };
}

export function summarizeTasks(tasks) {
  const counts = { todo: 0, doing: 0, done: 0 };
  for (const task of tasks) counts[task.status] += 1;
  return {
    ...counts,
    total: tasks.length,
    completion: tasks.length ? Math.round((counts.done / tasks.length) * 100) : 0,
  };
}
