import { createContext, useContext, useState } from 'react';

const Preferences = createContext(null);
const key = 'waypoint.preferences.v1';
const defaults = { displayName: 'Alex Morgan', taskAlerts: true };

function readPreferences() {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    return {
      displayName: typeof raw?.displayName === 'string' ? raw.displayName : defaults.displayName,
      taskAlerts: typeof raw?.taskAlerts === 'boolean' ? raw.taskAlerts : defaults.taskAlerts,
    };
  } catch {
    return defaults;
  }
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);

  function savePreferences(next) {
    localStorage.setItem(key, JSON.stringify(next));
    setPreferences(next);
  }

  return <Preferences.Provider value={{ preferences, savePreferences }}>{children}</Preferences.Provider>;
}

export const usePreferences = () => useContext(Preferences);
