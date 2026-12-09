import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { initialTaskState, taskReducer } from './taskReducer.js';

const TaskState = createContext(null);
const TaskActions = createContext(null);

export function TaskProvider({ api, children }) {
  const [state, dispatch] = useReducer(taskReducer, initialTaskState);
  const [loadVersion, setLoadVersion] = useState(0);
  const saving = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    api.list({ signal: controller.signal }).then(
      (tasks) => {
        if (!controller.signal.aborted) dispatch({ type: 'loadSucceeded', tasks });
      },
      (error) => {
        if (!controller.signal.aborted) dispatch({ type: 'loadFailed', message: error.message });
      },
    );
    return () => controller.abort();
  }, [api, loadVersion]);

  const actions = useMemo(() => {
    function reload() {
      if (saving.current) return;
      dispatch({ type: 'loadStarted' });
      setLoadVersion((version) => version + 1);
    }

    return {
      retry: reload,
      simulateFailure() {
        if (saving.current) return;
        api.failNextRead();
        reload();
      },
      async saveTask(draft, id) {
        if (saving.current) throw new Error('A task is already being saved.');
        saving.current = true;
        dispatch({ type: 'saveStarted' });
        try {
          const task = await (id ? api.update(id, draft) : api.create(draft));
          dispatch({ type: 'saveSucceeded', task });
          return task;
        } catch (error) {
          dispatch({ type: 'saveFailed' });
          throw error;
        } finally {
          saving.current = false;
        }
      },
    };
  }, [api]);

  return (
    <TaskActions.Provider value={actions}>
      <TaskState.Provider value={state}>{children}</TaskState.Provider>
    </TaskActions.Provider>
  );
}

export const useTaskState = () => useContext(TaskState);
export const useTaskActions = () => useContext(TaskActions);
