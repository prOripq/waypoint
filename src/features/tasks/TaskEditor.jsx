import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ASSIGNEES, PRIORITIES, STATUSES } from '../../core/tasks.js';
import { useTaskActions, useTaskState } from '../../core/TaskProvider.jsx';

const defaultDraft = { title: '', assignee: ASSIGNEES[0].name, status: 'todo', priority: 'Medium' };

function TaskEditorView({ draft, error, onChange, onSave, onClose, saving, editing }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="editor-title" onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}>
      <form className="dialog-form" onSubmit={onSave}>
        <div className="dialog-heading">
          <h2 id="editor-title">{editing ? 'Edit task' : 'New task'}</h2>
          <button type="button" className="icon-button" aria-label="Close editor" onClick={onClose} disabled={saving}><X size={20} /></button>
        </div>
        <label className="field">Task name<input name="title" autoFocus required maxLength={80} value={draft.title} onChange={onChange} placeholder="What needs to be done?" /></label>
        <div className="field-grid">
          <div className="field"><label htmlFor="task-status">Status</label><select id="task-status" name="status" value={draft.status} onChange={onChange}>{STATUSES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></div>
          <div className="field"><label htmlFor="task-priority">Priority</label><select id="task-priority" name="priority" value={draft.priority} onChange={onChange}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select></div>
        </div>
        <div className="field"><label htmlFor="task-assignee">Assignee</label><select id="task-assignee" name="assignee" value={draft.assignee} onChange={onChange}>{ASSIGNEES.map(({ name }) => <option key={name}>{name}</option>)}</select></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="button primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create task'}</button>
        </div>
      </form>
    </dialog>
  );
}

export default function TaskEditor({ task, onClose, onSaved }) {
  const [draft, setDraft] = useState(task ?? defaultDraft);
  const [error, setError] = useState('');
  const { saveTask } = useTaskActions();
  const { saving } = useTaskState();

  function onChange(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setError('');
  }

  async function onSave(event) {
    event.preventDefault();
    setError('');
    try {
      await saveTask(draft, task?.id);
      onSaved(task ? 'Task updated.' : 'Task created.');
    } catch (failure) {
      setError(failure.message);
    }
  }

  return <TaskEditorView {...{ draft, error, onChange, onSave, onClose, saving }} editing={Boolean(task)} />;
}
