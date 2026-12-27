import { useEffect, useState } from 'react';
import { api } from './api.js';
import { amountText, clock, dosePath, lateBy, takerOf } from './format.js';

// The browser offers installing once, early, so keep the offer until someone asks for it.
let offer = null;
const changed = () => window.dispatchEvent(new Event('install-changed'));
window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); offer = event; changed(); });
window.addEventListener('appinstalled', () => { offer = null; changed(); });

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isApple = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function useInstall() {
  const read = () => {
    if (standalone()) return 'installed';
    if (offer) return 'ready';
    return isApple ? 'apple' : 'unavailable';
  };
  const [state, setState] = useState(read);
  useEffect(() => {
    const update = () => setState(read());
    window.addEventListener('install-changed', update);
    return () => window.removeEventListener('install-changed', update);
  }, []);
  const install = async () => {
    const current = offer;
    if (!current) return;
    offer = null;
    await current.prompt();
    changed();
  };
  return { state, install };
}

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is off: reminders may repeat. */ } };
const doseKey = (d) => `${d.medicine}|${d.date}|${d.time}`;

export const snooze = (dose, mins) => write('dm-snoozed', { ...read('dm-snoozed'), [doseKey(dose)]: Date.now() + mins * 60000 });

async function notify(dose, title, tag) {
  const registration = await navigator.serviceWorker?.getRegistration();
  const options = { body: `${dose.name}${amountText(dose) ? `, ${amountText(dose)}` : ''}`, tag, icon: '/icon-192.png', data: { path: dosePath(dose) } };
  if (registration) await registration.showNotification(title, options);
  else new Notification(title, options);
}

// Reminds this person while DoseMates is open in a tab or its own window.
export function useReminders(session) {
  const canAsk = 'Notification' in window;
  const [permission, setPermission] = useState(canAsk ? Notification.permission : 'unsupported');
  const me = session.user.id;
  const { family } = session;
  const { missedAfter } = family;
  useEffect(() => {
    if (permission !== 'granted') return undefined;
    const check = async () => {
      let schedule;
      try { schedule = await api('/schedule'); } catch { return; }
      const sent = read('dm-sent');
      const snoozed = read('dm-snoozed');
      for (const dose of schedule.items) {
        const late = lateBy(dose, schedule.now);
        const key = doseKey(dose);
        if (dose.status !== 'due' || late < 0 || late > 240) continue;
        const missed = late >= missedAfter;
        const stage = missed ? 'missed' : 'due';
        const mine = dose.giver === me || !dose.giver;
        const wake = snoozed[key];
        if (wake > Date.now()) continue;
        if (!wake && (sent[key] === stage || (!missed && !mine))) continue;
        delete snoozed[key];
        sent[key] = stage;
        const { name } = takerOf(family, dose);
        const title = missed ? `${name}'s ${clock(dose.time)} dose hasn't been given` : `Time for ${name}'s medicine`;
        await notify(dose, title, key).catch(() => {});
      }
      const recent = (all) => Object.fromEntries(Object.entries(all).slice(-60));
      write('dm-sent', recent(sent));
      write('dm-snoozed', recent(snoozed));
    };
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [permission, me, family, missedAfter]);
  return { permission, ask: async () => setPermission(await Notification.requestPermission()) };
}
