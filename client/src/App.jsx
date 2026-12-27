import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { api, warm } from './api.js';
import { Face, Icon, Logo } from './Art.jsx';
import { useReminders } from './device.js';
import Download from './Install.jsx';
import { Account, Setup, Welcome } from './pages/Start.jsx';
import Today from './pages/Today.jsx';
import Dose from './pages/Dose.jsx';
import Week from './pages/Week.jsx';
import Medicines from './pages/Medicines.jsx';
import Family from './pages/Family.jsx';
import { FacePicker, Modal, Problem, useAction } from './parts.jsx';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

function useSignOut() {
  const { setSession } = useSession();
  const { busy, error, run } = useAction();
  return { busy, error, signOut: () => run(async () => { await api('/auth/logout', { method: 'POST' }); setSession(null); }) };
}

// At the foot of the sidebar, on laptops only. Phones have the menu at the top.
function Me() {
  const { session: { user } } = useSession();
  const { busy, error, signOut } = useSignOut();
  return (
    <div className="side-card only-laptop">
      <div className="me"><Face who={user.face} size={44} /><strong className="grow">{user.name}</strong></div>
      <Problem>{error}</Problem>
      <button className="btn ghost small" disabled={busy} onClick={signOut}><Icon name="out" size={20} />Sign out</button>
    </div>
  );
}

// Your picture, top left. It opens a small menu.
function You() {
  const { session: { user }, setSession } = useSession();
  const { error, run } = useAction();
  const out = useSignOut();
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (event) => !box.current.contains(event.target) && setOpen(false);
    const escape = (event) => { if (event.key === 'Escape') { setOpen(false); box.current.querySelector('button').focus(); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', escape); };
  }, [open]);
  const pick = async (face) => {
    if (await run(async () => setSession(await api('/family/me', { method: 'PATCH', body: { face } })))) setPicking(false);
  };
  return (
    <div ref={box}>
      <button className="you" aria-expanded={open} aria-controls="you-menu" onClick={() => setOpen(!open)}><Face who={user.face} size={36} />You<Icon name="down" size={16} /></button>
      {open && (
        <div className="you-menu" id="you-menu">
          <strong>{user.name}</strong>
          <button onClick={() => { setOpen(false); setPicking(true); }}><Icon name="family" size={20} />Change picture</button>
          <button disabled={out.busy} onClick={out.signOut}><Icon name="out" size={20} />Sign out</button>
          <Problem>{out.error}</Problem>
        </div>
      )}
      {picking && (
        <Modal title="Change your picture" onClose={() => setPicking(false)}>
          <FacePicker label="Tap the one you want" value={user.face} onChange={pick} />
          <Problem>{error}</Problem>
          <button className="btn ghost small" onClick={() => setPicking(false)}>Close</button>
        </Modal>
      )}
    </div>
  );
}

const LINKS = [['/', 'Today', 'today'], ['/week', 'Week', 'week'], ['/medicines', 'Medicines', 'pill'], ['/family', 'Family', 'family']];

function Shell() {
  const { session } = useSession();
  const reminders = useReminders(session);
  const { pathname } = useLocation();
  useEffect(() => { warm(); }, []);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="shell">
      <aside className="side">
        <div className="pin"><You key={pathname} /><Download /></div>
        <Logo />
        <nav aria-label="Main">
          {LINKS.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === '/'}><Icon name={icon} />{label}</NavLink>
          ))}
        </nav>
        <div className="side-foot">
          {reminders.permission === 'default' && (
            <div className="side-card">
              <strong>Turn on reminders</strong>
              <span>You'll get one when a dose is due, while DoseMates is open.</span>
              <button className="btn small" onClick={reminders.ask}><Icon name="bell" size={20} />Turn on</button>
            </div>
          )}
          <Me />
        </div>
      </aside>
      <main><Outlet context={reminders} /></main>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [error, setError] = useState(null);
  const load = () => {
    setError(null);
    api('/auth/me').then(setSession).catch((e) => (e.status === 401 ? setSession(null) : setError(e.message)));
  };
  useEffect(() => {
    load();
    const out = () => setSession(null);
    window.addEventListener('signed-out', out);
    return () => window.removeEventListener('signed-out', out);
  }, []);

  if (session === undefined) {
    return (
      <div className="splash"><Logo />
        {error && <><p role="alert">{error}</p><button className="btn" onClick={load}>Try again</button></>}
      </div>
    );
  }
  let routes;
  if (!session) {
    routes = (
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/register" element={<Account key="new" isNew />} />
        <Route path="/login" element={<Account key="in" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  } else if (!session.family) {
    routes = <Setup />;
  } else {
    routes = (
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Today />} />
          <Route path="/dose/:medicine/:date/:time" element={<Dose />} />
          <Route path="/week" element={<Week />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/medicines/:id" element={<Medicines />} />
          <Route path="/family" element={<Family />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    );
  }
  return <SessionContext.Provider value={{ session, setSession }}>{routes}</SessionContext.Provider>;
}
