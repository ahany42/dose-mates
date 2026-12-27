import { useEffect, useRef, useState } from 'react';
import { Icon } from './Art.jsx';
import { useInstall } from './device.js';

// Steps for installing the app, one guide per device and browser. The drawings are sketches of each browser's screens.
const W = 300;
const HOST = window.location.host;

const ICONS = {
  kebab: 'M8 3h.01M8 8h.01M8 13h.01', dots: 'M3 8h.01M8 8h.01M13 8h.01', share: 'M8 1.5v9M5 4.500l3-3 3 3M5 7H3.500v7.500h9V7H11',
  install: 'M1.500 2.500h13v9h-13zM6 14.500h4M8 4.500V9M6 7l2 2 2-2', apps: 'M2 2h5v5H2zM9 9h5v5H9zM2 9h5v5H2zM11.500 2v5M9 4.500h5', burger: 'M2 4h12M2 8h12M2 12h12',
  back: 'M10.500 3l-5 5 5 5', fwd: 'M5.500 3l5 5-5 5', reload: 'M13 8a5 5 0 11-1.500-3.600M13 2v3h-3', book: 'M8 4C6.500 3 4 2.500 2 3v10c2-.5 4.500 0 6 1 1.500-1 4-1.500 6-1V3c-2-.5-4.500 0-6 1zM8 4v10',
  tabs: 'M2.500 5.500h8v8h-8zM5.500 2.500h8v8', house: 'M2 8l6-5.500L14 8M4 7v7h8V7', plusSq: 'M2 2h12v12H2zM8 5v6M5 8h6', copy: 'M5 5h9v9H5zM2 11V2h9', bookmark: 'M4 2h8v12l-4-3-4 3z',
  search: 'M7 12A5 5 0 107 2a5 5 0 000 10zM10.500 10.500L14 14', open: 'M9 2h5v5M14 2L7 9M12 10v4H2V4h4', clock: 'M8 14.500a6.500 6.500 0 100-13 6.500 6.500 0 000 13zM8 4v4l3 2', down: 'M8 2v9M4.500 7.500L8 11l3.500-3.500M2.500 14h11', plus: 'M8 2.500v11M2.500 8h11',
};

const Box = ({ x = 0, y = 0, w = W, h, c, r = 6 }) => <rect x={x} y={y} width={w} height={h} rx={r} className={`g-${c}`} />;
const Text = ({ x, y, c = '', at, children }) => <text x={x} y={y} textAnchor={at} className={`g-text ${c}`}>{children}</text>;
const Glyph = ({ name, x, y }) => <path d={ICONS[name]} transform={`translate(${x - 8} ${y - 8})`} className={name === 'kebab' || name === 'dots' ? 'g-dots' : 'g-icon'} />;
const AppIcon = ({ x, y, s }) => <image href="/icon-192.png" x={x} y={y} width={s} height={s} className="g-app-icon" />;
const Ring = ({ x, y, w, h, r = 9 }) => <Box x={x} y={y} w={w} h={h} r={r} c="ring" />;
const Spot = ({ x, y, r = 14 }) => <circle cx={x} cy={y} r={r} className="g-spot" />;
const Scene = ({ h, children }) => <svg viewBox={`0 0 ${W} ${h}`} aria-hidden="true"><Box h={h} r={0} c="screen" />{children}</svg>;
const Page = ({ y, h }) => (
  <>
    <Box x={16} y={y + 10} w={110} h={10} r={3} c="line" />
    {Array.from({ length: Math.max(0, Math.ceil((h - 38) / 13)) }, (_, i) => <Box key={i} x={16} y={y + 30 + i * 13} w={[258, 220, 244, 190][i % 4]} h={6} r={3} c="faint" />)}
  </>
);

// The top of a phone browser: the address, then its buttons.
const PhoneTop = ({ icons, on }) => {
  const at = (i) => W - 26 - (icons.length - 1 - i) * 30;
  return (
    <Scene h={124}>
      <Text x={18} y={15} c="small bold">9:41</Text>
      <Box x={12} y={24} w={W - 26 - icons.length * 30} h={30} r={15} c="field" /><Text x={28} y={43} c="small">{HOST}</Text>
      <Spot x={at(on)} y={39} />{icons.map((name, i) => <Glyph key={name} name={name} x={at(i)} y={39} />)}
      <Page y={62} h={62} />
    </Scene>
  );
};

const PhoneBottom = ({ icons, on }) => {
  const at = (i) => ((i + 0.5) * W) / icons.length;
  return (
    <Scene h={128}>
      <Page y={0} h={82} /><Box y={82} h={46} r={0} c="bar" />
      <Spot x={at(on)} y={104} />{icons.map((name, i) => <Glyph key={name} name={name} x={at(i)} y={104} />)}
    </Scene>
  );
};

const NewSafari = () => (
  <Scene h={132}>
    <Page y={0} h={76} /><Glyph name="back" x={26} y={104} />
    <Box x={48} y={88} w={204} h={32} r={16} c="field" /><Text x={150} y={108} c="small" at="middle">{HOST}</Text>
    <Spot x={274} y={104} /><Glyph name="dots" x={274} y={104} />
  </Scene>
);

const Rows = ({ rows, on, x, y, w }) => (
  <>
    <Box x={x} y={y} w={w} h={rows.length * 30 + 12} r={10} c="card" />
    {rows.map(([icon, label], i) => (
      <g key={label}>
        {i === on && <Ring x={x + 4} y={y + 6 + i * 30} w={w - 8} h={30} />}
        <Glyph name={icon} x={x + 20} y={y + 21 + i * 30} /><Text x={x + 36} y={y + 25 + i * 30} c={i === on ? 'bold' : ''}>{label}</Text>
      </g>
    ))}
  </>
);

const Menu = ({ rows, sub, low }) => {
  const on = rows.length - 1;
  const tall = rows.length * 30 + 12;
  const h = tall + (sub ? 90 : 50);
  return (
    <Scene h={h}>
      <Page y={0} h={h} />
      <Rows rows={rows} on={on} x={sub ? 10 : 94} y={low ? h - tall - 10 : 10} w={sub ? 180 : 196} />
      {sub && <Rows rows={sub} on={0} x={100} y={tall + 6} w={192} />}
    </Scene>
  );
};

const SHEET = [['copy', 'Copy'], ['book', 'Add to Reading List'], ['bookmark', 'Add Bookmark'], ['plusSq', 'Add to Home Screen']];
const ShareSheet = () => (
  <Scene h={220}>
    <Page y={0} h={60} /><Box h={220} r={0} c="dim" /><Box x={8} y={40} w={W - 16} h={190} r={14} c="sheet" />
    <AppIcon x={20} y={50} s={26} /><Text x={54} y={62} c="bold">DoseMates</Text><Text x={54} y={74} c="tiny">{HOST}</Text>
    {SHEET.map(([icon, label], i) => (
      <g key={label}>
        {i === 3 ? <Ring x={16} y={80 + i * 32} w={W - 32} h={28} /> : <Box x={16} y={80 + i * 32} w={W - 32} h={28} r={8} c="screen" />}
        <Text x={28} y={98 + i * 32} c={i === 3 ? 'bold' : ''}>{label}</Text><Glyph name={icon} x={W - 36} y={94 + i * 32} />
      </g>
    ))}
  </Scene>
);

const Confirm = ({ title, yes }) => (
  <Scene h={150}>
    <Page y={0} h={150} /><Box h={150} r={0} c="dim" /><Box x={30} y={20} w={240} h={112} r={12} c="card" />
    <Text x={46} y={44} c="bold">{title}</Text><AppIcon x={46} y={56} s={30} /><Text x={84} y={69}>DoseMates</Text><Text x={84} y={82} c="tiny">{HOST}</Text>
    <Text x={160} y={113} at="middle">Cancel</Text><Ring x={190} y={92} w={70} h={34} r={17} /><Box x={194} y={96} w={62} h={26} r={13} c="yes" /><Text x={225} y={113} c="bold white" at="middle">{yes}</Text>
  </Scene>
);

const AppleAdd = () => (
  <Scene h={116}>
    <Box h={116} r={0} c="bar" /><Text x={16} y={28}>Cancel</Text><Text x={150} y={28} c="bold" at="middle">Add to Home Screen</Text>
    <Ring x={W - 54} y={12} w={42} h={24} /><Text x={W - 33} y={28} c="bold" at="middle">Add</Text>
    <Box x={12} y={46} w={W - 24} h={58} r={10} c="screen" /><AppIcon x={22} y={53} s={44} /><Text x={78} y={72}>DoseMates</Text><Text x={78} y={92} c="tiny">{HOST}</Text>
  </Scene>
);

const HomeScreen = () => (
  <Scene h={150}>
    <Box h={150} r={0} c="wall" />
    {Array.from({ length: 10 }, (_, i) => {
      const x = 18 + (i % 5) * 56;
      const y = i < 5 ? 14 : 80;
      return i === 7
        ? <g key={i}><Ring x={x - 9} y={y - 5} w={58} h={64} r={12} /><AppIcon x={x} y={y} s={40} /><Text x={x + 20} y={y + 53} c="tiny bold" at="middle">DoseMates</Text></g>
        : <Box key={i} x={x} y={y} w={40} h={40} r={9} c="app" />;
    })}
  </Scene>
);

const DesktopBar = ({ icon, menu }) => (
  <Scene h={112}>
    <Box h={30} r={0} c="bar" /><Box x={10} y={6} w={124} h={24} r={7} c="screen" /><AppIcon x={18} y={11} s={14} /><Text x={38} y={22} c="tiny">DoseMates</Text>
    <Glyph name="back" x={16} y={49} /><Glyph name="fwd" x={38} y={49} /><Glyph name="reload" x={60} y={49} />
    {icon ? <Box x={76} y={36} w={186} h={26} r={13} c="field" /> : <Ring x={74} y={34} w={190} h={30} r={15} />}<Text x={90} y={53} c="small">{HOST}</Text>
    {icon && <Spot x={246} y={49} r={12} />}{icon && <Glyph name={icon} x={246} y={49} />}<Glyph name={menu} x={282} y={49} />
    <Page y={68} h={44} />
  </Scene>
);

const MacFileMenu = () => (
  <Scene h={172}>
    <Page y={22} h={150} /><Box h={22} r={0} c="bar" />
    <Text x={14} y={15} c="bold">Safari</Text><Ring x={54} y={2} w={40} h={18} r={5} /><Text x={74} y={15} c="bold" at="middle">File</Text><Text x={106} y={15}>Edit</Text><Text x={140} y={15}>View</Text>
    <Box x={54} y={24} w={170} h={140} r={8} c="card" />
    {['New Window', 'New Tab', 'Open File…', 'Add to Dock…', 'Close Window'].map((label, i) => (
      <g key={label}>{i === 3 && <Ring x={58} y={29 + i * 26} w={162} h={26} r={6} />}<Text x={68} y={46 + i * 26} c={i === 3 ? 'bold' : ''}>{label}</Text></g>
    ))}
  </Scene>
);

const DesktopDone = () => (
  <Scene h={150}>
    <Box h={150} r={0} c="wall" /><Box x={40} y={14} w={220} h={84} r={8} c="card" /><Box x={40} y={14} w={220} h={20} r={8} c="bar" />
    <AppIcon x={48} y={18} s={12} /><Text x={66} y={28} c="tiny">DoseMates</Text>
    <Box x={52} y={46} w={80} h={8} r={3} c="line" /><Box x={52} y={62} w={180} h={6} r={3} c="faint" /><Box x={52} y={76} w={150} h={6} r={3} c="faint" />
    <Box y={114} h={36} r={0} c="bar" />{[70, 104, 138, 172].map((x) => <Box key={x} x={x} y={119} w={26} h={26} c="line" />)}
    <Ring x={202} y={115} w={34} h={34} /><AppIcon x={206} y={119} s={26} />
  </Scene>
);

// Each step is [what to do, its drawing].
const HOME = [<>DoseMates is now on your home screen. Open it from there.</>, <HomeScreen />];
const APPLE_END = [
  [<>Scroll down the list and tap <b>Add to Home Screen</b>. If it isn't there, tap <b>View More</b> or <b>Edit Actions</b> first.</>, <ShareSheet />],
  [<>Tap <b>Add</b> at the top.</>, <AppleAdd />],
  HOME,
];
const TAB = ['plus', 'New tab'];
const HISTORY = ['clock', 'History'];
const DOWNLOADS = ['down', 'Downloads'];
const SAFARI_BAR = ['back', 'fwd', 'share', 'book', 'tabs'];
const DONE = [<>DoseMates opens in its own window, and you can find it with your other apps.</>, <DesktopDone />];
const chrome = [
  [<>At the end of the address bar, click the <b>install</b> icon: a small screen with an arrow.</>, <DesktopBar icon="install" menu="kebab" />],
  [<>No icon? Open the <b>⋮</b> menu, then <b>Cast, save, and share</b>, then <b>Install page as app</b>.</>, <Menu rows={[TAB, HISTORY, DOWNLOADS, ['share', 'Cast, save, and share']]} sub={[['install', 'Install page as app…'], ['open', 'Create shortcut…']]} />],
  [<>Click <b>Install</b>.</>, <Confirm title="Install app?" yes="Install" />],
  DONE,
];

const GUIDES = {
  iphone: { name: 'iPhone, Safari', steps: [
    [<>Next to the address at the bottom, tap <b>⋯</b>.</>, <NewSafari />],
    [<>Tap <b>Share</b>.</>, <Menu low rows={[['search', 'Find on Page'], ['plus', 'New Tab'], ['bookmark', 'Add Bookmark'], ['share', 'Share']]} />],
    ...APPLE_END,
  ], note: <>If you see a share button (a square with an arrow pointing up) instead of ⋯, tap it and go to step 3.</> },
  iphoneOld: { name: 'iPhone, Safari', steps: [[<>At the bottom, tap the <b>share</b> button: a square with an arrow pointing up. If the bar is hidden, scroll up a little.</>, <PhoneBottom icons={SAFARI_BAR} on={2} />], ...APPLE_END] },
  ipad: { name: 'iPad, Safari', steps: [[<>At the top, tap the <b>share</b> button: a square with an arrow pointing up. It may be inside the <b>⋯</b> menu.</>, <PhoneTop icons={['share', 'plus', 'tabs']} on={0} />], ...APPLE_END] },
  appleOther: { name: 'iPhone or iPad', steps: [[<>In <b>Chrome</b>, tap the share button in the address bar. In <b>Firefox</b> or <b>Edge</b>, open the menu and tap <b>Share</b>.</>, <PhoneTop icons={['share']} on={0} />], ...APPLE_END], note: <>If you can't find Add to Home Screen, open this page in Safari.</> },
  android: { name: 'Android, Chrome', steps: [
    [<>At the top, tap <b>⋮</b>.</>, <PhoneTop icons={['tabs', 'kebab']} on={1} />],
    [<>Tap <b>Install app</b>. On some phones it's called <b>Add to Home screen</b>.</>, <Menu rows={[TAB, HISTORY, DOWNLOADS, ['share', 'Share…'], ['install', 'Install app']]} />],
    [<>Tap <b>Install</b>.</>, <Confirm title="Install app" yes="Install" />], HOME,
  ] },
  samsung: { name: 'Android, Samsung Internet', steps: [
    [<>At the bottom, tap <b>☰</b>.</>, <PhoneBottom icons={['back', 'fwd', 'house', 'bookmark', 'tabs', 'burger']} on={5} />],
    [<>Tap <b>Add page to</b>.</>, <Menu low rows={[['bookmark', 'Bookmarks'], HISTORY, DOWNLOADS, ['plus', 'Add page to']]} />],
    [<>Tap <b>Home screen</b>, then <b>Add</b>.</>, <Menu low rows={[['bookmark', 'Bookmarks'], ['apps', 'Quick access'], ['house', 'Home screen']]} />], HOME,
  ] },
  androidFirefox: { name: 'Android, Firefox', steps: [
    [<>Next to the address, tap <b>⋮</b>.</>, <PhoneTop icons={['tabs', 'kebab']} on={1} />],
    [<>Tap <b>Add to Home screen</b>. It may be under <b>More</b>, or called <b>Install</b>.</>, <Menu rows={[TAB, ['bookmark', 'Bookmarks'], HISTORY, ['plusSq', 'Add to Home screen']]} />],
    [<>Tap <b>Add</b>.</>, <Confirm title="Add to Home screen" yes="Add" />], HOME,
  ] },
  chrome: { name: 'Computer, Chrome', steps: chrome },
  edge: { name: 'Computer, Edge', steps: [
    [<>At the end of the address bar, click <b>App available</b>: small squares with a plus.</>, <DesktopBar icon="apps" menu="dots" />],
    [<>No icon? Open the <b>⋯</b> menu, then <b>Apps</b>, then <b>Install this site as an app</b>.</>, <Menu rows={[TAB, HISTORY, DOWNLOADS, ['apps', 'Apps']]} sub={[['install', 'Install this site as an app'], ['apps', 'Manage apps']]} />],
    [<>Click <b>Install</b>.</>, <Confirm title="Install app" yes="Install" />], DONE,
  ] },
  macSafari: { name: 'Mac, Safari', steps: [
    [<>In the menu bar, choose <b>File</b>, then <b>Add to Dock</b>.</>, <MacFileMenu />],
    [<>Click <b>Add</b>.</>, <Confirm title="Add to Dock" yes="Add" />], DONE,
  ] },
  unsupported: { name: 'This browser', copy: true, steps: [
    [<>This browser can't install DoseMates. Copy the address.</>, <DesktopBar menu="burger" />],
    [<>Paste it into Chrome or Edge, sign in, and click <b>Download now</b> there.</>, <DesktopBar menu="kebab" />],
  ] },
  inApp: { name: 'Inside another app', copy: true, steps: [
    [<>You're viewing DoseMates inside another app, which can't install it. Tap <b>⋯</b> or <b>⋮</b> at the top.</>, <PhoneTop icons={['dots']} on={0} />],
    [<>Tap <b>Open in browser</b>, or copy the address and paste it into your browser. Then sign in and tap <b>Download now</b> there.</>, <Menu rows={[['reload', 'Refresh'], ['copy', 'Copy link'], ['share', 'Share'], ['open', 'Open in browser']]} />],
  ] },
};

function guideFor() {
  const ua = navigator.userAgent;
  const ipad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const version = Number(ua.match(/Version\/(\d+)/)?.[1] ?? 0);
  if (/FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|TikTok|; wv\)/i.test(ua)) return 'inApp';
  if (ipad || /iPhone|iPod/.test(ua)) {
    if (/CriOS|FxiOS|EdgiOS/.test(ua)) return 'appleOther';
    if (ipad) return 'ipad';
    return version >= 26 ? 'iphone' : 'iphoneOld';
  }
  if (/Android/.test(ua)) return /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox/.test(ua) ? 'androidFirefox' : 'android';
  if (/Firefox/.test(ua)) return 'unsupported';
  if (/Edg\//.test(ua)) return 'edge';
  if (/Macintosh/.test(ua) && !/Chrome/.test(ua)) return version >= 17 ? 'macSafari' : 'unsupported';
  return 'chrome';
}

function Guide({ onClose }) {
  const { name, steps, note, copy } = GUIDES[guideFor()];
  const dialog = useRef(null);
  const title = useRef(null);
  const [copied, setCopied] = useState(null);
  useEffect(() => {
    const box = dialog.current;
    box.showModal();
    title.current.focus({ preventScroll: true });
    return () => box.close();
  }, []);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.origin); setCopied('Copied'); } catch { setCopied(window.location.origin); }
  };
  return (
    <dialog className="guide" ref={dialog} onClose={(event) => event.target === dialog.current && !dialog.current.open && onClose()} aria-labelledby="guide-title">
      <h2 id="guide-title" ref={title} tabIndex={-1}>Download DoseMates</h2>
      <small>{name}</small>
      <ol>{steps.map(([text, drawing], i) => <li key={i}><p>{text}</p>{drawing}</li>)}</ol>
      {note && <p className="summary">{note}</p>}
      <div className="actions">
        {copy && <button className="btn small" onClick={copyLink} aria-live="polite">{copied ?? 'Copy address'}</button>}
        <button className="btn ghost small" onClick={() => dialog.current.close()}>Close</button>
      </div>
    </dialog>
  );
}

// Opens the browser's own install window where there is one, and the steps everywhere else.
export default function Download() {
  const { installed, install } = useInstall();
  const [open, setOpen] = useState(false);
  if (installed) return null;
  return (
    <>
      <button className="btn small" onClick={async () => { if (!(await install())) setOpen(true); }}><Icon name="install" size={20} />Download now</button>
      {open && <Guide onClose={() => setOpen(false)} />}
    </>
  );
}
