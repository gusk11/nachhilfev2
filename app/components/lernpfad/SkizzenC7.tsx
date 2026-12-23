// Standbilder für den Pfad c7: [Höhe, Beschreibung, Bild], Breite 340. Eingebunden in Skizzen.tsx.
// Zelle, Lampe und Potenzialskala nutzt auch die Animation (animation/szenen/elektrochemie.tsx), damit beides gleich aussieht.

export const ZINK = '#6b737b', KUPFER = '#a85a2c', CU_ION = '#1F9CC0', SULFAT = '#5E9E45', ELEKTRON = '#E39B1B', SPANNUNG = '#8E5FC0';
const TEXT = '#161719', LEISE = '#5f5f5c', GLAS = '#6d7b80';

/** Teilchen im SVG-Text mit gut lesbarer Ladung: 'Zn²⁺', 'SO₄²⁻', 'e⁻' (die Hochzeichen der Schrift sind zu klein) */
export function Formel({ children }: { children: string }) {
  const [, name, tief, hoch] = /^(.*?)(₄?)([²⁺⁻]*)$/.exec(children)!;
  return (
    <>
      {name}
      {tief && <tspan dy="0.22em" fontSize="0.76em">4</tspan>}
      {hoch && <tspan dx={tief ? '-0.6em' : 0} dy={tief ? '-0.82em' : '-0.45em'} fontSize="0.78em">{hoch.replace('²', '2').replace('⁺', '+').replace('⁻', '−')}</tspan>}
    </>
  );
}

/** Trog mit poröser Wand und zwei Blechen, Breite 220. blau 0–1: Farbe der rechten Lösung */
export function Trog({ unten, blau }: { unten: number; blau: number }) {
  return (
    <g>
      <rect x={3} y={84} width={214} height={unten - 85} rx={7} fill="#edf3f5" />
      <path d={`M110 84H217V${unten - 8}q0 7 -7 7H110Z`} fill={CU_ION} opacity={blau * 0.3} />
      <path d={`M2 72V${unten - 8}q0 8 8 8H210q8 0 8 -8V72`} fill="none" stroke={GLAS} strokeWidth={2.2} strokeLinecap="round" />
      <rect x={107} y={74} width={6} height={unten - 75} fill="#efe6d8" />
      <path d={`M107 74V${unten - 1}M113 74V${unten - 1}`} stroke="#a08d6e" strokeWidth={1.8} strokeDasharray="5 3" />
      <rect x={4} y={48} width={16} height={unten - 66} rx={2} fill="#b3bac0" />
      <rect x={200} y={48} width={16} height={unten - 66} rx={2} fill="#d9a27c" />
    </g>
  );
}

/** Lampe in der Mitte des Drahts, an 0–1 */
export function Lampe({ an, deck = 1 }: { an: number; deck?: number }) {
  return (
    <g opacity={deck}>
      <g opacity={an} stroke={ELEKTRON} strokeWidth={2.4} strokeLinecap="round">
        {[-150, -120, -90, -60, -30].map((w) => {
          const c = Math.cos((w * Math.PI) / 180), s = Math.sin((w * Math.PI) / 180);
          return <path key={w} d={`M${(110 + 17 * c).toFixed(1)} ${(34 + 17 * s).toFixed(1)}L${(110 + 23 * c).toFixed(1)} ${(34 + 23 * s).toFixed(1)}`} />;
        })}
      </g>
      <circle cx={110} cy={34} r={13} fill="#eceeef" />
      <circle cx={110} cy={34} r={13} fill="#ffd34d" opacity={an} />
      <circle cx={110} cy={34} r={13} fill="none" stroke={GLAS} strokeWidth={2} />
      <path d="M101 25l18 18M119 25l-18 18" stroke={GLAS} strokeWidth={1.6} />
    </g>
  );
}

/** Höhe auf der Potenzialskala: 100 Einheiten je Volt */
export const hoehe = (e: number) => 106 - 100 * e;
export const volt = (e: number) => {
  const r = Number(e.toFixed(2));
  return `${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r).toFixed(2).replace('.', ',')} V`;
};

/** Achse bei x, von `bis` (oben) bis −1 V */
export function Skala({ x, bis }: { x: number; bis: number }) {
  return (
    <g>
      <path d={`M${x} ${hoehe(bis) - 6}V212`} stroke={TEXT} strokeWidth={1.6} strokeLinecap="round" />
      <path d={`M${x} 106h70`} stroke="#a9aeb1" strokeWidth={1.2} strokeDasharray="4 4" />
      {[1, 0.5, 0, -0.5, -1].filter((e) => e <= bis).map((e) => (
        <g key={e}>
          <path d={`M${x - 4} ${hoehe(e)}h4`} stroke={TEXT} strokeWidth={1.4} />
          <text x={x - 6} y={hoehe(e) + 4} fontSize={11.5} textAnchor="end" fill={TEXT}>{e ? volt(e).slice(0, 4) : '0'}</text>
        </g>
      ))}
    </g>
  );
}
export function Marke({ x, e, name, farbe, unter, deck = 1 }: { x: number; e: number; name: string; farbe: string; unter?: boolean; deck?: number }) {
  return (
    <g opacity={deck}>
      <path d={`M${x} ${hoehe(e)}h19`} stroke={farbe} strokeWidth={unter ? 7 : 3.5} />
      <text x={x + 4} y={hoehe(e) + (unter ? 21 : -11)} fontSize={12} fontWeight={700} fill={farbe}>{name} {volt(e)}</text>
    </g>
  );
}
/** Abstand zweier Potenziale = Spannung. zahl: Deckkraft der Zahl */
export function Klammer({ x, von, bis, zahl = 1, deck = 1 }: { x: number; von: number; bis: number; zahl?: number; deck?: number }) {
  const u = bis - von, mitte = (von + bis) / 2;
  const zahlBei = mitte > -0.12 ? mitte - 0.25 : mitte; // nicht auf der Null-Linie
  return (
    <g opacity={deck}>
      <path d={`M${x + 11} ${hoehe(von)}V${hoehe(bis)}`} stroke={SPANNUNG} strokeWidth={4} />
      <text x={x + 23} y={hoehe(zahlBei) + 5} fontSize={14} fontWeight={700} fill={SPANNUNG} opacity={zahl}>{u < 0.005 ? '0 V' : volt(u).slice(1)}</text>
    </g>
  );
}

const Mitte = ({ x, y, f = TEXT, g = 13, children }: { x: number; y: number; f?: string; g?: number; children: string }) => (
  <text x={x} y={y} fontSize={g} fontWeight={700} textAnchor="middle" fill={f}><Formel>{children}</Formel></text>
);
const Pfeil = ({ d, f }: { d: string; f: string }) => <path d={d} fill="none" stroke={f} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />;

/** Ruhige Zelle, mittig im Bild */
function Zelle({ an = false, blau = 1, metalle = true, children }: { an?: boolean; blau?: number; metalle?: boolean; children?: React.ReactNode }) {
  return (
    <g transform="translate(60 0)">
      <path d="M12 50V34H208V50" fill="none" stroke={TEXT} strokeWidth={2} strokeLinejoin="round" />
      <Lampe an={an ? 1 : 0} />
      <Trog unten={184} blau={blau} />
      {metalle && <><Mitte x={34} y={66} f={ZINK}>Zn</Mitte><Mitte x={186} y={66} f={KUPFER}>Cu</Mitte></>}
      {children}
    </g>
  );
}

const Diagramm = () => {
  // [Zeichen, Platz unten, Startpunkt im Bild]
  const zeichen: [string, number, number, number][] = [['Zn', 30, 72, 150], ['|', 74, 81, 160], ['Zn²⁺', 118, 120, 142], ['‖', 170, 170, 172], ['Cu²⁺', 222, 220, 142], ['|', 266, 259, 160], ['Cu', 310, 268, 150]];
  return (
    <>
      <Zelle metalle={false}>
        <Mitte x={60} y={132} f={ZINK}>Zn²⁺</Mitte>
        <Mitte x={160} y={132} f="#14718c">Cu²⁺</Mitte>
      </Zelle>
      {zeichen.map(([z, x, vx, vy]) => (
        <g key={x}>
          <path d={`M${vx} ${vy}L${x} 212`} stroke={LEISE} strokeWidth={1.2} />
          <circle cx={vx} cy={vy} r={2.4} fill={LEISE} />
          <Mitte x={x} y={231} g={17}>{z}</Mitte>
        </g>
      ))}
      <Mitte x={74} y={254} f={LEISE}>Anode</Mitte>
      <Mitte x={266} y={254} f={LEISE}>Kathode</Mitte>
    </>
  );
};

export const SKIZZEN_C7 = {
  'c7-diagramm': [262, 'Zelle, darunter das Zelldiagramm Zn | Zn²⁺ ‖ Cu²⁺ | Cu. Linien verbinden jedes Zeichen mit seinem Teil: Blech, Grenze, Lösung, Diaphragma.', <Diagramm key="a" />],
  'c7-zelle-frage': [192, 'Daniell-Element mit Zinkblech und Kupferblech, ohne Namen und Pole.', <Zelle key="b" />],
  'c7-zelle': [250, 'Elektronen laufen vom Zink zum Kupfer. Zink: Oxidation, Minuspol, Anode. Kupfer: Reduktion, Pluspol, Kathode.', (
    <Zelle key="c" an>
      <Pfeil d="M34 23H82m-6 -5l6 5l-6 5" f={ELEKTRON} />
      <Mitte x={52} y={14} f="#8f5d08">Elektronen</Mitte>
      <Mitte x={-14} y={66} g={22}>−</Mitte>
      <Mitte x={234} y={66} g={22}>+</Mitte>
      {[['Oxidation', 'Reduktion'], ['Minuspol', 'Pluspol'], ['Anode', 'Kathode']].map(([l, r], i) => (
        <g key={l}><Mitte x={44} y={206 + i * 17} f={ZINK}>{l}</Mitte><Mitte x={176} y={206 + i * 17} f={KUPFER}>{r}</Mitte></g>
      ))}
    </Zelle>
  )],
  'c7-atome-frage': [192, 'Drei Zink-Atome gehen vom Blech in die Lösung. Am Draht steht: Wie viele Elektronen?', (
    <Zelle key="j">
      <Mitte x={58} y={24} f="#8f5d08">? e⁻</Mitte>
      {[98, 127, 156].map((y) => (
        <g key={y}>
          <circle cx={31} cy={y} r={10} fill={ZINK} />
          <Mitte x={31} y={y + 4} g={11} f="#fff">Zn</Mitte>
          <Pfeil d={`M46 ${y}H62m-5 -4l5 4l-5 4`} f={ZINK} />
          <Mitte x={84} y={y + 5}>Zn²⁺</Mitte>
        </g>
      ))}
    </Zelle>
  )],
  'c7-wege-frage': [192, 'Zelle mit einem Fragezeichen am Draht und einem am Diaphragma.', (
    <Zelle key="d">
      <Mitte x={58} y={26} g={22}>?</Mitte>
      <circle cx={110} cy={130} r={15} fill="#fff" stroke={GLAS} strokeWidth={1.5} />
      <Mitte x={110} y={138} g={22}>?</Mitte>
    </Zelle>
  )],
  'c7-wege': [192, 'Im Draht laufen Elektronen vom Zink zum Kupfer. Durch das Diaphragma wandert SO₄²⁻ nach links und Zn²⁺ nach rechts.', (
    <Zelle key="e" an>
      <Pfeil d="M34 23H82m-6 -5l6 5l-6 5" f={ELEKTRON} />
      <Mitte x={52} y={14} f="#8f5d08">Elektronen</Mitte>
      <Mitte x={156} y={112} f="#3f7a2a">SO₄²⁻</Mitte>
      <Pfeil d="M134 108H78m6 -5l-6 5l6 5" f={SULFAT} />
      <Mitte x={64} y={154} f={ZINK}>Zn²⁺</Mitte>
      <Pfeil d="M86 150H142m-6 -5l6 5l-6 5" f={ZINK} />
    </Zelle>
  )],
  'c7-skala-frage': [220, 'Leere Potenzialskala von −1 V bis +1 V.', <Skala key="f" x={150} bis={1} />],
  'c7-skala': [220, 'Zink bei −0,76 V, Silber bei +0,80 V, Abstand 1,56 V.', (
    <g key="g">
      <Skala x={150} bis={1} />
      <Klammer x={150} von={-0.76} bis={0.8} />
      <Marke x={150} e={-0.76} name="Zn" farbe={ZINK} unter />
      <Marke x={150} e={0.8} name="Ag" farbe="#4a6a8a" />
    </g>
  )],
  'c7-leer-frage': [192, 'Zelle mit dunkler Lampe.', <Zelle key="h" blau={0} />],
  'c7-leer': [190, 'Frische Zelle: Marken 1,10 V auseinander. Leere Zelle: beide Marken auf gleicher Höhe, 0 V.', (
    <g key="i" transform="translate(0 -24)">
      {([['frisch', 50, 0.34], ['leer', 220, -0.76]] as [string, number, number][]).map(([n, x, cu]) => (
        <g key={n}>
          <Mitte x={x + 30} y={42} g={14}>{n}</Mitte>
          <Skala x={x} bis={0.5} />
          <Klammer x={x} von={-0.76} bis={cu} />
          <Marke x={x} e={-0.76} name="Zn" farbe={ZINK} unter />
          <Marke x={x} e={cu} name="Cu" farbe={KUPFER} />
        </g>
      ))}
    </g>
  )],
} satisfies Record<string, [hoehe: number, text: string, bild: React.ReactNode]>;
