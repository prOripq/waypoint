import { lazy, Suspense, useEffect, useState } from 'react';

import { Table2, ArrowUpRight, BookOpenText, Languages, CheckCircle2, ChevronRight, Compass, FolderKanban, LayoutDashboard, Plus, Settings2 } from 'lucide-react';
import { PreferencesProvider, usePreferences } from '../core/PreferencesProvider.jsx';
import { TaskProvider, useTaskState } from '../core/TaskProvider.jsx';
import OverviewPage from '../features/overview/OverviewPage.jsx';
import TaskBoardPage from '../features/tasks/TaskBoardPage.jsx';
import TaskEditor from '../features/tasks/TaskEditor.jsx';
import CorpusPage from '../features/corpus/CorpusPage.jsx';
import SettingsPage from '../features/settings/SettingsPage.jsx';
import { Avatar } from '../shared/Avatar.jsx';
import { useRoute } from './route.js';

const Explorer = lazy(() => import('../features/explorer/Explorer.jsx'));

const pages = [
  { id: '/', title: 'Overview', description: 'Track research work and inspect the first news classification experiment.', icon: LayoutDashboard, component: OverviewPage },
  { id: '/tasks', title: 'Task board', description: 'Organize research tasks by status, priority, and assignee.', icon: FolderKanban, component: TaskBoardPage },
  { id: '/corpus', title: 'Research corpus', description: 'Review a claim against its reference and record the evidence.', icon: BookOpenText, component: CorpusPage },
  { id: '/explorer', title: 'Corpus explorer', description: 'Compare document lengths and punctuation across the original export.', icon: Table2, component: Explorer },
  { id: '/settings', title: 'Settings', description: 'Manage your profile and workspace preferences.', icon: Settings2, component: SettingsPage },
];

function Sidebar({ current, name }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#/"><span className="brand-icon"><Compass size={22} /></span>Waypoint</a>
      <div className="sidebar-content">
        <div className="workspace-card">
          <span className="workspace-icon"><BookOpenText size={16} /></span>
          <div><strong>News research</strong><small>NLP dissertation</small></div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Workspace">
          {pages.map(({ id, title, icon: Icon }) => (
            <a className={id === current ? 'nav-link selected' : 'nav-link'} key={id} href={`#${id}`} aria-current={id === current ? 'page' : undefined}>
              <Icon size={18} /><span>{title}</span>
            </a>
          ))}
        </nav>
      </div>
      <a className="sidebar-user" href="#/settings" aria-label={`Edit profile for ${name}`}>
        <Avatar name={name} /><div className="user-label"><strong>{name}</strong><small>Workspace member</small></div><ArrowUpRight size={15} />
      </a>
    </aside>
  );
}

function Workspace() {
  const route = useRoute();
  const page = pages.find(({ id }) => id === route.path) ?? pages[0];
  const Page = page.component;
  const { preferences } = usePreferences();
  const { phase, saving } = useTaskState();
  const [editor, setEditor] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function closeEditor() {
    setEditor(null);
  }

  function handleSaved(message) {
    closeEditor();
    if (preferences.taskAlerts) setToast({ message });
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main-content').focus();
      }}>Skip to content</a>
      <Sidebar current={page.id} name={preferences.displayName} />
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><a href="#/">News research</a><ChevronRight size={14} /><span>{page.title}</span></div>
          <span className="sprint"><Languages size={15} /> Russian · Kazakh</span>
        </header>
        <main className="main-content" id="main-content" tabIndex={-1}>
          <div className="page-heading">
            <div><h1>{page.title === 'Overview' ? 'Research overview' : page.title}</h1><p>{page.description}</p></div>
            {((page.id === '/' && route.view !== 'pilot') || page.id === '/tasks') && (
              <button className="button primary" onClick={() => setEditor({ task: null })} disabled={phase !== 'ready' || saving}><Plus size={18} /> New task</button>
            )}
          </div>
          <Suspense fallback={<p role="status">Loading workspace…</p>}>
            <Page status={route.status} view={route.view} onEdit={(task) => setEditor({ task })} />
          </Suspense>
        </main>
      </div>
      {editor && <TaskEditor task={editor.task} onClose={closeEditor} onSaved={handleSaved} />}
      {toast && <div className="toast" role="status"><CheckCircle2 size={19} />{toast.message}</div>}
    </div>
  );
}

export default function App({ taskApi }) {
  return <PreferencesProvider><TaskProvider api={taskApi}><Workspace /></TaskProvider></PreferencesProvider>;
}
