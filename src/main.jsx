import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import { createMockTaskApi } from './core/mockTaskApi.js';
import './app/styles.css';

const taskApi = createMockTaskApi({
  storage: window.localStorage,
  createId: () => window.crypto.randomUUID(),
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App taskApi={taskApi} />
  </StrictMode>,
);
