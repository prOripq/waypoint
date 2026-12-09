import { useState } from 'react';
import { FilePenLine, Search } from 'lucide-react';
import { STATUSES } from '../../core/tasks.js';
import { useTaskActions, useTaskState } from '../../core/TaskProvider.jsx';
import { Avatar } from '../../shared/Avatar.jsx';
import { Priority, TaskRequestState } from '../../shared/TaskStatus.jsx';

function TaskBoardView({ tasks, activeStatus, onEdit }) {
  const [query, setQuery] = useState('');
  const statuses = activeStatus ? STATUSES.filter(({ id }) => id === activeStatus) : STATUSES;
  const search = query.trim().toLowerCase();
  const matches = tasks.filter(({ title, assignee }) => `${title} ${assignee}`.toLowerCase().includes(search));

  return (
    <>
      <div className="board-toolbar">
        <div className="filter-list" aria-label="Filter by task status">
          {[{ id: null, label: 'All tasks' }, ...STATUSES].map(({ id, label }) => (
            <a
              key={label}
              href={id ? `#/tasks?status=${id}` : '#/tasks'}
              aria-current={id === activeStatus ? 'true' : undefined}
              className={id === activeStatus ? 'filter active' : 'filter'}
            >{label}</a>
          ))}
        </div>
        <label className="search-field"><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" aria-label="Search tasks" /></label>
      </div>
      <div className={`board-columns ${activeStatus ? 'filtered' : ''}`}>
        {statuses.map(({ id, label, color }) => {
          const column = matches.filter((task) => task.status === id);
          return (
            <section className="board-column" key={id} aria-labelledby={`column-${id}`}>
              <div className="column-heading"><i className={`legend-dot ${color}`} /><h2 id={`column-${id}`}>{label}</h2><span>{column.length}</span></div>
              {column.map((task) => (
                <button key={task.id} className="panel board-card" onClick={() => onEdit(task)}>
                  <span className="board-card-title">{task.title}<FilePenLine size={16} aria-hidden="true" /></span>
                  <span className="board-card-meta"><Avatar name={task.assignee} showName /><Priority priority={task.priority} /></span>
                </button>
              ))}
              {column.length === 0 && <p className="board-empty">{search ? 'No matching tasks' : 'No tasks yet'}</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}

export default function TaskBoardPage({ status, onEdit }) {
  const { tasks, phase, loadError } = useTaskState();
  const { retry } = useTaskActions();
  if (phase !== 'ready') return <TaskRequestState phase={phase} message={loadError} onRetry={retry} />;
  const activeStatus = STATUSES.some(({ id }) => id === status) ? status : null;
  return <TaskBoardView tasks={tasks} activeStatus={activeStatus} onEdit={onEdit} />;
}
