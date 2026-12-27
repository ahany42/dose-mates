import { useCallback, useEffect, useState } from 'react';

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
    if (res.status === 401 && !path.startsWith('/auth')) window.dispatchEvent(new Event('signed-out'));
    throw error;
  }
  return data;
}

// Loads a path, then refreshes it every 30 seconds and when the window is shown again.
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const load = useCallback(async () => {
    try {
      const data = await api(path);
      setState({ path, data, error: null });
    } catch (error) {
      setState((old) => ({ path, data: old.path === path ? old.data : null, error: error.message }));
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
  return { data: current ? state.data : null, error: current ? state.error : null, reload: load };
}
