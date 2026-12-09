import { useState } from 'react';
import { Bell, FlaskConical, UserRound } from 'lucide-react';
import { usePreferences } from '../../core/PreferencesProvider.jsx';
import { useTaskActions, useTaskState } from '../../core/TaskProvider.jsx';

function SettingsView({ draft, onChange, onSave, result, onSimulate, busy }) {
  return (
    <div className="settings-layout">
      <form className="panel settings-card" onSubmit={onSave}>
        <div className="settings-heading"><UserRound size={20} /><div><h2>Workspace profile</h2><p>Personalize how your name appears in Waypoint.</p></div></div>
        <label className="field">Display name<input name="displayName" value={draft.displayName} required maxLength={40} onChange={onChange} /></label>
        <div className="settings-divider" />
        <label className="setting-switch">
          <Bell size={20} /><span><strong>Task notifications</strong><small>Show a confirmation when a task is created or updated.</small></span>
          <input name="taskAlerts" type="checkbox" role="switch" checked={draft.taskAlerts} onChange={onChange} aria-label="Task notifications" />
        </label>
        <div className="settings-actions">
          <button type="submit" className="button primary">Save settings</button>
          {result && <span role={result.error ? 'alert' : 'status'} className={result.error ? 'form-error' : 'success-text'}>{result.message}</span>}
        </div>
      </form>
      <section className="panel settings-card">
        <div className="settings-heading"><FlaskConical size={20} /><div><h2>Demo controls</h2><p>Fail the next task read once to demonstrate error handling and recovery.</p></div></div>
        <button className="button secondary" onClick={onSimulate} disabled={busy}>Simulate load error</button>
      </section>
    </div>
  );
}

export default function SettingsPage() {
  const { preferences, savePreferences } = usePreferences();
  const { simulateFailure } = useTaskActions();
  const { phase, saving } = useTaskState();
  const [draft, setDraft] = useState(preferences);
  const [result, setResult] = useState(null);

  function onChange(event) {
    const { name, type, checked, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    setResult(null);
  }

  function onSave(event) {
    event.preventDefault();
    const displayName = draft.displayName.trim();
    if (!displayName) {
      setResult({ message: 'Enter a display name.', error: true });
      return;
    }
    try {
      const next = { ...draft, displayName };
      savePreferences(next);
      setDraft(next);
      setResult({ message: 'Settings saved.', error: false });
    } catch {
      setResult({ message: 'Browser storage is unavailable. Settings could not be saved.', error: true });
    }
  }

  function onSimulate() {
    simulateFailure();
    window.location.hash = '/';
  }

  return <SettingsView {...{ draft, result, onChange, onSave, onSimulate }} busy={phase === 'loading' || saving} />;
}
