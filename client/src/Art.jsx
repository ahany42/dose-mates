import { Link } from 'react-router-dom';
import { PETS, PetFigure } from './Pets.jsx';

const INK = '#3A1D3F';
export const PEOPLE = {
  rose: { label: 'Older woman with glasses', bg: '#FF9E8A', skin: '#F0C09A', hair: '#F4F0F2', top: '#B3245F', glasses: true, bun: true },
  adam: { label: 'Older man with glasses', bg: '#CFE3B4', skin: '#E0AC80', hair: '#E9E4E8', top: '#2F6F8F', glasses: true, beard: true },
  sara: { label: 'Woman with long hair', bg: '#FFD98A', skin: '#D99B6C', hair: '#4A2530', top: '#2F6F8F', long: true },
  omar: { label: 'Man with a beard', bg: '#BFDDE8', skin: '#C98A5B', hair: '#2B1A22', top: '#E8743B', beard: true },
  lina: { label: 'Woman with a bun', bg: '#F7C1D3', skin: '#E3A97C', hair: '#7A3B22', top: INK, bun: true },
  sam: { label: 'Person with short hair', bg: '#D9CCEE', skin: '#A86B43', hair: '#1F1418', top: '#FFC845' },
  mona: { label: 'Woman in a headscarf', bg: '#CDE7DD', skin: '#E0AC80', hair: '#7A4B9A', top: '#7A4B9A', scarf: true },
  zahra: { label: 'Older woman in a headscarf and glasses', bg: '#FFE3B0', skin: '#C98A5B', hair: '#2F6F8F', top: '#2F6F8F', scarf: true, glasses: true },
  maya: { label: 'Woman with curly hair', bg: '#FFC9A3', skin: '#8A5534', hair: '#2B1A22', top: '#B3245F', curls: true },
  nora: { label: 'Woman with long red hair', bg: '#C5DCF2', skin: '#F3CDB0', hair: '#C4552D', top: '#3F7D58', long: true },
  jo: { label: 'Older person with curly grey hair', bg: '#E6D2F0', skin: '#7A4A2E', hair: '#CFC8CE', top: '#E8743B', curls: true, glasses: true },
  karim: { label: 'Bald man with a beard', bg: '#F6D66B', skin: '#B87A4E', hair: '#2B1A22', top: '#3F7D58', bald: true, beard: true },
  leo: { label: 'Man with a moustache', bg: '#D5E8A8', skin: '#E3B48C', hair: '#6B4226', top: '#B3245F', moustache: true },
  ziad: { label: 'Boy in a cap', bg: '#FFB8A8', skin: '#D99B6C', hair: '#2B1A22', top: '#FFFFFF', cap: '#2F6F8F' },
  nabil: { label: 'Man with black and grey hair and beard, glasses and a blazer', bg: '#A9C9C4', portrait: true },
  yara: { label: 'Girl with pigtails and freckles', bg: '#BFE3EE', skin: '#F0C09A', hair: '#A8552F', top: '#FFC845', pigtails: '#B3245F', freckles: true },
  hana: { label: 'Woman in a pink headscarf', bg: '#D9CCEE', skin: '#E8B48F', hair: '#E27A97', top: '#E27A97', scarf: true },
  dina: { label: 'Woman with a black bob and a fringe', bg: '#FFB8A8', skin: '#F3CDB0', hair: '#1F1A20', top: '#3F7D58', bob: true, fringe: true },
  malik: { label: 'Man with an afro', bg: '#CFE3B4', skin: '#7A4A2E', hair: '#1F1418', top: '#FFFFFF', afro: true },
  salma: { label: 'Woman with a blonde ponytail', bg: '#C5DCF2', skin: '#F0C09A', hair: '#E3B04B', top: '#7A4B9A', ponytail: true },
  fouad: { label: 'Older bald man with a white moustache and glasses', bg: '#F7C1D3', skin: '#D99B6C', hair: '#F4F0F2', top: '#3F7D58', bald: true, moustache: true, glasses: true },
  amina: { label: 'Woman with braids and gold earrings', bg: '#F6D66B', skin: '#8A5534', hair: '#2B1A22', top: '#D9486E', braids: true, earrings: '#FFF1C4' },
  youssef: { label: 'Boy in a woolly hat', bg: '#CDE7DD', skin: '#C98A5B', hair: '#2B1A22', top: INK, beanie: '#2F6F8F' },
  layla: { label: 'Older woman with a grey bob and pearls', bg: '#FFC9A3', skin: '#E3B48C', hair: '#BDB6BE', top: '#2F6F8F', bob: true, earrings: '#FFFFFF', pearls: true },
};

// Drawn from a photo, so he has his own shapes.
const Nabil = () => (
  <>
    <path d="M5 104C6 86 18 80 35 75H65C82 80 94 86 95 104Z" fill="#5A544B" />
    <path d="M73 77.5L81 80.5Q87 90 88 104H80Q79 90 73 77.5Z" fill="#26232B" />
    <path d="M36 74H64L70 104H30Z" fill="#1F1A20" />
    <path d="M34 75L22 85L27 89L23 92L38 104H41ZM66 75L75 85L71 89L74 92L64 104H60Z" fill="#454037" />
    <path d="M37 62H63V77Q58 85 50 85T37 77Z" fill="#D39C78" />
    <path d="M36 74L50 85L42 93L32 80ZM64 74L50 85L58 93L68 80Z" fill="#352F39" />
    <path d="M50 86V104" stroke="#46404A" strokeWidth="1.2" /><circle cx="51.5" cy="95" r="1.2" fill="#D8D3D6" />
    <ellipse cx="29" cy="47" rx="4" ry="7" fill="#DE9F7F" /><ellipse cx="71" cy="47" rx="4" ry="7" fill="#DE9F7F" />
    <path d="M30 34C30 17 70 17 70 34V55C70 67 61 75 50 75S30 67 30 55Z" fill="#E8B48F" />
    <path d="M29.5 41C27 26 34 15 50 15S73 26 70.5 41L68.5 36C68 29 65 25 60 23.5Q50 21 40 23.5C35 25 32 29 31.5 36Z" fill="#2B272C" />
    <path d="M35 25Q36.5 21.5 39.5 19.5M38 23.2Q39.5 20.5 42.5 18.3M42.5 21.8Q43.5 19 46.5 17M46 20.5Q47 18.5 49 17.5M49.5 21.3Q50.5 18.5 53.5 16.8M54 20.8Q55 19 57 18.2M57 22Q58.5 19.8 60.5 19.2M61.5 23Q62.5 21.5 64 21.3M65 25.5Q65.5 24.3 66.5 24" fill="none" stroke="#A39D9F" strokeWidth=".75" strokeLinecap="round" />
    <path fillRule="evenodd" d="M30 49V55C30 67 39 75 50 75S70 67 70 55V49C69 56 66 60 61 58C58 54.5 54 54 50 55C46 54 42 54.5 39 58C34 60 31 56 30 49ZM42 59Q50 61 58 59Q58 65 50 65T42 59Z" fill="#3B363A" />
    <path d="M39.5 60.5C41 55 46 54.5 50 56C54 54.5 59 55 60.5 60.5Q56 58 50 58.5Q44 58 39.5 60.5Z" fill="#2B272C" />
    <path d="M31.5 57L32.5 61M34 61.5L35.5 65.5M36.5 60.5L38 64M37.5 67L40 70M40 64L41.5 67.5M43 68L44.5 71.5M46.5 67L47.2 70M50 68.5V72.5M53.5 67L52.8 70M57 68L55.5 71.5M60 64L58.5 67.5M62.5 67L60 70M63.5 60.5L62 64M66 61.5L64.5 65.5M68.5 57L67.5 61M43.5 57.8L45.5 56.7M56.5 57.8L54.5 56.7" fill="none" stroke="#A39D9F" strokeWidth=".75" strokeLinecap="round" />
    <path d="M36 37.5Q41 35.5 46 37M54 37Q59 35.5 64 37.5" fill="none" stroke="#2B272C" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="41" cy="45" r="2.3" fill="#2B1A22" /><circle cx="59" cy="45" r="2.3" fill="#2B1A22" />
    <path d="M46.5 51.5Q50 54.5 53.5 51.5" fill="none" stroke="#C98B69" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M33 40.5H48L47 48.5Q46.5 51 44 51H37.5Q35 51 34.5 48.5ZM52 40.5H67L65.5 48.5Q65 51 62.5 51H56Q53.5 51 53 48.5ZM48 42H52M33 41.5L29.5 42.5M67 41.5L70.5 42.5" fill="none" stroke="#1F1A20" strokeWidth="2" strokeLinejoin="round" />
    <path d="M43 60Q50 63.5 57 60" fill="none" stroke="#A5524C" strokeWidth="2" strokeLinecap="round" />
  </>
);

function Figure({ who }) {
  if (PETS[who]) return <PetFigure who={who} />;
  const p = PEOPLE[who] ?? PEOPLE.sara;
  if (p.portrait) return <Nabil />;
  return (
    <>
      {p.scarf && <path d="M20 50C18 10 82 10 80 50C80 66 84 78 88 90H12C16 78 20 66 20 50Z" fill={p.hair} />}
      {p.curls && [[27, 40], [30, 26], [42, 17], [58, 17], [70, 26], [73, 40], [25, 54], [75, 54]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="12" fill={p.hair} />)}
      {p.bun && <circle cx="50" cy="16" r="11" fill={p.hair} />}
      {p.long && <path d="M24 46C24 16 76 16 76 46L79 78H21Z" fill={p.hair} />}
      {p.afro && <circle cx="50" cy="37" r="30" fill={p.hair} />}
      {p.bob && <path d="M24 46C22 14 78 14 76 46V63Q76 69 70 69H30Q24 69 24 63Z" fill={p.hair} />}
      {p.ponytail && <path d="M60 25C74 14 92 24 90 46C89 58 86 66 78 72C81 60 78 48 68 40Z" fill={p.hair} />}
      {p.pigtails && <><path d="M28 38C10 34 8 56 16 68C24 64 30 54 28 38ZM72 38C90 34 92 56 84 68C76 64 70 54 72 38Z" fill={p.hair} /><circle cx="26" cy="39" r="4" fill={p.pigtails} /><circle cx="74" cy="39" r="4" fill={p.pigtails} /></>}
      <path d="M14 104C14 80 32 74 50 74S86 80 86 104Z" fill={p.top} />
      <path d="M42 62H58V76C58 82 42 82 42 76Z" fill={p.skin} />
      <ellipse cx="50" cy="48" rx="21" ry="24" fill={p.skin} />
      {p.pearls && [[40, 79], [44.5, 82.5], [50, 84], [55.5, 82.5], [60, 79]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" fill="#fff" />)}
      {p.freckles && [[35, 55], [38, 57], [36.5, 59], [65, 55], [62, 57], [63.5, 59]].map(([x, y]) => <circle key={x} cx={x} cy={y} r=".9" fill="#C4774A" />)}
      {p.beard && <path d="M29 50C30 78 70 78 71 50C66 60 60 58 50 58S34 60 29 50Z" fill={p.hair} />}
      {p.scarf && <path fillRule="evenodd" d="M24 50C22 14 78 14 76 50C76 68 70 82 50 86C30 82 24 68 24 50ZM50 31C37 31 32 40 32 50C32 63 40 71 50 71S68 63 68 50C68 40 63 31 50 31Z" fill={p.hair} />}
      {!p.scarf && !p.bald && !p.fringe && !p.afro && <path d="M27 46C25 18 75 18 73 46C66 40 62 33 57 31C48 38 36 38 27 46Z" fill={p.hair} />}
      {p.afro && <path d="M27 48C24 14 76 14 73 48C70 38 62 33 50 33S30 38 27 48Z" fill={p.hair} />}
      {p.fringe && <path d="M27 48C24 14 76 14 73 48L70 41H30Z" fill={p.hair} />}
      {p.braids && [27, 73].map((x) => [48, 56, 64, 72, 80].map((y) => <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="5" ry="5.5" fill={p.hair} />))}
      {p.braids && <path d="M22.5 84H31.5M68.5 84H77.5" stroke="#FFC845" strokeWidth="3" strokeLinecap="round" />}
      {p.earrings && <><circle cx={p.braids ? 34 : 29} cy="60" r="2.4" fill={p.earrings} /><circle cx={p.braids ? 66 : 71} cy="60" r="2.4" fill={p.earrings} /></>}
      {p.beanie && <><circle cx="50" cy="13" r="5.5" fill="#FFC845" /><path d="M27 38C26 10 74 10 73 38Z" fill={p.beanie} /><rect x="25" y="31" width="50" height="10" rx="4" fill="#FFC845" /></>}
      {p.cap && <path d="M27 38C27 14 73 14 73 38H88C89 42 86 43 82 43H27Z" fill={p.cap} />}
      {p.moustache && <path d="M38 60C41 54 47 54 50 57C53 54 59 54 62 60C57 62 53 61 50 59C47 61 43 62 38 60Z" fill={p.hair} />}
      <circle cx="42" cy="48" r="2.6" fill="#2B1A22" /><circle cx="58" cy="48" r="2.6" fill="#2B1A22" />
      {p.glasses && <g fill="none" stroke={INK} strokeWidth="2"><circle cx="41.5" cy="48" r="7.5" /><circle cx="58.5" cy="48" r="7.5" /></g>}
      <path d={p.moustache ? 'M45 64Q50 68 55 64' : 'M43 60Q50 67 57 60'} fill="none" stroke={p.beard && !p.glasses ? '#fff' : '#8C3B3B'} strokeWidth="2.6" strokeLinecap="round" />
    </>
  );
}

export const Face = ({ who, size = 40 }) => (
  <svg className="face" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill={(PETS[who] ?? PEOPLE[who] ?? PEOPLE.sara).bg} />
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
  <Link className="logo" to="/" aria-label="Dose Mates, home">
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-35 20 20)"><rect x="2" y="11" width="36" height="18" rx="9" fill="#fff" /><path d="M20 11H29A9 9 0 0129 29H20Z" fill="#B3245F" /></g></svg>
    Dose Mates
  </Link>
);

const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M6 9l6 6 6-6', close: 'M6 6l12 12M18 6L6 18',
  today: 'M12 8a4 4 0 100 8 4 4 0 000-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  week: 'M7 5h10a3 3 0 013 3v9a3 3 0 01-3 3H7a3 3 0 01-3-3V8a3 3 0 013-3zM4 10h16M8 3v4M16 3v4',
  pill: 'M6.5 8h11a4 4 0 010 8h-11a4 4 0 010-8zM12 8v8',
  family: 'M9 4.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3.5 3.5 0 010 6.5M18 14.5c2 .8 3 2.7 3 5.5',
  out: 'M14 5H7a2 2 0 00-2 2v10a2 2 0 002 2h7M11 12h10M17.5 8.5L21 12l-3.5 3.5', paw: 'M12 12c-3 0-5.5 3-5.5 5.5 0 3 3.500 1.8 5.5 1.8s5.5 1.200 5.5-1.8C17.5 15 15 12 12 12zM5 9v1.5M9.5 5v2M14.5 5v2M19 9v1.5', bell: 'M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 21h4', install: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14',
};
export const Icon = ({ name, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
