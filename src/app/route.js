import { useSyncExternalStore } from 'react';

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function readHash() {
  return window.location.hash.slice(1) || '/';
}

export function useRoute() {
  const [path, query] = useSyncExternalStore(subscribe, readHash).split('?');
  const params = new URLSearchParams(query);
  return { path, status: params.get('status'), view: params.get('view') };
}
