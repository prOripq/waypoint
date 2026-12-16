import { ArrowRight, CheckCircle2, CircleDashed, Files, Timer } from 'lucide-react';
import { STATUSES, summarizeTasks } from '../../core/tasks.js';
import { useTaskActions, useTaskState } from '../../core/TaskProvider.jsx';
import { Avatar } from '../../shared/Avatar.jsx';
import { Priority, TaskRequestState, TaskStatus } from '../../shared/TaskStatus.jsx';
import PilotResults from './PilotResults.jsx';

const metrics = [
  { id: 'total', label: 'Total tasks', note: 'All research tasks', icon: Files, color: 'purple' },
  { id: 'doing', label: 'In progress', note: 'Currently underway', icon: Timer, color: 'blue' },
  { id: 'done', label: 'Completed', note: 'Finished tasks', icon: CheckCircle2, color: 'green' },
  { id: 'todo', label: 'To do', note: 'Waiting to start', icon: CircleDashed, color: 'orange' },
];

function MetricCards({ summary }) {
  return <div className="metrics">{metrics.map(({ id, label, note, icon: Icon, color }) => (
    <a className="panel metric" href={id === 'total' ? '#/tasks' : `#/tasks?status=${id}`} key={id}>
      <span className={`metric-icon ${color}`}><Icon size={19} /></span>
      <ArrowRight size={16} className="metric-arrow" />
      <div className="metric-label">{label}</div>
      <div className="metric-value">{summary[id]}</div>
      <div className="metric-note">{note}</div>
    </a>
  ))}</div>;
}

function TaskBreakdown({ summary }) {
  const done = summary.total ? summary.done / summary.total * 100 : 0;
  const doing = summary.total ? summary.doing / summary.total * 100 : 0;
  return (
    <section className="panel breakdown" aria-labelledby="breakdown-title">
      <div className="panel-heading"><h2 id="breakdown-title">Task breakdown</h2><p>Distribution by status</p></div>
      <div className="breakdown-chart">
        <div className="donut" aria-hidden="true" style={{ '--done': `${done}%`, '--active': `${done + doing}%` }}>
          <div className="donut-center"><strong>{summary.completion}%</strong><span>complete</span></div>
        </div>
        <p className="sr-only">{summary.completion}% complete</p>
      </div>
      <div className="chart-legend">
        {[...STATUSES].reverse().map(({ id, label, color }) => (
          <a className="legend-row" key={id} href={`#/tasks?status=${id}`}>
            <span className={`legend-dot ${color}`} /><span>{label}</span><strong>{summary[id]}</strong>
          </a>
        ))}
      </div>
    </section>
  );
}

function RecentTasks({ tasks, onEdit }) {
  return (
    <section className="panel recent-tasks" aria-labelledby="recent-title">
      <div className="panel-heading panel-heading-row">
        <div><h2 id="recent-title">Recent tasks</h2><p>Latest updates on the research board</p></div>
        <a className="text-link" href="#/tasks">View board <ArrowRight size={15} /></a>
      </div>
      {tasks.length ? (
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Task name</th><th scope="col">Assignee</th><th scope="col">Status</th><th scope="col">Priority</th></tr></thead>
            <tbody>{tasks.map((task) => (
              <tr key={task.id}>
                <td><button type="button" className="task-link" onClick={() => onEdit(task)}>{task.title}</button></td>
                <td><Avatar name={task.assignee} showName /></td>
                <td><TaskStatus status={task.status} /></td>
                <td><Priority priority={task.priority} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="empty-message">Add a task to see it here.</p>}
    </section>
  );
}

function OverviewView({ tasks, onEdit }) {
  const summary = summarizeTasks(tasks);
  return <>
    <MetricCards summary={summary} />
    <div className="overview-grid">
      <RecentTasks tasks={tasks.slice(0, 5)} onEdit={onEdit} />
      <TaskBreakdown summary={summary} />
    </div>
  </>;
}

function TaskOverview({ onEdit }) {
  const { tasks, phase, loadError } = useTaskState();
  const { retry } = useTaskActions();
  if (phase !== 'ready') return <TaskRequestState phase={phase} message={loadError} onRetry={retry} />;
  return <OverviewView tasks={tasks} onEdit={onEdit} />;
}

export default function OverviewPage({ view, onEdit }) {
  const pilot = view === 'pilot';
  return (
    <>
      <nav aria-label="Overview sections" className="overview-tabs">
        <a href="#/" aria-current={!pilot ? 'page' : undefined}>Research tasks</a>
        <a href="#/?view=pilot" aria-current={pilot ? 'page' : undefined}>Pilot results</a>
      </nav>
      {pilot ? <PilotResults /> : <TaskOverview onEdit={onEdit} />}
    </>
  );
}
