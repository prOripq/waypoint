import { ASSIGNEES } from './tasks.js';

const seed = [
  ['Review onboarding wireframes', 'doing', 'High', 0],
  ['Write dashboard empty states', 'todo', 'Medium', 1],
  ['Audit component accessibility', 'done', 'High', 2],
  ['Update project documentation', 'doing', 'Low', 1],
  ['Prepare sprint handoff', 'todo', 'Medium', 0],
  ['Prototype task filters', 'doing', 'Medium', 2],
  ['Define dashboard metrics', 'done', 'High', 0],
  ['Set up the project structure', 'done', 'Medium', 1],
  ['Review sprint dependencies', 'todo', 'High', 2],
  ['Outline release notes', 'todo', 'Low', 1],
  ['Map the task workflow', 'done', 'Medium', 2],
  ['Publish sprint goals', 'done', 'Low', 0],
];

export const seedTasks = seed.map(([title, status, priority, member], index) => ({
  id: `seed-${index + 1}`,
  title,
  status,
  priority,
  assignee: ASSIGNEES[member].name,
}));
