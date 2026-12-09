export const initialTaskState = { tasks: [], phase: 'loading', loadError: '', saving: false };

export function taskReducer(state, action) {
  switch (action.type) {
    case 'loadStarted':
      return { ...state, phase: 'loading', loadError: '' };
    case 'loadSucceeded':
      return { ...state, phase: 'ready', tasks: action.tasks };
    case 'loadFailed':
      return { ...state, phase: 'error', loadError: action.message };
    case 'saveStarted':
      return { ...state, saving: true };
    case 'saveSucceeded':
      return {
        ...state,
        saving: false,
        tasks: [action.task, ...state.tasks.filter(({ id }) => id !== action.task.id)],
      };
    case 'saveFailed':
      return { ...state, saving: false };
    default:
      throw new Error(`Unknown task action: ${action.type}`);
  }
}
