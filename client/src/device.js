import { useEffect, useState } from 'react';
import { api } from './api.js';
import { amountText, dosePath, lateBy, missedText, takerOf } from './format.js';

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

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is off: reminders may repeat. */ } };
const doseKey = (d) => `${d.medicine}|${d.date}|${d.time}`;

export const snooze = (dose, mins) => write('dm-snoozed', { ...read('dm-snoozed'), [doseKey(dose)]: Date.now() + mins * 60000 });

async function notify(dose, title, body, tag) {
  const registration = await navigator.serviceWorker?.getRegistration();
  const options = { body, tag, icon: '/icon-192.png', data: { path: dosePath(dose) } };
  if (registration) await registration.showNotification(title, options);
  else new Notification(title, options);
}

// Reminds this person while Dose Mates is open in a tab or its own window.
export function useReminders(session) {
  const canAsk = 'Notification' in window;
  const [permission, setPermission] = useState(canAsk ? Notification.permission : 'unsupported');
  const me = session.user.id;
  const { family } = session;
  const { missedAfter } = family;
  // It can also change in the browser's settings, so look again when they come back.
  useEffect(() => {
    if (!canAsk) return undefined;
    const update = () => setPermission(Notification.permission);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => { window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
  }, [canAsk]);
  useEffect(() => {
    if (permission !== 'granted') return undefined;
    const check = async () => {
      let schedule;
      try { schedule = await api('/schedule'); } catch { return; }
      // Someone may have joined, or a pet been added, since this page was opened.
      const listed = (all, id) => !id || all.some((x) => x.id === id);
      let known = family;
      if (!schedule.items.every((d) => listed(family.members, d.member) && listed(family.members, d.giver) && listed(family.pets, d.pet))) {
        known = (await api('/auth/me').catch(() => null))?.family ?? family;
      }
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
        const { title, body } = missed ? missedText(known, me, dose) : {
          title: `Time for ${takerOf(known, dose).name}'s medicine`,
          body: [dose.name, amountText(dose)].filter(Boolean).join(', '),
        };
        await notify(dose, title, body, key).catch(() => {});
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
