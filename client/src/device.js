import { useEffect, useState } from 'react';
import { api } from './api.js';

// The browser offers installing once, early, so keep the offer until someone asks for it.
let offer = null;
window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); offer = event; });
window.addEventListener('appinstalled', () => { offer = null; });

// iPhones and iPads only allow notifications once the app is on the home screen.
export const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function useInstall() {
  const [installed, setInstalled] = useState(standalone);
  useEffect(() => {
    const update = () => setInstalled(true);
    window.addEventListener('appinstalled', update);
    return () => window.removeEventListener('appinstalled', update);
  }, []);
  // Resolves to false when the browser has nothing to show, so the caller can give the steps instead.
  const install = async () => {
    const current = offer;
    if (!current) return false;
    offer = null;
    await current.prompt();
    if ((await current.userChoice).outcome === 'accepted') setInstalled(true);
    return true;
  };
  return { installed, install };
}

const keyBytes = (key) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sameKey = (a, b) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

// Tells the server where to send this device's notifications, which then arrive even while the app is closed.
async function startPush() {
  const { pushManager } = await navigator.serviceWorker.ready;
  const key = keyBytes((await api('/push/key')).key);
  let device = await pushManager.getSubscription();
  if (device && !sameKey(device.options.applicationServerKey, key)) {
    await device.unsubscribe();
    device = null;
  }
  device ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await api('/push/devices', { method: 'POST', body: device.toJSON() });
}

// After signing out, this device shouldn't hear about the family's medicines any more.
export async function stopPush() {
  const registration = await navigator.serviceWorker?.getRegistration();
  const device = await registration?.pushManager?.getSubscription();
  await device?.unsubscribe();
}

export function useReminders(session) {
  const canAsk = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  const [permission, setPermission] = useState(canAsk ? Notification.permission : 'unsupported');
  const [failed, setFailed] = useState(false);
  const me = session.user.id;
  // It can also change in the browser's settings, so look again when they come back.
  useEffect(() => {
    if (!canAsk) return undefined;
    const update = () => setPermission(Notification.permission);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => { window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
  }, [canAsk]);
  const start = () => startPush().then(() => setFailed(false), () => setFailed(true));
  useEffect(() => { if (permission === 'granted') start(); }, [permission, me]);
  const ask = async () => (permission === 'granted' ? start() : setPermission(await Notification.requestPermission()));
  return { permission, failed, ask };
}
