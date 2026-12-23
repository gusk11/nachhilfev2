// Bausteine und Standbilder für den Pfad c2 (Redoxreaktionen), Breite 340. Eingebunden in Skizzen.tsx.
// Die Gegenstände (Kette, Löffel, Glas …) nutzt auch die Animation (animation/szenen/c2.tsx), damit beides gleich aussieht.
// Auf den Teilchen steht nur das Symbol, die Oxidationszahl steht lila daneben.

export const E_FARBE = '#E39B1B', OZ_FARBE = '#8E5FC0', TEXT2 = '#161719', LEISE2 = '#5f5f5c', GLAS2 = '#6d7b80';
export const EL = { Fe: '#5b6673', O: '#d9503f', H: '#8fa3ad', C: '#3c4148', Al: '#8492a0', Ag: '#4a6a8a', Cu: '#a85a2c', Mn: '#7d3fa0' } as const;
export type Element = keyof typeof EL;
export const VIOLETT = '#8a3fb5', ROST = '#b5562b';

/** Farbe zwischen a und b, x von 0 bis 1 */
export const misch = (a: string, b: string, x: number) => {
  const z = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(z(a, i) + (z(b, i) - z(a, i)) * x)).join(',')})`;
};

/** Formel im SVG: 'MnO_4^−', 'Fe^3+' (tief bis zur nächsten Nicht-Ziffer, hoch bis zum Leerzeichen) */
export function Fo({ x, y, g = 14, f = TEXT2, anker = 'middle', deck = 1, dick = 700, children }: { x: number; y: number; g?: number; f?: string; anker?: 'start' | 'middle' | 'end'; deck?: number; dick?: number; children: string }) {
  if (deck <= 0) return null;
  const teile = children.split(/(_\d+|\^[\d+−]+)/).filter(Boolean);
  const lage = (s?: string) => (s?.[0] === '_' ? 0.2 * g : s?.[0] === '^' ? -0.38 * g : 0);
  return (
    <text x={x} y={y} fontSize={g} fontWeight={dick} textAnchor={anker} fill={f} opacity={deck} style={{ whiteSpace: 'pre' }}>
      {teile.map((s, i) => {
        const art = lage(s);
        return <tspan key={i} dy={(art - lage(teile[i - 1])).toFixed(2)} fontSize={art ? 0.76 * g : g}>{art ? s.slice(1) : s}</tspan>;
      })}
    </text>
  );
}

/** Atom oder Ion: nur das Symbol, keine Ladung */
export const Kugel = ({ x, y, el, r = 16, deck = 1, farbe }: { x: number; y: number; el: Element; r?: number; deck?: number; farbe?: string }) => (
  <g opacity={deck}>
    <circle cx={x} cy={y} r={r} fill={farbe ?? EL[el]} />
    <text x={x} y={y + r * 0.32} fontSize={r * 0.88} fontWeight={700} textAnchor="middle" fill="#fff">{el}</text>
  </g>
);
export const Elektron = ({ x, y, deck = 1, r = 4.8 }: { x: number; y: number; deck?: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={E_FARBE} stroke="#fff" strokeWidth={1.2} opacity={deck} />;
export const Oz = ({ x, y, g = 16, deck = 1, children }: { x: number; y: number; g?: number; deck?: number; children: string }) => <Fo x={x} y={y} g={g} f={OZ_FARBE} deck={deck}>{children}</Fo>;
const Pfeil = ({ d, f = TEXT2, b = 2 }: { d: string; f?: string; b?: number }) => <path d={d} fill="none" stroke={f} strokeWidth={b} strokeLinecap="round" strokeLinejoin="round" />;

/** Fahrradkette, rost 0–1 */
export function Kette({ x, y, n = 9, rost }: { x: number; y: number; n?: number; rost: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const c = misch('#a9b4bc', ROST, Math.max(0, Math.min(1, rost * 1.5 - 0.5 * Math.abs(Math.sin(i * 2.1)))));
        return (
          <g key={i} transform={`translate(${i * 32} 0)`}>
            <path d="M0,-9C10,-9 10,-4 16,-4S22,-9 32,-9A9,9 0 0 1 32,9C22,9 22,4 16,4S10,9 0,9A9,9 0 0 1 0,-9Z" fill={c} stroke="#fff" strokeWidth={1.2} opacity={i % 2 ? 1 : 0.86} />
          </g>
        );
      })}
      {Array.from({ length: n + 1 }, (_, i) => <circle key={i} cx={i * 32} cy={0} r={3.6} fill={misch('#5f6b73', '#7c3a1c', rost)} />)}
    </g>
  );
}

/** Löffel von oben, glanz 0 (schwarz angelaufen) bis 1 (blank) */
export function Loeffel({ x, y, glanz }: { x: number; y: number; glanz: number }) {
  const c = misch('#3f3b38', '#ccd5db', glanz), rand = misch('#24211f', '#8b99a3', glanz);
  return (
    <g transform={`translate(${x} ${y})`} stroke={rand} strokeWidth={1.6}>
      <path d="M52,-3C90,-5 130,-8 172,-8A8,8 0 0 1 172,8C130,8 90,5 52,3Z" fill={c} />
      <ellipse cx={27} cy={0} rx={30} ry={17} fill={c} />
      <path d="M8,-5Q24,-13 42,-8" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.15 + 0.75 * glanz} />
    </g>
  );
}

/** Becherglas. farbe: Lösung, deck: wie kräftig */
export function Glas({ x, y, b = 84, h = 86, farbe = '#e3f1f6', deck = 1, voll = 0.72 }: { x: number; y: number; b?: number; h?: number; farbe?: string; deck?: number; voll?: number }) {
  const o = y + h * (1 - voll);
  return (
    <g>
      <path d={`M${x + 1.5} ${o}H${x + b - 1.5}V${y + h - 8}q0 7 -7 7H${x + 8.5}q-7 0 -7 -7Z`} fill="#e3f1f6" />
      <path d={`M${x + 1.5} ${o}H${x + b - 1.5}V${y + h - 8}q0 7 -7 7H${x + 8.5}q-7 0 -7 -7Z`} fill={farbe} opacity={deck} />
      <path d={`M${x} ${y}V${y + h - 8}q0 8 8 8H${x + b - 8}q8 0 8 -8V${y}`} fill="none" stroke={GLAS2} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
}
export const Tablette = ({ x, y, r = 13, deck = 1 }: { x: number; y: number; r?: number; deck?: number }) => (
  <g opacity={deck}>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.5} fill="#b8433a" />
    <path d={`M${x - r * 0.6} ${y - r * 0.12}q${r * 0.6} ${-r * 0.28} ${r * 1.2} 0`} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.6} strokeLinecap="round" />
  </g>
);

/** Weinglas, x = Mitte, y = Oberkante. korken: Deckel drauf (0–1) */
export function Weinglas({ x, y, fuellung = 1 }: { x: number; y: number; fuellung?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-29,26C-29,54 -14,68 0,68S29,54 29,26Z" fill="#8f2340" opacity={fuellung} />
      <path d="M-27,0C-32,40 -20,68 0,68S32,40 27,0Z" fill="none" stroke={GLAS2} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M0,68V112M-20,114H20" stroke={GLAS2} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}

/** Stück Schiene von der Seite, von x1 bis x2 */
export const Schiene = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <g fill="#6a7681">
    <rect x={x1} y={y} width={x2 - x1} height={10} rx={1.5} />
    <rect x={x1} y={y + 9} width={x2 - x1} height={18} fill="#8a96a0" />
    <rect x={x1} y={y + 26} width={x2 - x1} height={7} rx={1.5} />
  </g>
);

type Bindung = [dx: number, dy: number, text: string, doppelt?: boolean];
/** Strukturformel um ein C-Atom, links hängt der Rest */
export function UmC({ x, y, rest = 'CH_3', bind, deck = 1, betont = true }: { x: number; y: number; rest?: string; bind: Bindung[]; deck?: number; betont?: boolean }) {
  if (deck <= 0) return null;
  return (
    <g opacity={deck}>
      <path d={`M${x - 38} ${y}H${x - 14}`} stroke={TEXT2} strokeWidth={2} />
      <Fo x={x - 41} y={y + 6} g={17} anker="end">{rest}</Fo>
      {bind.map(([dx, dy, s, doppelt]) => (
        <g key={`${dx},${dy}`}>
          {(doppelt ? [-2.8, 2.8] : [0]).map((v) => <path key={v} d={`M${x + 14 * dx + v * Math.abs(dy)} ${y + 14 * dy + v * Math.abs(dx)}L${x + 34 * dx + v * Math.abs(dy)} ${y + 34 * dy + v * Math.abs(dx)}`} stroke={TEXT2} strokeWidth={2} />)}
          <Fo x={x + 39 * dx + (dy ? (s.length > 1 ? (s === 'CH_3' ? 9 : 6) : 0) : 0)} y={y + 6 + 45 * dy} g={17} anker={dy ? 'middle' : 'start'} f={s.startsWith('O') ? EL.O : TEXT2}>{s}</Fo>
        </g>
      ))}
      {betont ? <circle cx={x} cy={y} r={14} fill="#f7deb0" /> : null}
      <Fo x={x} y={y + 6} g={17}>C</Fo>
    </g>
  );
}

const Paare = () => (
  <>
    {([['Al', 'Al^3+', 58, '3 e⁻ abgeben: Oxidation', 'Redoxpaar 1', EL.Al], ['Ag', 'Ag^+', 158, '1 e⁻ aufnehmen: Reduktion', 'Redoxpaar 2', EL.Ag]] as const).map(([rot, ox, y, was, name, f], i) => (
      <g key={rot}>
        <rect x={14} y={y - 44} width={312} height={84} rx={12} fill="#f4f7f8" />
        <Fo x={26} y={y - 26} g={12} anker="start" f={LEISE2}>{name}</Fo>
        <Fo x={82} y={y + 12} g={24} f={f}>{rot}</Fo>
        <Fo x={262} y={y + 12} g={24} f={f}>{ox}</Fo>
        <Pfeil d={i ? `M222 ${y + 5}H118m8 -6l-8 6l8 6` : `M118 ${y + 5}H222m-8 -6l8 6l-8 6`} f={E_FARBE} b={3} />
        <Fo x={170} y={y - 8} g={12.5} f="#8f5d08">{was.replace('⁻', '^−')}</Fo>
      </g>
    ))}
  </>
);

const STUFEN: [string, [string, string, string][]][] = [
  ['Mangan', [['Mn^2+', '+II', '#f3e6ec'], ['MnO_2', '+IV', '#4a3428'], ['MnO_4^2−', '+VI', '#2f8a4b'], ['MnO_4^−', '+VII', VIOLETT]]],
  ['Eisen', [['Fe^2+', '+II', '#cfe3cf'], ['Fe^3+', '+III', '#d99a3c']]],
  ['Kupfer', [['Cu_2O', '+I', '#b8452c'], ['Cu^2+', '+II', '#2a9fd0']]],
];
const Stufen = () => {
  return (
    <>
      {STUFEN.map(([name, reihe], z) => {
        const o = 6 + 78 * z;
        return (
          <g key={name}>
            <Fo x={10} y={o + 32} g={14} anker="start">{name}</Fo>
            {reihe.map(([f, oz, farbe], i) => (
              <g key={f} transform={`translate(${104 + i * 64} ${o})`}>
                <Oz x={0} y={14} g={13}>{oz}</Oz>
                <rect x={-22} y={20} width={44} height={24} rx={7} fill={farbe} stroke="#c9d3d7" strokeWidth={1} />
                <Fo x={0} y={62} g={14}>{f}</Fo>
              </g>
            ))}
          </g>
        );
      })}
    </>
  );
};

const Alkohole = () => (
  <>
    {([['primär', 88, 'CH_3', [[1, 0, 'OH'], [0, -1, 'H'], [0, 1, 'H']], '2 H am C'], ['sekundär', 256, 'CH_3', [[1, 0, 'OH'], [0, -1, 'CH_3'], [0, 1, 'H']], '1 H am C'], ['tertiär', 172, 'CH_3', [[1, 0, 'OH'], [0, -1, 'CH_3'], [0, 1, 'CH_3']], 'kein H am C']] as [string, number, string, Bindung[], string][]).map(([n, x, r, b, h], i) => (
      <g key={n}>
        <Fo x={x} y={i === 2 ? 194 : 16} g={14}>{n}</Fo>
        <UmC x={x} y={i === 2 ? 258 : 80} rest={r} bind={b} />
        <Fo x={x} y={i === 2 ? 328 : 150} g={13} f="#8f5d08">{h}</Fo>
      </g>
    ))}
  </>
);

export const SKIZZEN_C2 = {
  'c2-kette': [84, 'Oben eine blanke Fahrradkette, unten eine rostige.', <g key="a"><Kette x={26} y={22} rost={0} /><Kette x={26} y={60} rost={1} /></g>],
  'c2-loeffel': [92, 'Links ein schwarz angelaufener Löffel, rechts ein blanker.', <g key="b"><Loeffel x={20} y={24} glanz={0} /><Loeffel x={128} y={68} glanz={1} /></g>],
  'c2-paare': [204, 'Zwei Redoxpaare: Al/Al³⁺ gibt 3 Elektronen ab, Ag/Ag⁺ nimmt 1 Elektron auf.', <Paare key="c" />],
  'c2-tablette': [126, 'Glas mit gelöster Eisentablette, darüber ein violetter Tropfen. Daneben dasselbe Glas, farblos.', (
    <g key="d">
      <Glas x={42} y={36} />
      <Tablette x={84} y={114} />
      <path d="M84 4c7 10 9 14 9 18a9 9 0 0 1 -18 0c0 -4 2 -8 9 -18Z" fill={VIOLETT} />
      <Pfeil d="M152 80h36m-7 -6l7 6l-7 6" />
      <Glas x={214} y={36} />
      <Tablette x={256} y={114} />
    </g>
  )],
  'c2-erz': [104, 'Links rotbraunes Eisenerz, rechts ein Stück Bahnschiene aus Eisen.', (
    <g key="e">
      <path d="M22 84l14 -34l26 -16l30 10l22 -4l18 26l-6 20Z" fill={ROST} />
      <path d="M36 50l24 14l32 -20M60 64l-8 20M60 64l44 6l28 -4" fill="none" stroke="#8c3d1b" strokeWidth={2} />
      <Pfeil d="M150 60h36m-7 -6l7 6l-7 6" />
      <Schiene x1={204} x2={326} y={44} />
      <Fo x={78} y={101} g={13} f={LEISE2}>Eisenerz</Fo>
      <Fo x={265} y={101} g={13} f={LEISE2}>Eisen</Fo>
    </g>
  )],
  'c2-packung': [112, 'Packung mit der Aufschrift 50 mg Eisen, daneben drei rote Tabletten.', (
    <g key="f">
      <rect x={52} y={14} width={128} height={82} rx={6} fill="#fff" stroke={GLAS2} strokeWidth={2} />
      <rect x={52} y={14} width={128} height={20} rx={6} fill="#b8433a" />
      <Fo x={116} y={60} g={17}>Eisen 50 mg</Fo>
      <Fo x={116} y={82} g={12} f={LEISE2}>pro Tablette</Fo>
      <Tablette x={228} y={40} r={18} /><Tablette x={270} y={62} r={18} /><Tablette x={222} y={80} r={18} />
    </g>
  )],
  'c2-wein': [130, 'Ein offenes Weinglas, daneben eine Flasche Essig.', (
    <g key="g">
      <Weinglas x={92} y={8} />
      <Pfeil d="M146 66h36m-7 -6l7 6l-7 6" />
      <path d="M232 6h20v26c0 10 16 14 16 30v52q0 8 -8 8h-36q-8 0 -8 -8V62c0 -16 16 -20 16 -30Z" fill="#f3dfae" stroke={GLAS2} strokeWidth={2.2} strokeLinejoin="round" />
      <rect x={218} y={70} width={48} height={26} fill="#fff" stroke={GLAS2} strokeWidth={1} />
      <Fo x={242} y={88} g={14}>Essig</Fo>
    </g>
  )],
  'c2-ethanol': [150, 'Strukturformel von Ethanol. Das linke C-Atom mit drei H-Atomen ist markiert.', (
    <g key="h">
      {/* links das gefragte C mit drei H, rechts CH₂OH */}
      <path d="M130 76H84M144 62V36M144 90V116M158 76H206" stroke={TEXT2} strokeWidth={2} />
      <circle cx={144} cy={76} r={14} fill="#f7deb0" />
      <Fo x={144} y={82} g={17}>C</Fo>
      <Fo x={74} y={82} g={17}>H</Fo><Fo x={144} y={31} g={17}>H</Fo><Fo x={144} y={133} g={17}>H</Fo>
      <Fo x={211} y={82} g={17} anker="start">CH_2</Fo>
      <path d="M247 76H270" stroke={TEXT2} strokeWidth={2} />
      <Fo x={274} y={82} g={17} anker="start" f={EL.O}>OH</Fo>
    </g>
  )],
  'c2-alkohole': [336, 'Primärer Alkohol: zwei H am C mit der OH-Gruppe. Sekundär: ein H. Tertiär: kein H.', <Alkohole key="i" />],
  'c2-stufen': [230, 'Oxidationsstufen mit Farben: Mn²⁺ fast farblos, MnO₂ braunschwarz, MnO₄²⁻ grün, MnO₄⁻ violett, Fe²⁺ blassgrün, Fe³⁺ gelbbraun, Cu₂O rot, Cu²⁺ blau.', <Stufen key="j" />],
} satisfies Record<string, [hoehe: number, text: string, bild: React.ReactNode]>;
