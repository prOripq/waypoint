import { ASSIGNEES } from './tasks.js';

const seed = [
  ['Review the KazFakeCorpus annotation scheme', 'doing', 'High', 0],
  ['Select news sources for a bilingual pilot', 'todo', 'Medium', 1],
  ['Define evidence labels for the pilot', 'done', 'High', 2],
  ['Draft the research question and hypothesis', 'doing', 'Low', 1],
  ['Group related stories before splitting data', 'todo', 'Medium', 0],
  ['Review literature on source leakage', 'doing', 'Medium', 2],
  ['Specify the corpus export fields', 'done', 'High', 0],
  ['Create the modular research workspace', 'done', 'Medium', 1],
  ['Investigate vocabulary shift in the baseline', 'todo', 'High', 2],
  ['Design a second-annotator agreement check', 'todo', 'Low', 1],
  ['Prepare Russian and Kazakh demo claims', 'done', 'Medium', 2],
  ['Document how to record evidence', 'done', 'Low', 0],
];

export const seedTasks = seed.map(([title, status, priority, member], index) => ({
  id: `seed-${index + 1}`,
  title,
  status,
  priority,
  assignee: ASSIGNEES[member].name,
}));
