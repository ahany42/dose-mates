const INK = '#3A1D3F';
export const PEOPLE = {
  rose: { label: 'Older woman with glasses', bg: '#FF9E8A', skin: '#F0C09A', hair: '#F4F0F2', top: '#B3245F', glasses: true, bun: true },
  adam: { label: 'Older man with glasses', bg: '#CFE3B4', skin: '#E0AC80', hair: '#E9E4E8', top: '#2F6F8F', glasses: true, beard: true },
  sara: { label: 'Woman with long hair', bg: '#FFD98A', skin: '#D99B6C', hair: '#4A2530', top: '#2F6F8F', long: true },
  omar: { label: 'Man with a beard', bg: '#BFDDE8', skin: '#C98A5B', hair: '#2B1A22', top: '#E8743B', beard: true },
  lina: { label: 'Woman with a bun', bg: '#F7C1D3', skin: '#E3A97C', hair: '#7A3B22', top: INK, bun: true },
  sam: { label: 'Person with short hair', bg: '#D9CCEE', skin: '#A86B43', hair: '#1F1418', top: '#FFC845' },
};

function Figure({ who }) {
  const p = PEOPLE[who] ?? PEOPLE.sara;
  return (
    <>
      {p.bun && <circle cx="50" cy="16" r="11" fill={p.hair} />}
      {p.long && <path d="M24 46C24 16 76 16 76 46L79 78H21Z" fill={p.hair} />}
      <path d="M14 104C14 80 32 74 50 74S86 80 86 104Z" fill={p.top} />
      <path d="M42 62H58V76C58 82 42 82 42 76Z" fill={p.skin} />
      <ellipse cx="50" cy="48" rx="21" ry="24" fill={p.skin} />
      {p.beard && <path d="M29 50C30 78 70 78 71 50C66 60 60 58 50 58S34 60 29 50Z" fill={p.hair} />}
      <path d="M27 46C25 18 75 18 73 46C66 40 62 33 57 31C48 38 36 38 27 46Z" fill={p.hair} />
      <circle cx="42" cy="48" r="2.6" fill="#2B1A22" /><circle cx="58" cy="48" r="2.6" fill="#2B1A22" />
      {p.glasses && <g fill="none" stroke={INK} strokeWidth="2"><circle cx="41.5" cy="48" r="7.5" /><circle cx="58.5" cy="48" r="7.5" /></g>}
      <path d="M43 60Q50 67 57 60" fill="none" stroke={p.beard && !p.glasses ? '#fff' : '#8C3B3B'} strokeWidth="2.6" strokeLinecap="round" />
    </>
  );
}

export const Face = ({ who, size = 40 }) => (
  <svg className="face" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill={(PEOPLE[who] ?? PEOPLE.sara).bg} />
    <Figure who={who} />
  </svg>
);

export const HeroArt = ({ who }) => (
  <svg className="hero-art" viewBox="0 0 342 250" aria-hidden="true">
    <ellipse cx="171" cy="232" rx="160" ry="16" fill="#F08F7C" />
    <svg x="0" y="0" width="240" height="232" viewBox="0 4 100 98"><Figure who={who} /></svg>
    <path d="M226 134H286L279 232H233Z" fill="#fff" opacity=".75" />
    <path d="M229 168H283L279 232H233Z" fill="#8CC8DC" /><ellipse cx="256" cy="168" rx="27" ry="5" fill="#BFE3EE" />
    <ellipse cx="310" cy="226" rx="20" ry="10" fill={INK} /><ellipse cx="310" cy="221" rx="20" ry="10" fill="#fff" />
    <path d="M297 221H323" stroke={INK} strokeWidth="2" />
  </svg>
);

export const Logo = () => (
  <span className="logo">
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-35 20 20)"><rect x="2" y="11" width="36" height="18" rx="9" fill="#fff" /><path d="M20 11H29A9 9 0 0129 29H20Z" fill="#B3245F" /></g></svg>
    DoseMates
  </span>
);

const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18',
  today: 'M12 8a4 4 0 100 8 4 4 0 000-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  week: 'M7 5h10a3 3 0 013 3v9a3 3 0 01-3 3H7a3 3 0 01-3-3V8a3 3 0 013-3zM4 10h16M8 3v4M16 3v4',
  pill: 'M6.5 8h11a4 4 0 010 8h-11a4 4 0 010-8zM12 8v8',
  family: 'M9 4.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3.5 3.5 0 010 6.5M18 14.5c2 .8 3 2.7 3 5.5',
  bell: 'M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 21h4', install: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14',
};
export const Icon = ({ name, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
