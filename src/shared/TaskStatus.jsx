import { AlertCircle, LoaderCircle } from 'lucide-react';
import { STATUSES } from '../core/tasks.js';

export function TaskStatus({ status }) {
  const meta = STATUSES.find(({ id }) => id === status);
  return <span className={`status-pill ${meta.color}`}><i />{meta.label}</span>;
}

export function Priority({ priority }) {
  return <span className={`priority ${priority.toLowerCase()}`}><i />{priority}</span>;
}

export function TaskRequestState({ phase, message, onRetry }) {
  if (phase === 'ready') return null;
  if (phase === 'loading') {
    return <div className="panel state-panel" role="status"><LoaderCircle className="spin" /><h2>Loading tasks</h2></div>;
  }
  return (
    <div className="panel state-panel" role="alert">
      <AlertCircle className="error-icon" />
      <h2>Couldn’t load tasks</h2>
      <p>{message}</p>
      <button className="button secondary" onClick={onRetry}>Try again</button>
    </div>
  );
}
