const DARK = '#2B1A22';

// Every animal is a few shared shapes in its own colours. The API keeps the same list of names.
export const PETS = {
  dog: { label: 'Dog', group: 'Dogs', bg: '#CFE3B4', fur: '#D9964F', ears: 'flop', ear: '#A8652E', muzzle: '#F6E0C2', tongue: true },
  labrador: { label: 'Labrador', group: 'Dogs', bg: '#BFDDE8', fur: '#F0D08C', ears: 'flop', ear: '#DDB366', muzzle: '#FBEBC8', tongue: true },
  dalmatian: { label: 'Dalmatian', group: 'Dogs', bg: '#FFB8A8', fur: '#FFFFFF', ears: 'flop', ear: DARK, muzzle: '#FFFFFF', spots: DARK },
  husky: { label: 'Husky', group: 'Dogs', bg: '#D9CCEE', fur: '#7F8796', ears: 'point', ear: '#5E6573', mask: '#FFFFFF', muzzle: '#FFFFFF', eye: '#3C8FC2' },
  poodle: { label: 'Poodle', group: 'Dogs', bg: '#FFD98A', fur: '#F1E4DA', ears: 'curl', ear: '#DCC6B6', muzzle: '#FBF4EE', wool: '#DCC6B6' },
  pug: { label: 'Pug', group: 'Dogs', bg: '#F7C1D3', fur: '#E8C79A', ears: 'fold', ear: '#4A3630', muzzle: '#4A3630', mouth: '#F7C1D3' },
  cat: { label: 'Ginger cat', group: 'Cats', bg: '#BFDDE8', fur: '#EE9A47', ears: 'point', ear: '#F7C1B0', muzzle: '#FCE3C6', stripes: '#C96F22', whiskers: true },
  greycat: { label: 'Grey cat', group: 'Cats', bg: '#FFD98A', fur: '#9BA0AC', ears: 'point', ear: '#F2B8C0', muzzle: '#E9EBEF', stripes: '#6E7482', whiskers: true },
  blackcat: { label: 'Black cat', group: 'Cats', bg: '#CFE3B4', fur: '#33293A', ears: 'point', ear: '#7A5A78', muzzle: '#4B3F53', whiskers: true, eye: '#FFC845', mouth: '#FFFFFF' },
  whitecat: { label: 'White cat', group: 'Cats', bg: '#F7C1D3', fur: '#FFFFFF', ears: 'point', ear: '#F9C6CF', muzzle: '#F6EEF0', whiskers: true, eye: '#3C8FC2' },
  siamese: { label: 'Siamese cat', group: 'Cats', bg: '#D9CCEE', fur: '#F3E4CF', ears: 'point', ear: '#5B4036', mask: '#7A5949', muzzle: '#6A4B3D', whiskers: true, eye: '#5DB4E0', mouth: '#FFFFFF' },
  rabbit: { label: 'Rabbit', group: 'Small animals', bg: '#CFE3B4', fur: '#F4EEEA', ears: 'long', ear: '#F7C1C9', muzzle: '#FFFFFF', teeth: true, whiskers: true },
  brownrabbit: { label: 'Brown rabbit', group: 'Small animals', bg: '#FFC9A3', fur: '#A9764F', ears: 'long', ear: '#E3B79B', muzzle: '#EAD2BE', teeth: true, whiskers: true },
  hamster: { label: 'Hamster', group: 'Small animals', bg: '#BFDDE8', fur: '#E9A95C', ears: 'round', ear: '#F6C9B3', muzzle: '#FFF6EA', cheeks: '#FFF6EA', teeth: true },
  guineapig: { label: 'Guinea pig', group: 'Small animals', bg: '#FFB8A8', fur: '#FFFFFF', ears: 'fold', ear: '#D9A08A', patch: '#8E5A34', muzzle: '#F8E9DE', teeth: true },
  mouse: { label: 'Mouse', group: 'Small animals', bg: '#FFD98A', fur: '#B9B4BF', ears: 'big', ear: '#F6C4CE', muzzle: '#E6E2EA', whiskers: true, teeth: true },
  rat: { label: 'Rat', group: 'Small animals', bg: '#D5E8A8', fur: '#7C6F70', ears: 'round', ear: '#EBB3B0', muzzle: '#B5A8A8', whiskers: true, teeth: true },
  chinchilla: { label: 'Chinchilla', group: 'Small animals', bg: '#F7C1D3', fur: '#8E95A5', ears: 'big', ear: '#C9A9B2', muzzle: '#DDE0E7', cheeks: '#A9AFBC', whiskers: true },
  ferret: { label: 'Ferret', group: 'Small animals', bg: '#CDE7DD', fur: '#EADCC6', ears: 'round', ear: '#FFFFFF', mask: '#6B4C3B', muzzle: '#FFFFFF' },
  hedgehog: { label: 'Hedgehog', group: 'Small animals', bg: '#F6D66B', fur: '#EED2B0', ears: 'round', ear: '#C99B73', spikes: '#6B4A38', muzzle: '#F9E8D2' },
  squirrel: { label: 'Squirrel', group: 'Small animals', bg: '#C5DCF2', fur: '#C4673A', ears: 'point', ear: '#F3C3A2', muzzle: '#FBE6D3', teeth: true },
  parrot: { label: 'Parrot', group: 'Birds', kind: 'bird', bg: '#CDE7DD', fur: '#D8343F', wing: '#2F6F8F', belly: '#FFC845', beak: 'hook', beakColor: '#F6EBDD', eyePatch: '#FFFFFF' },
  budgie: { label: 'Budgie', group: 'Birds', kind: 'bird', bg: '#FFB8A8', fur: '#8CCB4E', wing: '#4C8F3A', belly: '#B7E37D', beak: 'hook', beakColor: '#F2A93B', brow: '#FFE77A' },
  bluebudgie: { label: 'Blue budgie', group: 'Birds', kind: 'bird', bg: '#FFE3B0', fur: '#5AA9DC', wing: '#32719E', belly: '#A5D6F3', beak: 'hook', beakColor: '#F2A93B', brow: '#FFFFFF' },
  cockatiel: { label: 'Cockatiel', group: 'Birds', kind: 'bird', bg: '#D9CCEE', fur: '#FBE88B', wing: '#8E95A5', belly: '#C9CDD6', beak: 'hook', beakColor: '#9A8F8B', crest: '#F2CF3F', cheeks: '#F08A4B' },
  cockatoo: { label: 'Cockatoo', group: 'Birds', kind: 'bird', bg: '#BFDDE8', fur: '#FFFFFF', wing: '#E6E2EA', belly: '#F6F3F8', beak: 'hook', beakColor: '#3F3A44', crest: '#FFC845' },
  canary: { label: 'Canary', group: 'Birds', kind: 'bird', bg: '#C5DCF2', fur: '#FFD84A', wing: '#E9B21F', belly: '#FFE88F', beak: 'cone', beakColor: '#EE8A3C' },
  pigeon: { label: 'Pigeon', group: 'Birds', kind: 'bird', bg: '#CFE3B4', fur: '#8790A3', wing: '#6A7286', belly: '#6E9A8F', beak: 'cone', beakColor: '#3F3A44', eye: '#D9622B' },
  chicken: { label: 'Chicken', group: 'Birds', kind: 'bird', bg: '#F6D66B', fur: '#FFFFFF', wing: '#EADFD6', belly: '#F8F1EB', beak: 'cone', beakColor: '#F2A93B', comb: '#D8343F' },
  duck: { label: 'Duck', group: 'Birds', kind: 'bird', bg: '#BFDDE8', fur: '#3F7D58', wing: '#8B6B52', belly: '#C9B29B', beak: 'flat', beakColor: '#F2B53B' },
  goose: { label: 'Goose', group: 'Birds', kind: 'bird', bg: '#D5E8A8', fur: '#FFFFFF', wing: '#E3DEE6', belly: '#F6F3F8', beak: 'flat', beakColor: '#EE8A3C' },
  tortoise: { label: 'Tortoise', group: 'Reptiles and amphibians', kind: 'shell', bg: '#FFD98A', fur: '#A9B768', shell: '#8B6B3C', mark: '#B9945A' },
  turtle: { label: 'Turtle', group: 'Reptiles and amphibians', kind: 'shell', bg: '#BFDDE8', fur: '#6FB36B', shell: '#3F7D58', mark: '#6FA66E' },
  lizard: { label: 'Gecko', group: 'Reptiles and amphibians', kind: 'lizard', bg: '#F7C1D3', fur: '#F2C14E', mark: '#8E5A34' },
  beardeddragon: { label: 'Bearded dragon', group: 'Reptiles and amphibians', kind: 'lizard', bg: '#CDE7DD', fur: '#D9A05B', mark: '#A66A33', beard: '#7A4A2E' },
  chameleon: { label: 'Chameleon', group: 'Reptiles and amphibians', kind: 'lizard', bg: '#FFC9A3', fur: '#5FAE4F', mark: '#2F8F7F', crest: '#3F7D3A' },
  snake: { label: 'Snake', group: 'Reptiles and amphibians', kind: 'snake', bg: '#D9CCEE', fur: '#6FAE4B', mark: '#FFC845' },
  cornsnake: { label: 'Corn snake', group: 'Reptiles and amphibians', kind: 'snake', bg: '#CFE3B4', fur: '#E8743B', mark: '#B3245F' },
  frog: { label: 'Frog', group: 'Reptiles and amphibians', kind: 'frog', bg: '#FFB8A8', fur: '#6CBF57', belly: '#D8F0B8' },
  axolotl: { label: 'Axolotl', group: 'Reptiles and amphibians', kind: 'axolotl', bg: '#C5DCF2', fur: '#F9C3CF', gill: '#D9486E' },
  goldfish: { label: 'Goldfish', group: 'Fish and other animals', kind: 'fish', bg: '#BFE3EE', fur: '#F28C38', fin: '#F9B66B' },
  betta: { label: 'Betta fish', group: 'Fish and other animals', kind: 'fish', bg: '#CDE7DD', fur: '#5B4BB5', fin: '#D8436F', long: true },
  clownfish: { label: 'Clownfish', group: 'Fish and other animals', kind: 'fish', bg: '#C5DCF2', fur: '#F26B2E', fin: '#F26B2E', bands: '#FFFFFF' },
  snail: { label: 'Snail', group: 'Fish and other animals', kind: 'snail', bg: '#D5E8A8', fur: '#E8CFA6', shell: '#B9683C', mark: '#7F4323' },
  crab: { label: 'Crab', group: 'Fish and other animals', kind: 'crab', bg: '#FFE3B0', fur: '#E2553F' },
  spider: { label: 'Tarantula', group: 'Fish and other animals', kind: 'spider', bg: '#F6D66B', fur: '#5B3A34', mark: '#E8743B' },
  horse: { label: 'Horse', group: 'Farm animals', bg: '#CFE3B4', fur: '#A8653A', ears: 'up', ear: '#E3B79B', tall: true, muzzle: '#D9A680', mane: DARK },
  donkey: { label: 'Donkey', group: 'Farm animals', bg: '#FFD98A', fur: '#8F8A92', ears: 'long', ear: '#D9C9CB', tall: true, muzzle: '#F1ECEC', mane: '#4F4A54' },
  cow: { label: 'Cow', group: 'Farm animals', bg: '#BFDDE8', fur: '#FFFFFF', ears: 'side', ear: '#F3C2C6', horns: '#E9D9B8', patch: DARK, muzzle: '#F7B9BE', nostrils: true },
  goat: { label: 'Goat', group: 'Farm animals', bg: '#FFB8A8', fur: '#EFE6DC', ears: 'side', ear: '#E2B9A8', horns: '#A79583', muzzle: '#FFFFFF', beard: '#D3C5B6', tall: true },
  sheep: { label: 'Sheep', group: 'Farm animals', bg: '#D5E8A8', fur: '#4B414F', ears: 'side', ear: '#6B5F70', wool: '#FFFFFF', muzzle: '#5F5464', mouth: '#FFFFFF', eye: '#FFFFFF' },
  pig: { label: 'Pig', group: 'Farm animals', bg: '#CDE7DD', fur: '#F6AFBB', ears: 'fold', ear: '#E78A9B', muzzle: '#EC8FA1', nostrils: true },
  camel: { label: 'Camel', group: 'Farm animals', bg: '#C5DCF2', fur: '#D9AC6D', ears: 'round', ear: '#B9854A', tall: true, muzzle: '#EBCB9A', wool: '#B9854A', nostrils: true },
  llama: { label: 'Llama', group: 'Farm animals', bg: '#E6D2F0', fur: '#F6EBDD', ears: 'up', ear: '#F3C3B4', tall: true, muzzle: '#FFFFFF', wool: '#EAD7BF' },
};

export const PET_GROUPS = Object.entries(PETS).reduce((groups, [id, { group }]) => ({ ...groups, [group]: [...(groups[group] ?? []), id] }), {});

const both = (shape) => <>{shape}<g transform="matrix(-1 0 0 1 100 0)">{shape}</g></>;
const Eyes = ({ y = 47, gap = 11, r = 3.4, fill = DARK }) => <><circle cx={50 - gap} cy={y} r={r} fill={fill} /><circle cx={50 + gap} cy={y} r={r} fill={fill} />{fill !== DARK && fill !== '#FFFFFF' && <><circle cx={50 - gap} cy={y} r={r / 2} fill={DARK} /><circle cx={50 + gap} cy={y} r={r / 2} fill={DARK} /></>}</>;
const Smile = ({ y, w = 6, stroke = DARK }) => <path d={`M${50 - w} ${y}Q50 ${y + w * 0.9} ${50 + w} ${y}`} fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />;

const EARS = {
  flop: (p) => <path d="M29 28C14 26 10 44 15 60C18 68 28 64 29 54Z" fill={p.ear} />,
  point: (p) => <><path d="M23 44L25 12Q40 18 46 28Z" fill={p.fur} /><path d="M28 34L29.5 19Q37 23 40 28Z" fill={p.ear} /></>,
  long: (p) => <><ellipse cx="37" cy="20" rx="8.5" ry="20" fill={p.fur} transform="rotate(-8 37 20)" /><ellipse cx="37" cy="21" rx="4" ry="14" fill={p.ear} transform="rotate(-8 37 21)" /></>,
  up: (p) => <><path d="M29 34L31 10Q42 16 42 30Z" fill={p.fur} /><path d="M33 28L34 17Q39 21 39 28Z" fill={p.ear} /></>,
  round: (p) => <><circle cx="29" cy="28" r="10" fill={p.fur} /><circle cx="29" cy="28" r="5.5" fill={p.ear} /></>,
  big: (p) => <><circle cx="25" cy="27" r="16" fill={p.fur} /><circle cx="25" cy="27" r="10" fill={p.ear} /></>,
  fold: (p) => <path d="M42 25C30 18 18 22 20 42C26 42 36 38 42 25Z" fill={p.ear} />,
  side: (p) => <><ellipse cx="17" cy="42" rx="13" ry="7" fill={p.fur} transform="rotate(14 17 42)" /><ellipse cx="18" cy="42" rx="8" ry="3.6" fill={p.ear} transform="rotate(14 18 42)" /></>,
  curl: (p) => <><circle cx="20" cy="42" r="10" fill={p.ear} /><circle cx="17" cy="54" r="10" fill={p.ear} /><circle cx="22" cy="64" r="8" fill={p.ear} /></>,
};

function Mammal({ p }) {
  const [rx, ry, cy, my] = p.tall ? [21, 31, 50, 68] : [28, 25, 49, 60];
  const lateEars = ['flop', 'fold', 'curl'].includes(p.ears);
  return (
    <>
      {p.spikes && <path d="M50 6L57 14L66 9L70 19L81 18L81 29L91 33L87 43L95 51L88 59L93 70L84 75V104H16V75L7 70L12 59L5 51L13 43L9 33L19 29L19 18L30 19L34 9L43 14Z" fill={p.spikes} />}
      <path d="M17 104C17 82 33 72 50 72S83 82 83 104Z" fill={p.wool ?? p.fur} />
      {!lateEars && both(EARS[p.ears](p))}
      {p.horns && both(<path d="M34 28C26 24 24 14 29 7C31 15 37 18 42 24Z" fill={p.horns} />)}
      <ellipse cx="50" cy={cy} rx={rx} ry={ry} fill={p.fur} />
      {p.patch && <path d="M50 24C68 23 79 34 78 50C70 58 58 54 55 44C53 36 54 30 50 24Z" fill={p.patch} />}
      {p.mask && both(<ellipse cx="38" cy="49" rx="11" ry="12" fill={p.mask} />)}
      {p.spots && <g fill={p.spots}><circle cx="36" cy="33" r="4.5" /><circle cx="62" cy="31" r="3.5" /><circle cx="70" cy="44" r="3.5" /><circle cx="29" cy="55" r="3" /><circle cx="40" cy="88" r="5" /><circle cx="62" cy="93" r="4" /></g>}
      {p.stripes && <g stroke={p.stripes} strokeWidth="3.4" strokeLinecap="round"><path d="M50 26V35M42 27L43.5 34M58 27L56.5 34M24 50H31M25 57L31 56M76 50H69M75 57L69 56" /></g>}
      {p.wool && <g fill={p.wool}>{[[34, 27], [44, 20], [56, 20], [66, 27], [50, 27]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" />)}</g>}
      {p.mane && <path d="M42 14C50 8 60 12 58 22C57 30 53 36 47 40C46 30 42 24 42 14Z" fill={p.mane} />}
      {lateEars && both(EARS[p.ears](p))}
      {p.cheeks && both(<circle cx="31" cy="60" r="9" fill={p.cheeks} />)}
      {p.beard && <path d="M42 76H58L50 95Z" fill={p.beard} />}
      <ellipse cx="50" cy={my} rx={p.nostrils ? 15 : 12.5} ry={p.tall ? 12 : 10} fill={p.muzzle} />
      <Eyes y={p.tall ? 45 : 47} fill={p.patch === DARK || p.muzzle === '#4A3630' ? undefined : p.eye} />
      {p.patch && <circle cx="61" cy="47" r="4.6" fill="#fff" />}{p.patch && <circle cx="61" cy="47" r="3" fill={DARK} />}
      {p.nostrils
        ? <><ellipse cx="44.5" cy={my - 2} rx="2.2" ry="3" fill={DARK} opacity=".65" /><ellipse cx="55.5" cy={my - 2} rx="2.2" ry="3" fill={DARK} opacity=".65" /></>
        : <path d={`M45.5 ${my - 6}H54.500Q54 ${my - 1} 50 ${my - 0.5}Q46 ${my - 1} 45.5 ${my - 6}Z`} fill={p.whiskers || p.teeth ? '#D9687E' : p.muzzle === '#4A3630' ? '#000' : DARK} />}
      {p.tongue && <path d={`M46 ${my + 4}H54V${my + 9}Q50 ${my + 14} 46 ${my + 9}Z`} fill="#E8657C" />}
      {p.teeth && <path d={`M46.5 ${my + 3}H53.500V${my + 8.5}H46.500Z`} fill="#fff" stroke="#CDBFC4" strokeWidth=".8" />}
      <Smile y={my + 3} stroke={p.mouth} />
      {p.whiskers && <path d="M30 58L15 55M30 62L15 64M70 58L85 55M70 62L85 64" stroke={p.fur === '#33293A' ? '#fff' : '#6B4F70'} strokeWidth="1.5" strokeLinecap="round" />}
    </>
  );
}

const BEAKS = {
  hook: <path d="M43 48Q50 42 57 48Q58 58 50 66Q42 58 43 48Z" />,
  cone: <path d="M42 50Q50 45 58 50L50 61Z" />,
  flat: <path d="M35 54Q50 46 65 54Q66 62 50 63Q34 62 35 54Z" />,
};
const Bird = ({ p }) => (
  <>
    {p.crest && <path d="M44 28C36 18 38 8 44 2C46 10 48 12 50 4C54 10 55 12 60 6C62 16 60 22 56 28Z" fill={p.crest} />}
    {p.comb && <path d="M36 26C32 14 42 12 44 18C46 8 56 8 56 18C60 12 68 16 64 26Z" fill={p.comb} />}
    <path d="M18 104C16 80 32 66 50 66S84 80 82 104Z" fill={p.wing} />
    <path d="M32 104C32 84 40 74 50 74S68 84 68 104Z" fill={p.belly} />
    <circle cx="50" cy="45" r="25" fill={p.fur} />
    {p.brow && <path d="M29 34C36 20 64 20 71 34C62 38 38 38 29 34Z" fill={p.brow} />}
    {p.eyePatch && both(<circle cx="37" cy="44" r="8" fill={p.eyePatch} />)}
    {p.cheeks && both(<circle cx="33" cy="55" r="5.5" fill={p.cheeks} />)}
    <Eyes y={43} gap={13} fill={p.eye} />
    <g fill={p.beakColor}>{BEAKS[p.beak]}</g>
    {p.beak === 'flat' && <path d="M37 57Q50 61 63 57" fill="none" stroke={DARK} strokeWidth="1.6" opacity=".5" />}
    {p.comb && <path d="M46 60Q50 76 54 60Z" fill={p.comb} />}
  </>
);

const Shell = ({ p }) => (
  <>
    <path d="M10 82C10 44 90 44 90 82Z" fill={p.shell} />
    <path d="M34 60L50 54L66 60L62 74H38ZM16 76L30 64L33 78ZM84 76L70 64L67 78Z" fill={p.mark} />
    {both(<ellipse cx="22" cy="86" rx="11" ry="8" fill={p.fur} />)}
    <path d="M36 92V46C36 22 64 22 64 46V92Z" fill={p.fur} />
    <Eyes y={42} gap={8} /><Smile y={52} />
  </>
);

const Lizard = ({ p }) => (
  <>
    {p.crest && <path d="M30 34C34 8 66 8 70 34Z" fill={p.crest} />}
    <path d="M22 104C22 84 36 74 50 74S78 84 78 104Z" fill={p.fur} />
    {p.beard && <path d="M22 60L16 68L26 70L24 80L35 78L38 88L50 80L62 88L65 78L76 80L74 70L84 68L78 60Z" fill={p.beard} />}
    <path d="M20 50C20 28 34 24 50 24S80 28 80 50C80 66 64 76 50 76S20 66 20 50Z" fill={p.fur} />
    <g fill={p.mark}><circle cx="44" cy="33" r="3" /><circle cx="56" cy="33" r="3" /><circle cx="50" cy="40" r="3" /><circle cx="42" cy="90" r="4" /><circle cx="58" cy="94" r="4" /></g>
    {both(<><circle cx="28" cy="42" r="10" fill={p.fur} /><circle cx="28" cy="42" r="6.5" fill="#fff" /><circle cx="29" cy="42" r="3.6" fill={DARK} /></>)}
    <Smile y={60} w={14} />
  </>
);

const Snake = ({ p }) => (
  <>
    <ellipse cx="50" cy="88" rx="38" ry="14" fill={p.fur} /><ellipse cx="50" cy="75" rx="29" ry="11" fill={p.mark} /><ellipse cx="50" cy="73" rx="29" ry="10" fill={p.fur} />
    <path d="M42 76V48H58V76Z" fill={p.fur} />
    <g fill={p.mark}><path d="M44 56H56L50 62ZM44 66H56L50 72Z" /><circle cx="24" cy="90" r="4" /><circle cx="50" cy="94" r="4" /><circle cx="76" cy="90" r="4" /></g>
    <path d="M50 50V62M50 62L46 67M50 62L54 67" stroke="#D8343F" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M27 36C27 20 38 16 50 16S73 20 73 36C73 48 60 54 50 54S27 48 27 36Z" fill={p.fur} />
    <Eyes y={33} gap={12} /><Smile y={43} w={9} />
  </>
);

const Frog = ({ p }) => (
  <>
    <path d="M14 104C14 82 30 72 50 72S86 82 86 104Z" fill={p.fur} /><ellipse cx="50" cy="98" rx="20" ry="18" fill={p.belly} />
    {both(<circle cx="32" cy="28" r="13" fill={p.fur} />)}
    <ellipse cx="50" cy="52" rx="34" ry="25" fill={p.fur} />
    {both(<><circle cx="32" cy="28" r="8" fill="#fff" /><circle cx="33" cy="29" r="4.4" fill={DARK} /><circle cx="26" cy="58" r="5" fill="#F2A0A8" /></>)}
    <Smile y={55} w={17} />
  </>
);

const Axolotl = ({ p }) => (
  <>
    {both(<path d="M26 40L4 26M23 50L1 50M26 60L5 74" stroke={p.gill} strokeWidth="7" strokeLinecap="round" />)}
    <path d="M24 104C24 84 36 76 50 76S76 84 76 104Z" fill={p.fur} />
    <ellipse cx="50" cy="51" rx="32" ry="26" fill={p.fur} />
    {both(<circle cx="29" cy="58" r="5" fill="#F190A8" />)}
    <Eyes y={48} gap={17} /><Smile y={56} w={9} />
  </>
);

const Fish = ({ p }) => (
  <>
    <path d={p.long ? 'M62 50C78 14 100 16 97 34C94 46 98 54 99 68C98 88 78 84 62 54Z' : 'M66 50L93 28Q86 50 93 74Z'} fill={p.fin} />
    <path d={p.long ? 'M28 38C36 8 62 6 70 40ZM34 62C38 94 60 92 62 62Z' : 'M34 36Q48 14 62 34ZM40 66Q48 82 58 64Z'} fill={p.fin} />
    <ellipse cx="44" cy="51" rx="34" ry="22" fill={p.fur} />
    {p.bands && <path d="M33 31.500Q40 51 33 70.500L42 73Q49 51 42 29ZM58 32.500Q63 51 58 69.500L65 65Q69 51 65 37Z" fill={p.bands} />}
    <path d="M44 52Q58 48 60 60Q50 64 44 52Z" fill={p.bands ? DARK : p.fin} />
    <circle cx="25" cy="46" r="6" fill="#fff" /><circle cx="24" cy="46" r="3.4" fill={DARK} />
    <path d="M13 57Q18 62 24 59" fill="none" stroke={DARK} strokeWidth="2.2" strokeLinecap="round" />
    <g fill="#fff" opacity=".8"><circle cx="12" cy="30" r="4" /><circle cx="19" cy="19" r="3" /></g>
  </>
);

const Snail = ({ p }) => (
  <>
    <path d="M22 44L17 24M32 44L35 24" stroke={p.fur} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M12 52C12 36 40 36 40 54V70H80Q92 72 94 86H26C16 86 12 76 12 52Z" fill={p.fur} />
    <circle cx="61" cy="52" r="26" fill={p.shell} />
    <path d="M61 52C61 46 70 46 70 54C70 64 52 65 51 52C50 38 74 35 78 50" fill="none" stroke={p.mark} strokeWidth="4.5" strokeLinecap="round" />
    <circle cx="17" cy="23" r="4" fill={DARK} /><circle cx="35" cy="23" r="4" fill={DARK} />
    <path d="M18 58Q24 64 30 58" fill="none" stroke={DARK} strokeWidth="2.2" strokeLinecap="round" />
  </>
);

const Crab = ({ p }) => (
  <>
    {both(<><path d="M26 66L10 72M28 74L13 84M34 80L24 92M24 56L15 44" stroke={p.fur} strokeWidth="5.5" strokeLinecap="round" /><path d="M20 44C6 42 4 26 12 18L16 30L26 20C30 32 28 42 20 44Z" fill={p.fur} /><path d="M41 44V32" stroke={p.fur} strokeWidth="4" /><circle cx="41" cy="29" r="6" fill="#fff" /><circle cx="41" cy="29" r="3.2" fill={DARK} /></>)}
    <ellipse cx="50" cy="62" rx="31" ry="22" fill={p.fur} /><Smile y={64} w={9} />
  </>
);

const Spider = ({ p }) => (
  <>
    {both(<path d="M36 52L18 34L8 44M34 58L14 54L5 66M35 64L16 72L10 86M40 70L28 86L30 96" fill="none" stroke={p.fur} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />)}
    <circle cx="50" cy="36" r="19" fill={p.fur} /><path d="M41 28H59M40 36H60" stroke={p.mark} strokeWidth="4" strokeLinecap="round" />
    <circle cx="50" cy="64" r="18" fill={p.fur} />
    {both(<><circle cx="43" cy="61" r="5" fill="#fff" /><circle cx="43.5" cy="62" r="2.7" fill={DARK} /></>)}
    <Smile y={71} w={5} stroke="#fff" />
  </>
);

const KINDS = { bird: Bird, shell: Shell, lizard: Lizard, snake: Snake, frog: Frog, axolotl: Axolotl, fish: Fish, snail: Snail, crab: Crab, spider: Spider };

export function PetFigure({ who }) {
  const p = PETS[who];
  const Kind = KINDS[p.kind] ?? Mammal;
  return <Kind p={p} />;
}
