import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';
import { api } from './api.js';
import { Face, Icon, Logo } from './Art.jsx';
import { useInstall, useReminders } from './device.js';
import { Account, Setup, Welcome } from './pages/Start.jsx';
import Today from './pages/Today.jsx';
import Dose from './pages/Dose.jsx';
import Week from './pages/Week.jsx';
import Medicines from './pages/Medicines.jsx';
import Family from './pages/Family.jsx';
import { Problem, useAction } from './parts.jsx';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

function InstallCard() {
  const { state, install } = useInstall();
  if (state === 'installed' || state === 'unavailable') return null;
  return (
    <div className="side-card">
      <strong>Keep it one click away</strong>
      {state === 'ready' ? (
        <>
          <span>DoseMates opens in its own window, like any other app.</span>
          <button className="btn small" onClick={install}><Icon name="install" size={20} />Install app</button>
        </>
      ) : <span>In Safari, tap Share, then Add to Home Screen.</span>}
    </div>
  );
}

function Me() {
  const { session: { user }, setSession } = useSession();
  const { busy, error, run } = useAction();
  const signOut = () => run(async () => { await api('/auth/logout', { method: 'POST' }); setSession(null); });
  return (
    <div className="side-card">
      <div className="me"><Face who={user.face} size={44} /><strong className="grow">{user.name}</strong></div>
      <Problem>{error}</Problem>
      <button className="btn ghost small" disabled={busy} onClick={signOut}><Icon name="out" size={20} />Sign out</button>
    </div>
  );
}

const LINKS = [['/', 'Today', 'today'], ['/week', 'Week', 'week'], ['/medicines/new', 'Add', 'plus'], ['/medicines', 'Medicines', 'pill'], ['/family', 'Family', 'family']];

function Shell() {
  const { session } = useSession();
  const reminders = useReminders(session);
  return (
    <div className="shell">
      <aside className="side">
        <Logo />
        <nav aria-label="Main">
          {LINKS.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end className={label === 'Add' ? 'only-phone' : undefined}><Icon name={icon} />{label}</NavLink>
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
          <InstallCard />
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
