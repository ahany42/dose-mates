import { useCallback, useEffect, useState } from 'react';

// The last answer for each path, so moving between pages doesn't blank the screen while it reloads.
// Anything saved, or signing in or out, empties it. An answer asked for before that is never kept.
const MAIN = ['/schedule?days=2', '/schedule?days=7', '/schedule', '/medicines'];
const cache = new Map();
let version = 0;
const forget = () => { version += 1; cache.clear(); };
async function get(path) {
  const asked = version;
  const data = await api(path);
  if (asked === version) cache.set(path, data);
  return data;
}
export const warm = () => Promise.allSettled(MAIN.map(get));
export const peek = (test) => [...cache.values()].find(test) ?? null;

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("You're offline. Check your connection and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const error = new Error(data?.error || 'Something went wrong. Try again.');
    error.status = res.status;
    if (res.status === 401 && !path.startsWith('/auth')) { forget(); window.dispatchEvent(new Event('signed-out')); }
    throw error;
  }
  if (method !== 'GET' && !path.startsWith('/push')) {
    forget();
    if (!path.startsWith('/auth')) warm();
  }
  return data;
}

// Loads a path, then refreshes it every 30 seconds and when the window is shown again.
// Until the first answer it gives the last known one, or else the stand-in.
export function useApi(path, standIn = null) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const load = useCallback(async () => {
    try {
      const data = await get(path);
      setState({ path, data, error: null });
    } catch (error) {
      setState((old) => ({ path, data: old.path === path ? old.data : cache.get(path) ?? null, error: error.message }));
    }
  }, [path]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    const onShow = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onShow); };
  }, [load]);
  const current = state.path === path;
  return { data: current ? state.data : cache.get(path) ?? standIn, error: current ? state.error : null, reload: load };
}
