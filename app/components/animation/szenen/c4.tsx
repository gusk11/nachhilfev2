'use client';

import { Buehne, K, bahn, fenster, lerp, sanft, tz } from '../Zeit';
import { farben } from '../stil';

// Szenen für den Pfad c4 (Kinetik und Gleichgewicht). Zahlen nachgerechnet in lernwelt/pruefung/c4.md.
// Regel: Teilchen und Graph hängen an derselben Rechnung. Jede Reaktion im Kasten liegt genau dort, wo die Kurve die nächste halbe Zahl kreuzt.
const C = farben();
const GOLDTEXT = '#8f5d08', GRAU = '#6d7b80', WASSER = '#dff0f6', DUNKEL = '#4a5157', IOD = '#7d4bb5';
type XY = [number, number];
type F = (x: number) => number;
const komma = (x: number, n = 0) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('.', ',').replace('-', '−');
const kurve = (f: F, gx: F, gy: F, von: number, bis: number, n = 60) =>
  `M${Array.from({ length: n + 1 }, (_, i) => von + ((bis - von) * i) / n).map((x) => `${gx(x).toFixed(2)},${gy(f(x)).toFixed(2)}`).join('L')}`;
/** gleichbleibendes „Zufallsmuster“ 0–1 */
const streu = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

const Wort = ({ x, y, farbe = C.text, anker = 'middle', gross = 13, deck = 1, children }: { x: number; y: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; deck?: number; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={gross} fontWeight={700} textAnchor={anker} fill={farbe} stroke={C.halo} strokeWidth={3.5} paintOrder="stroke" opacity={deck}>{children}</text>
);
const Achsen = ({ x0, x1, y, x, oben }: { x0: number; x1: number; y: number; x: number; oben: number }) => (
  <path d={`M${x0},${y}H${x1}m-6,-4l6,4l-6,4M${x},${y + 6}V${oben}m-4,6l4,-6l4,6`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
);
const Linie = ({ d, farbe, breite = 3, strich }: { d: string; farbe: string; breite?: number; strich?: string }) => <path d={d} fill="none" stroke={farbe} strokeWidth={breite} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={strich} />;
const Pfeil = ({ d, farbe = C.text, deck = 1, breite = 2.4 }: { d: string; farbe?: string; deck?: number; breite?: number }) => <path d={d} fill="none" stroke={farbe} strokeWidth={breite} strokeLinecap="round" strokeLinejoin="round" opacity={deck} />;

/* ---------- Teilchenwelt: Teilchen haben feste Plätze, zum Reagieren treffen sie sich ---------- */
type Teil = { art: string; platz: XY; geb: number; von?: XY; tod: number; nach?: XY };
type Ereignis = { zeit: number; weg?: string[]; neu: string[]; /** kommt von außen, Startpunkt */ von?: XY };
const HIN = 0.9, AUS = 0.8; // Sekunden zum Treffpunkt und wieder weg
const abstand = (a: XY, b: XY) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.6);

/** Plätze im Raster, leicht versetzt, in gemischter Reihenfolge. Einheit 0–1 in beide Richtungen */
function raster(sp: number, ze: number, k: number): XY[] {
  const p = Array.from({ length: sp * ze }, (_, i): XY => [((i % sp) + 0.5 + (streu(i, k) - 0.5) * 0.3) / sp, (Math.floor(i / sp) + 0.5 + (streu(i, k + 1) - 0.5) * 0.3) / ze]);
  return p.map((x, i) => [streu(i, k + 2), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
function welt(plaetze: XY[], start: string[], ereignisse: Ereignis[]): Teil[] {
  const alle: Teil[] = start.map((art, i) => ({ art, platz: plaetze[i], geb: -9, tod: Infinity }));
  for (const e of [...ereignisse].sort((a, b) => a.zeit - b.zeit)) {
    const da = alle.filter((x) => x.tod === Infinity && x.geb + AUS <= e.zeit - HIN);
    let paar: Teil[] = [], best = Infinity;
    if (e.weg)
      for (const a of da.filter((x) => x.art === e.weg![0])) {
        const g = [a];
        for (const art of e.weg.slice(1)) {
          const n = da.filter((x) => x.art === art && !g.includes(x)).sort((x, y) => abstand(x.platz, a.platz) - abstand(y.platz, a.platz))[0];
          if (n) g.push(n);
        }
        const weit = g.reduce((s, x) => s + abstand(x.platz, a.platz), 0);
        if (g.length === e.weg.length && weit < best) [paar, best] = [g, weit];
      }
    const treff: XY = e.von ?? [paar.reduce((s, x) => s + x.platz[0], 0) / paar.length, paar.reduce((s, x) => s + x.platz[1], 0) / paar.length];
    for (const x of paar) { x.tod = e.zeit; x.nach = treff; }
    const belegt = new Set(alle.filter((x) => x.tod === Infinity).map((x) => x.platz));
    const frei = plaetze.filter((p) => !belegt.has(p)).sort((a, b) => (paar.some((x) => x.platz === b) ? 1 : 0) - (paar.some((x) => x.platz === a) ? 1 : 0) || (e.von ? 0 : abstand(a, treff) - abstand(b, treff)));
    e.neu.forEach((art, i) => alle.push({ art, platz: frei[i], geb: e.zeit, von: treff, tod: Infinity }));
  }
  return alle;
}
/** Ort zur Zeit t. ruhig zittern, solange nichts passiert */
function ort(x: Teil, t: number, i: number): XY {
  const a = x.von ? sanft(fenster(t, x.geb, x.geb + AUS)) : 1, z = x.nach ? sanft(fenster(t, x.tod - HIN, x.tod)) : 0;
  const w = 0.012 * a * (1 - z);
  const p: XY = [lerp(x.von?.[0] ?? 0, x.platz[0], a) + w * Math.sin(t * 1.7 + i * 2.1), lerp(x.von?.[1] ?? 0, x.platz[1], a) + w * Math.cos(t * 1.4 + i * 1.3)];
  return x.nach ? [lerp(p[0], x.nach[0], z), lerp(p[1], x.nach[1], z)] : p;
}
const lebt = (x: Teil, t: number) => x.geb <= t && t < x.tod;
const zahl = (w: Teil[], art: string, t: number) => w.filter((x) => x.art === art && lebt(x, t)).length;
/** N Umsätze ab t0, so verteilt, dass sie zur Kurve 1 − e^(−(t−t0)/tau) passen */
const zeiten = (t0: number, n: number, tau: number) => Array.from({ length: n }, (_, i) => t0 - tau * Math.log(1 - (i + 0.5) / n));
const anteil = (t: number, t0: number, tau: number) => (t <= t0 ? 0 : 1 - Math.exp(-(t - t0) / tau));

/** Ring an der Stelle, an der gerade reagiert wird */
const Blitz = ({ w, t, px, farbe = C.lila }: { w: Teil[]; t: number; px: (p: XY) => XY; farbe?: string }) => (
  <>
    {w.filter((x) => x.nach && t > x.tod - 0.15 && t < x.tod + 0.6).map((x, i) => {
      const [cx, cy] = px(x.nach!), u = fenster(t, x.tod - 0.15, x.tod + 0.6);
      return <circle key={i} cx={cx} cy={cy} r={8 + 13 * u} fill="none" stroke={farbe} strokeWidth={2.2} opacity={0.6 * (1 - u)} />;
    })}
  </>
);

const kreis = (x: number, y: number, r: number, f: string, rand = '#fff') => <circle key={`${x},${y},${f}`} cx={x} cy={y} r={r} fill={f} stroke={rand} strokeWidth={1} />;
const CO2 = ({ x, y, r = 4.6, ring }: { x: number; y: number; r?: number; ring?: boolean }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
    {ring && <circle r={r * 2.7} fill={C.gelbHell} stroke={C.gelb} strokeWidth={2} />}
    {kreis(-r * 1.25, 0, r * 0.95, C.rot)}{kreis(r * 1.25, 0, r * 0.95, C.rot)}{kreis(0, 0, r, DUNKEL)}
  </g>
);

/* ---------- Station 1: Brausetablette kalt und warm ---------- */
const kW = -Math.log(0.4) / 20, kK = -Math.log(0.8) / 20; // nach 20 s: 60 ml warm, 20 ml kalt
const vW: F = (s) => 100 * (1 - Math.exp(-kW * s)), vK: F = (s) => 100 * (1 - Math.exp(-kK * s));

function BrauseGlas({ x, warm, s, v, text }: { x: number; warm: boolean; s: number; v: F; text: string }) {
  const B = 118, O = 18, U = 122, rest = 1 - v(s) / 100, tempo = v(s + 0.5) - v(s - 0.5 < 0 ? 0 : s - 0.5);
  const n = s > 0 ? Math.round(3 + tempo * 5) : 0, br = 24 * Math.sqrt(rest) + 3;
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={2} y={O + 18} width={B - 4} height={U - O - 20} rx={7} fill={warm ? '#fbe3d6' : WASSER} />
      {warm && [30, 59, 88].map((k) => <path key={k} d={`M${k},${O + 8}q-5,-5 0,-10q5,-5 0,-10`} fill="none" stroke="#d9a58d" strokeWidth={2} strokeLinecap="round" />)}
      {Array.from({ length: n }, (_, i) => {
        const h = (s * (0.09 + 0.05 * streu(i, 3)) + streu(i, 4)) % 1;
        return <circle key={i} cx={B / 2 + (streu(i, 5) - 0.5) * (2 * br + 26 * h)} cy={U - 14 - h * (U - O - 40)} r={2 + 2.4 * streu(i, 6)} fill="#fff" stroke={warm ? '#d9a58d' : '#8fbccb'} strokeWidth={1.2} />;
      })}
      <rect x={B / 2 - br} y={U - 6 - 11 * Math.sqrt(rest)} width={2 * br} height={11 * Math.sqrt(rest) + 1} rx={4} fill={C.gelb} />
      <path d={`M0,${O}V${U - 8}q0,8 8,8H${B - 8}q8,0 8,-8V${O}`} fill="none" stroke={GRAU} strokeWidth={2.5} strokeLinecap="round" />
      <Wort x={B / 2} y={U + 18} farbe={warm ? C.rot : C.blau}>{text}</Wort>
    </g>
  );
}
export function Brause() {
  const X0 = 44, Y0 = 268;
  const gx: F = (s) => X0 + s * 6.3, gy: F = (v) => Y0 - v * 1.05;
  return (
    <Buehne
      titel="Warum sprudelt es warm schneller?"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Zwei gleiche Brausetabletten, links kaltes Wasser, rechts warmes. Wir messen, wie viel Gas entsteht.' },
        { ab: 3, text: 'Nach $20$ Sekunden sind im warmen Wasser $60$ ml Gas entstanden, im kalten erst $20$ ml.' },
        { ab: 10.5, text: 'Durchschnitt warm: $60$ ml in $20$ s, also $3$ ml pro Sekunde.' },
        { ab: 15, text: 'Durchschnitt kalt: $20$ ml in $20$ s, also nur $1$ ml pro Sekunde. Der Graph ist flacher.' },
        { ab: 19.5, text: 'Weiter: In den nächsten $20$ s kommen warm nur noch $24$ ml dazu, also $1{,}2$ ml pro Sekunde.' },
        { ab: 25.5, text: 'Die Tablette ist fast weg. Weniger Teilchen, weniger Stöße: Die Reaktion wird immer langsamer.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const s = t < 19.5 ? 20 * fenster(t, 3.3, 9.6) : 20 + 20 * fenster(t, 19.8, 24.4);
        const dreieck = (v: F, von: number, bis: number, farbe: string, deck: number) => (
          <g opacity={deck}>
            <path d={`M${gx(von)},${gy(v(von))}H${gx(bis)}V${gy(v(bis))}Z`} fill={farbe} opacity={0.16} />
            <path d={`M${gx(von)},${gy(v(von))}H${gx(bis)}V${gy(v(bis))}`} fill="none" stroke={farbe} strokeWidth={2} strokeDasharray="5 4" />
          </g>
        );
        const eins = u(10.8, 11.8) * (1 - u(19.5, 20)), zwei = u(15.3, 16.3) * (1 - u(19.5, 20)), drei = u(24.4, 25.2);
        return (
          <>
            <svg viewBox="0 0 340 292" className="w-full" role="img" aria-label={`Nach ${komma(s)} Sekunden: warm ${komma(vW(s))} ml Gas, kalt ${komma(vK(s))} ml Gas`}>
              <BrauseGlas x={34} warm={false} s={s} v={vK} text="kalt" />
              <BrauseGlas x={188} warm s={s} v={vW} text="warm" />
              <Achsen x0={X0 - 6} x1={326} y={Y0} x={X0} oben={158} />
              <Wort x={X0 + 8} y={166} anker="start" gross={12} farbe={C.leise}>Gas in ml</Wort>
              <Wort x={330} y={Y0 + 17} anker="end" gross={12} farbe={C.leise}>Zeit in s</Wort>
              {[20, 40].map((v) => <text key={v} x={gx(v)} y={Y0 + 16} fontSize={13} textAnchor="middle" fill={C.text}>{v}</text>)}
              {[20, 60].map((v) => <g key={v}><path d={`M${X0 - 4},${gy(v)}h4`} stroke={C.achse} strokeWidth={1.4} /><text x={X0 - 8} y={gy(v) + 4} fontSize={13} textAnchor="end" fill={C.text}>{v}</text></g>)}
              {dreieck(vW, 0, 20, C.rot, eins)}
              {dreieck(vK, 0, 20, C.blau, zwei)}
              {dreieck(vW, 20, 40, C.rot, drei)}
              {s > 0 && <Linie d={kurve(vK, gx, gy, 0, s)} farbe={C.blau} />}
              {s > 0 && <Linie d={kurve(vW, gx, gy, 0, s)} farbe={C.rot} />}
              {([[vK, C.blau], [vW, C.rot]] as const).map(([v, f]) => <circle key={f} cx={gx(s)} cy={gy(v(s))} r={5} fill={f} stroke={C.halo} strokeWidth={1.5} />)}
              <Wort x={gx(s) + 10} y={gy(vW(s)) - 4} anker="start" farbe={C.rot} deck={fenster(s, 2, 5)}>warm</Wort>
              <Wort x={gx(s) + 10} y={gy(vK(s)) + 5} anker="start" farbe={C.blau} deck={fenster(s, 2, 5)}>kalt</Wort>
            </svg>
            <div className="relative h-[34px] text-center text-[16px]">
              {([
                [`\\textcolor{${C.rot}}{\\frac{60\\,\\text{ml}}{20\\,\\text{s}} = 3\\,\\frac{\\text{ml}}{\\text{s}}}`, u(11.8, 12.6) * (1 - u(15, 15.4))],
                [`\\textcolor{${C.blau}}{\\frac{20\\,\\text{ml}}{20\\,\\text{s}} = 1\\,\\frac{\\text{ml}}{\\text{s}}}`, u(16.3, 17.1) * (1 - u(19.5, 19.9))],
                [`\\textcolor{${C.rot}}{\\frac{24\\,\\text{ml}}{20\\,\\text{s}} = 1{,}2\\,\\frac{\\text{ml}}{\\text{s}}}`, drei],
              ] as [string, number][]).map(([tex, deck]) => <div key={tex} className="absolute inset-0" style={{ opacity: deck }}><K tex={tex} /></div>)}
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 1: Welcher Stoß wirkt? CO + NO₂ → CO₂ + NO ---------- */
export function Stoss() {
  const M = 78; // Höhe der Bahn
  // Mitte des C-Atoms und des N-Atoms, Abstand beim Stoß 56 (dazwischen liegt das O)
  const TX = 140, TN = 196;
  return (
    <Buehne
      titel="Wann reagieren zwei Teilchen?"
      dauer={28}
      schritte={[
        { ab: 0, text: 'In heißen Abgasen treffen sich zwei Moleküle: $\\text{CO}$ und $\\text{NO}_2$. Reicht jeder Zusammenstoß?' },
        { ab: 3, text: 'Zu langsam: Die beiden prallen ab. Die Energie reicht nicht.' },
        { ab: 9, text: 'Schnell genug, aber falsch herum: $\\text{O}$ trifft auf $\\text{O}$. Sie prallen wieder ab.' },
        { ab: 15, text: 'Schnell genug und richtig herum: Ein $\\text{O}$ wechselt die Seite. Es entstehen $\\text{CO}_2$ und $\\text{NO}$.' },
        { ab: 22, text: 'Nur ein wirksamer Stoß führt zur Reaktion: genug Energie und richtige Richtung.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        // d: Abstand der Moleküle vom Treffpunkt. gleichmäßig, damit man das Tempo sieht
        const lin = (p: XY[]) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], fenster(t, p[i - 1][0], p[i][0])); return p[p.length - 1][1]; };
        const d = t < 9 ? lin([[3.2, 86], [6, 0], [8.8, 86]]) : t < 15 ? lin([[10.2, 86], [11.6, 0], [13, 86]]) : lin([[16.2, 86], [17.6, 0], [18.6, 0], [20.6, 86]]);
        const kehrt = bahn(t, [[9.1, 0], [9.9, 180], [15.1, 180], [15.9, 0]]); // CO dreht sich
        const o = u(17.7, 18.5); // das O wechselt
        const energie = t < 9 ? 0.3 : lerp(0.3, 0.85, u(9.2, 10));
        const cx = TX - d - (kehrt / 180) * 26, nx = TN + d; // bei falscher Richtung liegt O vorn, darum etwas mehr Abstand
        const a = (g: number) => (g * Math.PI) / 180;
        const oFern: XY = [cx - 27 * Math.cos(a(kehrt)), M - 27 * Math.sin(a(kehrt))];
        const oBruecke: XY = [lerp(nx - 25, cx + 27, o), M + lerp(12, 0, o) ];
        const treffer = (z: number, r: string) => { const k = fenster(t, z - 0.05, z + 0.7); return k > 0 && k < 1 ? <circle cx={(TX + TN) / 2} cy={M} r={14 + 26 * k} fill="none" stroke={r} strokeWidth={3} opacity={1 - k} /> : null; };
        const urteil = t < 9 ? u(6.3, 7) : t < 15 ? u(11.9, 12.6) : u(18.6, 19.4);
        const gut = t >= 15;
        const atom = (x: number, y: number, r: number, f: string, s: string) => (
          <g><circle cx={x} cy={y} r={r} fill={f} stroke="#fff" strokeWidth={1.6} /><text x={x} y={y + 5.5} fontSize={15} fontWeight={700} textAnchor="middle" fill="#fff">{s}</text></g>
        );
        return (
          <svg viewBox="0 0 340 216" className="w-full" role="img" aria-label="Ein CO-Molekül und ein NO₂-Molekül stoßen zusammen">
            <rect x={6} y={18} width={328} height={120} rx={12} fill="#f7f9fa" stroke={C.gitter} />
            {treffer(6, C.rot)}{treffer(11.6, C.rot)}{treffer(17.6, C.gruen)}
            {atom(oFern[0], oFern[1], 16, C.rot, 'O')}
            {atom(cx, M, 17, DUNKEL, 'C')}
            {atom(nx + 25, M + 12, 16, C.rot, 'O')}
            {atom(nx, M - 2, 18, C.blau, 'N')}
            {atom(oBruecke[0], oBruecke[1], 16, C.rot, 'O')}
            <Wort x={cx - 13 + (kehrt / 180) * 26} y={M + 46} gross={14} deck={d > 40 ? 1 : 0}>{o < 0.5 ? 'CO' : <>CO<tspan dy={3} fontSize={10}>2</tspan></>}</Wort>
            <Wort x={nx + 6} y={M + 46} gross={14} deck={d > 40 ? 1 : 0}>{o < 0.5 ? <>NO<tspan dy={3} fontSize={10}>2</tspan></> : 'NO'}</Wort>
            <Wort x={170} y={36} gross={15} farbe={gut ? '#3f7a2a' : C.rot} deck={urteil * (1 - (t >= 9 && t < 9.6 ? 1 : 0))}>{t < 9 ? 'prallt ab' : gut ? 'wirksamer Stoß' : 'prallt ab'}</Wort>
            {/* Energie des Stoßes mit Mindestwert */}
            <Wort x={14} y={168} anker="start" gross={13}>Energie beim Stoß</Wort>
            <rect x={14} y={176} width={312} height={14} rx={7} fill="#eef1f2" />
            <rect x={14} y={176} width={312 * energie * u(0.4, 1.4)} height={14} rx={7} fill={energie > 0.55 ? C.gelb : '#b9c3c8'} />
            <path d="M186,170V196" stroke={C.lila} strokeWidth={2.6} strokeLinecap="round" />
            <Wort x={186} y={210} gross={13} farbe={C.lila}>nötige Mindestenergie</Wort>
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 1: Katalysator. Kartoffel im Wasserstoffperoxid, daneben der Energieberg ---------- */
export function Katalysator() {
  const X0 = 26, Y0 = 268;
  const gx: F = (x) => X0 + x * 296, gy: F = (e) => Y0 - 8 - e * 128;
  // Energie: Start 0,38, Ende 0,08. Berg mit Gipfel bei x = 0,48
  const grund: F = (x) => 0.38 - 0.3 * sanft((x - 0.3) / 0.5);
  const berg = (h: number): F => (x) => { const g = grund(x), k = Math.exp(-(((x - 0.48) / 0.12) ** 2)); return g * (1 - k) + h * k; };
  const HOCH = berg(1), TIEF = berg(0.56);
  const G = 0.48;
  /** Stelle links vom Gipfel, an der die Energie e erreicht ist */
  const stelle = (f: F, e: number) => { let a = 0.2, b = G; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (f(m) < e) a = m; else b = m; } return a; };
  const kugeln = [{ e: 0.62, x: 0.03 }, { e: 0.7, x: 0.1 }, { e: 0.58, x: 0.17 }];
  return (
    <Buehne
      titel="Was macht ein Katalysator?"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Im Glas ist Wasserstoffperoxid. Es könnte zu Wasser und Sauerstoff zerfallen, aber man sieht nichts.' },
        { ab: 4, text: 'Die Teilchen müssen erst über einen Energieberg. Ihr Schwung reicht nicht, sie rollen zurück.' },
        { ab: 10, text: 'Die Höhe des Berges heißt Aktivierungsenergie $E_A$.' },
        { ab: 13.5, text: 'Ein Stück rohe Kartoffel kommt dazu. Darin steckt ein Katalysator. Es öffnet sich ein Weg mit kleinerem Berg.' },
        { ab: 18.5, text: 'Mit demselben Schwung kommen die Teilchen jetzt hinüber. Im Glas schäumt es: Sauerstoff entsteht.' },
        { ab: 25, text: 'Start und Ziel liegen gleich hoch wie vorher. Der Katalysator ist nicht verbraucht.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const kat = u(15.4, 17), rein = u(13.8, 15.2), schaum = u(19.6, 22.6);
        const alleine = u(4.2, 5);
        return (
          <svg viewBox="0 0 340 292" className="w-full" role="img" aria-label="Oben ein Glas mit Wasserstoffperoxid und Kartoffel, darunter das Energiediagramm mit und ohne Katalysator">
            {/* Glas */}
            <rect x={28} y={46} width={84} height={60} rx={6} fill={WASSER} />
            {schaum > 0 && Array.from({ length: 22 }, (_, i) => {
              const h = streu(i, 1) * 34 * schaum;
              return <circle key={i} cx={36 + ((i * 11) % 70) + 4 * streu(i, 2)} cy={46 - h} r={(4 + 3 * streu(i, 3)) * Math.min(1, schaum * 1.6)} fill="#fff" stroke="#9fb8c1" strokeWidth={1.2} />;
            })}
            {t >= 18.5 && Array.from({ length: 9 }, (_, i) => { const h = (t * 0.45 + streu(i, 7)) % 1; return <circle key={i} cx={54 + 34 * streu(i, 8)} cy={92 - 42 * h} r={2.6} fill="#fff" stroke="#8fbccb" strokeWidth={1.1} opacity={schaum} />; })}
            <g transform={`translate(70 ${lerp(-24, 94, rein)})`} opacity={fenster(t, 13.6, 13.9)}>
              <path d="M-22,4Q-22,-10 -6,-11Q14,-13 21,-3Q24,9 8,10Q-14,12 -22,4Z" fill="#f0dc9a" stroke="#a8793b" strokeWidth={2.4} />
            </g>
            <path d="M26,14V100q0,8 8,8H106q8,0 8,-8V14" fill="none" stroke={GRAU} strokeWidth={2.5} strokeLinecap="round" />
            <Wort x={128} y={40} anker="start" gross={14}>Wasserstoffperoxid</Wort>
            <Wort x={128} y={62} anker="start" gross={13} farbe={C.leise} deck={1 - u(13.6, 14.2)}>nichts zu sehen</Wort>
            <Wort x={128} y={62} anker="start" gross={13} farbe={GOLDTEXT} deck={u(14.6, 15.3)}>+ rohe Kartoffel</Wort>
            <Wort x={128} y={84} anker="start" gross={13} farbe="#14718c" deck={u(20.5, 21.4)}>Schaum: Sauerstoff</Wort>
            {/* Energiediagramm */}
            <path d={`M${X0 - 8},${Y0}H328m-6,-4l6,4l-6,4M${X0 - 8},${Y0}V126m-4,6l4,-6l4,6`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
            <Wort x={X0} y={134} anker="start" gross={12} farbe={C.leise}>Energie</Wort>
            <Wort x={328} y={Y0 + 17} anker="end" gross={12} farbe={C.leise}>Verlauf der Reaktion</Wort>
            <Linie d={kurve(HOCH, gx, gy, 0, 1, 90)} farbe={kat > 0.5 ? '#c3cbd0' : C.blau} />
            <g opacity={kat}><Linie d={kurve(TIEF, gx, gy, 0, 1, 90)} farbe={C.gruen} /></g>
            <g opacity={u(10.3, 11.2) * (1 - u(18.5, 19.2) * 0.65)}>
              <path d={`M${gx(0.24)},${gy(0.38)}H${gx(0.62)}`} stroke={C.leise} strokeWidth={1.3} strokeDasharray="4 4" />
              <Pfeil d={`M${gx(G)},${gy(0.4)}V${gy(0.97)}m-5,8l5,-8l5,8`} farbe={C.lila} />
              <Wort x={gx(G) + 10} y={gy(0.82)} anker="start" gross={16} farbe={C.lila}>E<tspan dy={4} fontSize={11}>A</tspan></Wort>
            </g>
            <Wort x={gx(G) + 44} y={gy(0.5)} anker="start" farbe="#3f7a2a" deck={u(17, 17.8)}>mit Katalysator</Wort>
            {kugeln.map((q, i) => {
              let x = q.x;
              if (t < 10) { const a = stelle(HOCH, q.e); x = lerp(q.x, a, bahn(t, [[4.6 + i * 1.3, 0], [6 + i * 1.3, 1], [7.1 + i * 1.1, 0]])); }
              else if (t >= 18.5) x = lerp(q.x, 0.97 - (2 - i) * 0.07, u(18.9 + (2 - i) * 1.1, 21.6 + (2 - i) * 1.1));
              const f = t >= 18.5 ? TIEF : HOCH;
              return <circle key={i} cx={gx(x)} cy={gy(f(x)) - 7.5} r={6.5} fill={C.gelb} stroke="#fff" strokeWidth={1.5} opacity={alleine} />;
            })}
            <Wort x={gx(0.1)} y={gy(0.38) + 20} gross={12} farbe={C.text} deck={alleine}>Start</Wort>
            <Wort x={gx(0.88)} y={gy(0.08) - 26} gross={12} farbe={C.text} deck={alleine}>Ziel</Wort>
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Sprudelflasche (Stationen 2 und 3) ---------- */
const FX = 82; // Mitte der Flasche
function Flasche({ deckel, children }: { deckel: number; children: React.ReactNode }) {
  const form = `M${FX - 17},36V56Q${FX - 17},66 ${FX - 38},76Q${FX - 60},86 ${FX - 60},106V246q0,12 12,12H${FX + 48}q12,0 12,-12V106Q${FX + 60},86 ${FX + 38},76Q${FX + 17},66 ${FX + 17},56V36`;
  return (
    <g>
      <path d={form} fill="#f6fafb" />
      <path d={`M${FX - 59},118H${FX + 59}V246q0,11 -11,11H${FX - 48}q-11,0 -11,-11Z`} fill={WASSER} />
      <path d={`M${FX - 59},118H${FX + 59}`} stroke="#9ccbdb" strokeWidth={2} />
      {children}
      <path d={form} fill="none" stroke={GRAU} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${46 * deckel} ${-16 * Math.sin(Math.PI * Math.min(1, deckel)) + 18 * deckel}) rotate(${50 * deckel} ${FX} 28)`}>
        <rect x={FX - 21} y={20} width={42} height={17} rx={4} fill={C.blau} />
        <path d={[-12, -4, 4, 12].map((k) => `M${FX + k},24v9`).join('')} stroke="#fff" strokeWidth={1.6} opacity={0.7} />
      </g>
    </g>
  );
}
const IM_WASSER: XY[] = [[42, 140], [82, 134], [120, 144], [60, 162], [100, 166], [38, 186], [78, 192], [122, 184], [54, 214], [98, 216], [40, 238], [80, 240]];
const IM_GAS: XY[] = [[52, 96], [112, 96], [82, 78], [82, 102]];
/** Weg über Haltepunkte [ab, bis, Ziel] */
const weg = (t: number, start: XY, w: [number, number, XY][]): XY => {
  let p = start;
  for (const [a, b, z] of w) { const k = sanft(fenster(t, a, b)); p = [lerp(p[0], z[0], k), lerp(p[1], z[1], k)]; }
  return p;
};
const zittern = (t: number, i: number): XY => [1.6 * Math.sin(t * 1.7 + i * 2.1), 1.6 * Math.cos(t * 1.4 + i * 1.3)];

// 12 Teilchen im Wasser, 4 gehen ins Gas. Tempo raus = Zahl im Wasser, Tempo rein = 2 mal Zahl im Gas, also am Ende beide 8.
const FL_T0 = 4.6, FL_TAU = 2.1;
const FL_RAUS = zeiten(FL_T0, 4, FL_TAU);
const FL_WEGE: Record<number, [number, number, XY][]> = {
  0: [[FL_RAUS[0] - 0.6, FL_RAUS[0] + 0.6, IM_GAS[0]], [20.6, 22.2, IM_WASSER[0]]],
  2: [[FL_RAUS[1] - 0.6, FL_RAUS[1] + 0.6, IM_GAS[1]]],
  1: [[FL_RAUS[2] - 0.6, FL_RAUS[2] + 0.6, IM_GAS[2]]],
  4: [[FL_RAUS[3] - 0.6, FL_RAUS[3] + 0.6, IM_GAS[3]], [16.6, 18.2, IM_WASSER[4]]],
  3: [[16.6, 18.2, IM_GAS[3]]], // die markierte
  7: [[20.6, 22.2, IM_GAS[0]]],
};
export function FlascheZu() {
  const X0 = 176, Y0 = 232;
  const gx: F = (z) => X0 + (z / 9.4) * 140, gy: F = (v) => Y0 - v * 13.4;
  return (
    <Buehne
      titel="Passiert in der Flasche wirklich nichts?"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Frisch abgefüllt und verschlossen: Alle $\\text{CO}_2$-Teilchen sind im Wasser gelöst, darüber ist noch keins.' },
        { ab: 3.5, text: 'Teilchen gehen aus dem Wasser in den Gasraum (blau). Je weniger im Wasser sind, desto seltener.' },
        { ab: 9, text: 'Im Gasraum sind jetzt mehr Teilchen. Darum gehen auch immer mehr zurück ins Wasser (gold).' },
        { ab: 13, text: 'Beide Linien treffen sich: Hinein und hinaus sind gleich schnell. Die Zahlen bleiben gleich.' },
        { ab: 16, text: 'Achte auf das markierte Teilchen: Es geht hinaus, dafür kommt ein anderes herein.' },
        { ab: 20, text: 'Und wieder ein Tausch. Von außen steht alles still, innen läuft es weiter: ein dynamisches Gleichgewicht.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const f = (z: number) => anteil(z, 0, FL_TAU); // z Sekunden ab Start
        const zEnde = Math.min(9.4, Math.max(0, t - FL_T0));
        const ort2 = (i: number): XY => { const p = weg(t, IM_WASSER[i], FL_WEGE[i] ?? []), z = zittern(t, i); return [p[0] + z[0], p[1] + z[1]]; };
        const gas = IM_WASSER.filter((_, i) => ort2(i)[1] < 118).length;
        const mark = u(15.9, 16.5);
        return (
          <svg viewBox="0 0 340 266" className="w-full" role="img" aria-label={`Verschlossene Sprudelflasche: ${12 - gas} Teilchen gelöst, ${gas} im Gasraum`}>
            <Flasche deckel={0}>
              {IM_WASSER.map((_, i) => { const [x, y] = ort2(i); return <CO2 key={i} x={x} y={y} ring={i === 3 && mark > 0.5} />; })}
            </Flasche>
            <Wort x={176} y={30} anker="start" gross={14}>Gasraum: {gas}</Wort>
            <Wort x={176} y={52} anker="start" gross={14} farbe="#14718c">im Wasser: {12 - gas}</Wort>
            <Achsen x0={X0 - 6} x1={330} y={Y0} x={X0} oben={74} />
            <Wort x={X0 + 9} y={82} anker="start" gross={12} farbe={C.leise}>Wechsel pro Sekunde</Wort>
            <Wort x={330} y={Y0 + 17} anker="end" gross={12} farbe={C.leise}>Zeit</Wort>
            <rect x={gx(7)} y={gy(11)} width={gx(9.4) - gx(7)} height={Y0 - gy(11)} fill={C.lila} opacity={0.12 * u(13.2, 14)} />
            {zEnde > 0 && <Linie d={kurve((z) => 12 - 4 * f(z), gx, gy, 0, zEnde)} farbe={C.blau} />}
            {zEnde > 0 && <Linie d={kurve((z) => 8 * f(z), gx, gy, 0, zEnde)} farbe={C.gelb} />}
            <Wort x={gx(1.5)} y={gy(11.4) + 2} anker="start" farbe="#14718c" deck={u(5.4, 6.2)}>hinaus</Wort>
            <Wort x={gx(2.2)} y={gy(3.6)} anker="start" farbe={GOLDTEXT} deck={u(9.2, 10)}>hinein</Wort>
            <Wort x={gx(8.2)} y={gy(5.6)} farbe={C.lila} deck={u(13.6, 14.4)}>gleich</Wort>
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 2: H₂ + I₂ ⇌ 2 HI, Teilchen und Konzentrations-Zeit-Graph ---------- */
const ART = {
  H2: (x: number, y: number) => <>{kreis(x - 4, y, 4.8, '#fff', GRAU)}{kreis(x + 4, y, 4.8, '#fff', GRAU)}</>,
  I2: (x: number, y: number) => <>{kreis(x - 6, y, 7.2, IOD)}{kreis(x + 6, y, 7.2, IOD)}</>,
  HI: (x: number, y: number) => <>{kreis(x + 3, y, 7.2, C.gelb)}{kreis(x - 6, y - 1, 4.8, '#fff', GRAU)}</>,
  N2: (x: number, y: number) => <>{kreis(x - 5, y, 6.4, C.blau)}{kreis(x + 5, y, 6.4, C.blau)}</>,
  NH3: (x: number, y: number) => <>{kreis(x - 6.6, y + 4, 4.4, '#fff', GRAU)}{kreis(x + 6.6, y + 4, 4.4, '#fff', GRAU)}{kreis(x, y - 7.6, 4.4, '#fff', GRAU)}{kreis(x, y, 6.6, C.blau)}</>,
  Fe: (x: number, y: number) => kreis(x, y, 6.4, C.gelb),
  SCN: (x: number, y: number) => kreis(x, y, 5.4, C.blau),
  Rot: (x: number, y: number) => <><rect x={x - 13} y={y - 8.5} width={26} height={17} rx={8.5} fill="#b3261e" />{kreis(x - 5.2, y, 6, C.gelb)}{kreis(x + 6.2, y, 5, C.blau)}</>,
  S: (x: number, y: number) => kreis(x, y, 9, C.blau),
  A: (x: number, y: number) => kreis(x, y, 9, C.gelb),
  E: (x: number, y: number) => <>{kreis(x - 8, y, 9, C.blau)}{kreis(x + 8, y, 9, C.gelb)}</>,
  W: (x: number, y: number) => <path d={`M${x},${y - 8}q7,8 0,14q-7,-6 0,-14`} fill="#8fd0e6" stroke="#4aa3bf" strokeWidth={1.2} transform={`rotate(0 ${x} ${y})`} />,
} satisfies Record<string, (x: number, y: number) => React.ReactNode>;
type Art = keyof typeof ART;
const Teilchen = ({ w, t, px }: { w: Teil[]; t: number; px: (p: XY) => XY }) => (
  <>
    <Blitz w={w} t={t} px={px} />
    {w.map((x, i) => { if (!lebt(x, t)) return null; const [a, b] = px(ort(x, t, i)); return <g key={i}>{ART[x.art as Art](+a.toFixed(2), +b.toFixed(2))}</g>; })}
  </>
);
const mal = (n: number, art: string) => Array.from({ length: n }, () => art);

const HIN_HI = { weg: ['H2', 'I2'], neu: ['HI', 'HI'] }, RUECK_HI = { weg: ['HI', 'HI'], neu: ['H2', 'I2'] };
const I_T0 = 4.2, I_TAU = 2.2, I_T1 = 25.6, I_TAU1 = 1.6;
const PL_I = raster(7, 3, 11);
const WELT_I = welt(PL_I, [...mal(10, 'H2'), ...mal(10, 'I2')], [...zeiten(I_T0, 8, I_TAU).map((zeit) => ({ zeit, ...HIN_HI })), ...[16.6, 19.4].flatMap((zeit) => [{ zeit, ...HIN_HI }, { zeit, ...RUECK_HI }])]);
const WELT_II = welt(PL_I, mal(20, 'HI'), [...zeiten(I_T1, 2, I_TAU1).map((zeit) => ({ zeit, ...RUECK_HI })), ...[30.4].flatMap((zeit) => [{ zeit, ...HIN_HI }, { zeit, ...RUECK_HI }])]);
export function Iodwasserstoff() {
  const X0 = 34, Y0 = 274, B = 142, X1 = 186;
  const px = ([a, b]: XY): XY => [12 + a * 316, 10 + b * 112];
  const gy: F = (n) => Y0 - n * 5;
  const g1: F = (z) => X0 + (z / 17) * B, g2: F = (z) => X1 + (z / 7) * 130;
  return (
    <Buehne
      titel="Teilchen und Graph zugleich"
      dauer={33}
      schritte={[
        { ab: 0, text: 'In einem heißen Gefäß sind $10$ farblose $\\text{H}_2$ und $10$ violette $\\text{I}_2$. Noch gibt es kein $\\text{HI}$.' },
        { ab: 3, text: 'Je ein $\\text{H}_2$ und ein $\\text{I}_2$ werden zu zwei $\\text{HI}$. Das Violett verblasst, unten entsteht der Graph.' },
        { ab: 12, text: 'Jetzt sind es $2$, $2$ und $16$ Teilchen. Die Linien laufen waagerecht weiter.' },
        { ab: 15, text: 'Trotzdem wird weiter reagiert: Hier hin, dort zurück, beides gleich oft. Darum ändern sich die Zahlen nicht.' },
        { ab: 21.5, text: 'Andersherum: Diesmal starten wir nur mit $20$ Teilchen $\\text{HI}$. Was passiert?' },
        { ab: 24.6, text: 'Ein Teil zerfällt, bis wieder $2$, $2$ und $16$ da sind. Das Gleichgewicht ist von beiden Seiten gleich.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const zweite = t >= 21.5, w = zweite ? WELT_II : WELT_I;
        const h = (a: Art) => zahl(w, a, t);
        const violett = zweite ? 2 * anteil(t, I_T1, I_TAU1) : 10 - 8 * anteil(t, I_T0, I_TAU);
        const z1 = Math.min(17, Math.max(0, t - I_T0)), z2 = Math.min(7, Math.max(0, t - I_T1));
        const a1 = (z: number) => anteil(z, 0, I_TAU), a2 = (z: number) => anteil(z, 0, I_TAU1);
        return (
          <svg viewBox="0 0 340 300" className="w-full" role="img" aria-label={`Im Gefäß: ${h('H2')} H₂, ${h('I2')} I₂, ${h('HI')} HI. Darunter die Teilchenzahlen über der Zeit.`}>
            <rect x={8} y={6} width={324} height={120} rx={12} fill="#fff" />
            <rect x={8} y={6} width={324} height={120} rx={12} fill={IOD} opacity={0.035 * violett} />
            <rect x={8} y={6} width={324} height={120} rx={12} fill="none" stroke={GRAU} strokeWidth={2} />
            <Teilchen w={w} t={t} px={px} />
            <g>
              {ART.H2(26, 142)}<Wort x={42} y={147} anker="start">H₂: {h('H2')}</Wort>
              {ART.I2(134, 142)}<Wort x={153} y={147} anker="start" farbe={IOD}>I₂: {h('I2')}</Wort>
              {ART.HI(248, 142)}<Wort x={264} y={147} anker="start" farbe={GOLDTEXT}>HI: {h('HI')}</Wort>
            </g>
            <Achsen x0={X0 - 6} x1={330} y={Y0} x={X0} oben={162} />
            <Wort x={X0 + 9} y={168} anker="start" gross={12} farbe={C.leise}>Anzahl</Wort>
            <Wort x={332} y={Y0 + 17} anker="end" gross={12} farbe={C.leise}>Zeit</Wort>
            {[2, 10, 16].map((n) => <g key={n}><path d={`M${X0 - 4},${gy(n)}h4`} stroke={C.achse} strokeWidth={1.4} /><text x={X0 - 8} y={gy(n) + 4} fontSize={12} textAnchor="end" fill={C.text}>{n}</text></g>)}
            <path d={`M${X0},${gy(16)}H326`} stroke={C.gelbHell} strokeWidth={1.6} strokeDasharray="4 4" opacity={u(12, 13)} />
            {z1 > 0 && (
              <>
                <Linie d={kurve((z) => 16 * a1(z), g1, gy, 0, z1)} farbe={C.gelb} />
                <Linie d={kurve((z) => 10 - 8 * a1(z), g1, gy, 0, z1)} farbe={IOD} />
              </>
            )}
            <Wort x={g1(7)} y={gy(16) - 5} gross={12} farbe={GOLDTEXT} deck={u(6, 7)}>HI</Wort>
            <Wort x={g1(9)} y={gy(2) - 7} gross={12} farbe={IOD} deck={u(7, 8)}>H₂ und I₂</Wort>
            <g opacity={u(21.5, 22.3)}>
              <path d={`M${X1 - 6},${Y0}V176`} stroke={C.leise} strokeWidth={1.4} strokeDasharray="5 4" />
              <Wort x={g1(8.5)} y={Y0 + 17} gross={12}>Start mit H₂, I₂</Wort>
              <Wort x={X1 + 46} y={Y0 + 17} gross={12}>Start mit HI</Wort>
              <circle cx={g2(z2)} cy={gy(20 - 4 * a2(z2))} r={4.5} fill={C.gelb} />
              <circle cx={g2(z2)} cy={gy(2 * a2(z2))} r={4.5} fill={IOD} />
            </g>
            {zweite && z2 > 0 && (
              <>
                <Linie d={kurve((z) => 20 - 4 * a2(z), g2, gy, 0, z2)} farbe={C.gelb} />
                <Linie d={kurve((z) => 2 * a2(z), g2, gy, 0, z2)} farbe={IOD} />
              </>
            )}
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 3: Flasche öffnen ---------- */
const OEF = 5, OE_T0 = 9.2, OE_TAU = 3; // öffnen, ab dann sprudelt es
const OE_ZEIT = zeiten(OE_T0, 6, OE_TAU);
const OE_REIHE = [1, 4, 0, 6, 2, 7]; // Reihenfolge der gelösten Teilchen, die gehen
export function FlascheAuf() {
  const X0 = 178, Y0 = 240;
  const gx: F = (z) => X0 + (z / 22) * 146, gy: F = (n) => Y0 - n * 11.5;
  const wasser: XY[] = [IM_WASSER[0], IM_WASSER[1], IM_WASSER[2], IM_WASSER[5], IM_WASSER[6], IM_WASSER[7], IM_WASSER[8], IM_WASSER[9]];
  return (
    <Buehne
      titel="Warum sprudelt es beim Öffnen?"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Die Flasche ist zu. Im Gasraum herrscht hoher Druck, das Gleichgewicht ist eingestellt.' },
        { ab: 4.5, text: 'Zisch! Das Gas entweicht, der Druck fällt. Das Gleichgewicht ist gestört.' },
        { ab: 8.5, text: 'Das System gleicht den fehlenden Druck aus: Gelöstes $\\text{CO}_2$ wird zu Gas. Blasen steigen auf.' },
        { ab: 17, text: 'Das neue Gas entweicht auch. Es sprudelt weiter, bis fast nichts mehr gelöst ist: Das Wasser ist schal.' },
        { ab: 22.5, text: 'Eine Störung, und das Gleichgewicht weicht ihr aus. Das ist das Prinzip von Le Chatelier.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const druck = lerp(1, 0.18, u(OEF + 0.2, OEF + 1.8)), w = (-120 + 240 * druck) * (Math.PI / 180);
        const c = (z: number) => 8 - 6 * anteil(z, OE_T0, OE_TAU), z = Math.min(22, t);
        const weit: XY = [FX, -14];
        const da = 8 - OE_ZEIT.filter((q) => t >= q).length;
        return (
          <svg viewBox="0 0 340 266" className="w-full" role="img" aria-label={`Sprudelflasche ${t < OEF ? 'geschlossen' : 'offen'}, noch ${da} von 8 Teilchen gelöst`}>
            <Flasche deckel={u(OEF - 0.3, OEF + 0.9)}>
              {IM_GAS.map((g, i) => {
                const ab = OEF + 0.3 + [2, 3, 0, 1].indexOf(i) * 0.35, [x, y] = weg(t, g, [[ab, ab + 0.8, [FX, 60]], [ab + 0.6, ab + 1.8, weit]]);
                return y > -12 && <CO2 key={i} x={x + zittern(t, i)[0]} y={y} />;
              })}
              {wasser.map((g, i) => {
                const k = OE_REIHE.indexOf(i);
                if (k < 0) return <CO2 key={i} x={g[0] + zittern(t, i)[0]} y={g[1] + zittern(t, i)[1]} />;
                const T = OE_ZEIT[k], auf = 0.8 + (g[1] - 118) / 100;
                const [x, y] = weg(t, g, [[T, T + auf, [lerp(g[0], FX, 0.3), 116]], [T + auf - 0.3, T + auf + 0.7, [FX, 62]], [T + auf + 0.4, T + auf + 1.6, weit]]);
                const blase = u(T - 0.5, T) * (y > 120 ? 1 : 0);
                return y > -12 && (
                  <g key={i}>
                    {blase > 0 && <circle cx={x} cy={y} r={12.5 * blase} fill="#fff" stroke="#7fb6c8" strokeWidth={1.8} />}
                    <CO2 x={x + zittern(t, i)[0] * (1 - blase)} y={y} />
                  </g>
                );
              })}
            </Flasche>
            {/* Druckanzeige */}
            <g transform="translate(214 46)">
              <circle r={31} fill="#fff" stroke={GRAU} strokeWidth={2.6} />
              <path d={`M${(-24 * Math.sin((120 * Math.PI) / 180)).toFixed(1)},12A24,24 0 1,1 20.8,12`} fill="none" stroke={C.gitter} strokeWidth={6} />
              <path d={`M0,0L${(22 * Math.sin(w)).toFixed(2)},${(-22 * Math.cos(w)).toFixed(2)}`} stroke={C.rot} strokeWidth={3} strokeLinecap="round" />
              <circle r={3.5} fill={C.text} />
            </g>
            <Wort x={254} y={42} anker="start" gross={14}>Druck</Wort>
            <Wort x={254} y={61} anker="start" gross={13} farbe={druck > 0.6 ? C.rot : '#14718c'}>{druck > 0.6 ? 'hoch' : 'niedrig'}</Wort>
            <Achsen x0={X0 - 6} x1={330} y={Y0} x={X0} oben={104} />
            <Wort x={X0 + 9} y={112} anker="start" gross={12} farbe={C.leise}>gelöste Teilchen</Wort>
            <Wort x={330} y={Y0 + 17} anker="end" gross={12} farbe={C.leise}>Zeit</Wort>
            {[2, 8].map((n) => <text key={n} x={X0 - 8} y={gy(n) + 4} fontSize={13} textAnchor="end" fill={C.text}>{n}</text>)}
            <g opacity={u(OEF, OEF + 0.6)}>
              <path d={`M${gx(OEF)},${Y0}V${gy(9.6)}`} stroke={C.lila} strokeWidth={1.6} strokeDasharray="4 4" />
              <Wort x={gx(OEF)} y={Y0 + 17} gross={12} farbe={C.lila}>auf</Wort>
            </g>
            <Linie d={kurve(c, gx, gy, 0, Math.max(0.01, z), 80)} farbe={C.blau} />
            <circle cx={gx(z)} cy={gy(c(z))} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 3: Kunstblut, Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺, Zugabe von Fe³⁺ ---------- */
// 4 · 12 · 12, dazu 8 Fe³⁺, neues Gleichgewicht 8 · 8 · 16. Beide Male Rot : (Fe · SCN) = 0,25.
const HIN_FE = { weg: ['Fe', 'SCN'], neu: ['Rot'] }, RUECK_FE = { weg: ['Rot'], neu: ['Fe', 'SCN'] };
const K_ZU = 5.4, K_T0 = 10.4, K_TAU = 2;
const WELT_K = welt(raster(9, 4, 21), [...mal(4, 'Fe'), ...mal(12, 'SCN'), ...mal(12, 'Rot')], [
  { zeit: 2.6, ...HIN_FE }, { zeit: 2.6, ...RUECK_FE },
  ...Array.from({ length: 8 }, (_, i) => ({ zeit: K_ZU + i * 0.18, neu: ['Fe'], von: [0.5 + (i % 2) * 0.03, -0.12] as XY })),
  ...zeiten(K_T0, 4, K_TAU).map((zeit) => ({ zeit, ...HIN_FE })),
  { zeit: 20.6, ...HIN_FE }, { zeit: 20.6, ...RUECK_FE },
]);
export function Kunstblut() {
  const X0 = 34, Y0 = 290;
  const px = ([a, b]: XY): XY => [44 + a * 252, 40 + b * 104];
  const gx: F = (z) => X0 + (z / 22) * 286, gy: F = (n) => Y0 - n * 5.2;
  const a = (z: number) => anteil(z, K_T0, K_TAU), sprung = (z: number) => 8 * fenster(z, K_ZU, K_ZU + 1.3);
  return (
    <Buehne
      titel="Kunstblut wird dunkler"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Kunstblut: $\\text{Fe}^{3+}$ (gold) und $\\text{SCN}^-$ (blau) bilden einen roten Stoff. Das Gleichgewicht ist eingestellt.' },
        { ab: 5, text: 'Wir geben $8$ Teilchen $\\text{Fe}^{3+}$ dazu. Das Gleichgewicht ist gestört.' },
        { ab: 9, text: 'Das System weicht aus: Es verbraucht einen Teil des $\\text{Fe}^{3+}$. Es entsteht mehr Rot, die Lösung wird dunkler.' },
        { ab: 17.5, text: 'Neues Gleichgewicht: Rot steigt von $12$ auf $16$. Man sagt, das Gleichgewicht hat sich nach rechts verschoben.' },
        { ab: 22.5, text: 'Vom zugegebenen $\\text{Fe}^{3+}$ bleibt die Hälfte übrig. Die Störung wird kleiner, aber nicht ganz ausgeglichen.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const z = Math.min(22, t), h = (x: Art) => zahl(WELT_K, x, t), rot = 12 + 4 * a(t);
        return (
          <svg viewBox="0 0 340 312" className="w-full" role="img" aria-label={`Im Glas: ${h('Fe')} Eisen-Ionen, ${h('SCN')} Thiocyanat-Ionen, ${h('Rot')} rote Teilchen`}>
            <path d="M34,32H306V142q0,8 -8,8H42q-8,0 -8,-8Z" fill="#c9302a" opacity={0.1 + 0.055 * (rot - 11)} />
            <path d="M32,20V142q0,10 10,10H298q10,0 10,-10V20" fill="none" stroke={GRAU} strokeWidth={2.6} strokeLinecap="round" />
            <g opacity={u(4.9, 5.3) * (1 - u(7.6, 8.4))}>
              <path d="M160,-2V8L166,18H174L180,8V-2" fill={C.gelbHell} stroke={GRAU} strokeWidth={2} />
              <Wort x={190} y={14} anker="start" gross={13} farbe={GOLDTEXT}>+ 8 Fe³⁺</Wort>
            </g>
            <Teilchen w={WELT_K} t={t} px={px} />
            {ART.Fe(24, 170)}<Wort x={36} y={175} anker="start" farbe={GOLDTEXT}>Fe³⁺: {h('Fe')}</Wort>
            {ART.SCN(126, 170)}<Wort x={137} y={175} anker="start" farbe="#14718c">SCN⁻: {h('SCN')}</Wort>
            {ART.Rot(242, 170)}<Wort x={261} y={175} anker="start" farbe="#b3261e">rot: {h('Rot')}</Wort>
            <Achsen x0={X0 - 6} x1={332} y={Y0} x={X0} oben={190} />
            <Wort x={X0 + 9} y={197} anker="start" gross={12} farbe={C.leise}>Anzahl</Wort>
            <Wort x={334} y={Y0 + 17} anker="end" gross={12} farbe={C.leise}>Zeit</Wort>
            {[4, 8, 12, 16].map((n) => <g key={n}><path d={`M${X0 - 4},${gy(n)}h4`} stroke={C.achse} strokeWidth={1.4} /><text x={X0 - 8} y={gy(n) + 4} fontSize={12} textAnchor="end" fill={C.text}>{n}</text></g>)}
            <g opacity={u(K_ZU, K_ZU + 0.6)}>
              <path d={`M${gx(K_ZU)},${Y0}V196`} stroke={C.lila} strokeWidth={1.6} strokeDasharray="4 4" />
              <Wort x={gx(K_ZU)} y={Y0 + 17} gross={12} farbe={C.lila}>Zugabe</Wort>
            </g>
            <Linie d={kurve((q) => 4 + sprung(q) - 4 * a(q), gx, gy, 0, Math.max(0.01, z), 160)} farbe={C.gelb} />
            <Linie d={kurve((q) => 12 - 4 * a(q), gx, gy, 0, Math.max(0.01, z), 120)} farbe={C.blau} />
            <Linie d={kurve((q) => 12 + 4 * a(q), gx, gy, 0, Math.max(0.01, z), 120)} farbe="#b3261e" strich={z < K_T0 ? '7 6' : undefined} />
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 3: Ammoniak im Kolben ---------- */
// 3 N₂ · 9 H₂ · 2 NH₃ (14) → drücken → 1 · 3 · 6 (10) → erhitzen → 2 · 6 · 4 (12)
const HIN_N = { weg: ['N2', 'H2', 'H2', 'H2'], neu: ['NH3', 'NH3'] }, RUECK_N = { weg: ['NH3', 'NH3'], neu: ['N2', 'H2', 'H2', 'H2'] };
const WELT_N = welt(raster(3, 5, 5), [...mal(3, 'N2'), ...mal(9, 'H2'), ...mal(2, 'NH3')], [{ zeit: 11, ...HIN_N }, { zeit: 13.4, ...HIN_N }, { zeit: 21.4, ...RUECK_N }]);
function Halm({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <path d={`M${x},${y}Q${x + 3},${y - h / 2} ${x},${y - h}`} fill="none" stroke={C.gruen} strokeWidth={3} strokeLinecap="round" />
      <path d={`M${x},${y - h * 0.3}q${h * 0.2},-2 ${h * 0.28},-${h * 0.22}M${x + 1},${y - h * 0.5}q-${h * 0.2},-2 -${h * 0.28},-${h * 0.2}`} fill="none" stroke={C.gruen} strokeWidth={2.6} strokeLinecap="round" />
      {[0, 1, 2, 3].map((k) => <g key={k}><ellipse cx={x - 3.5} cy={y - h - 1 - k * 5.5} rx={3} ry={4} fill={C.gelb} /><ellipse cx={x + 3.5} cy={y - h - 3 - k * 5.5} rx={3} ry={4} fill={C.gelb} /></g>)}
    </g>
  );
}
export function Ammoniak() {
  const L = 16, R = 156, UN = 226;
  return (
    <Buehne
      titel="Mehr Ammoniak für Dünger"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Aus Ammoniak wird Dünger. Im Kolben wird aus $4$ Gasteilchen ($\\text{N}_2$ und $3\\,\\text{H}_2$) nur $2$ Teilchen $\\text{NH}_3$.' },
        { ab: 5, text: 'Der Kolben drückt: gleich viele Teilchen, weniger Platz. Der Druck steigt.' },
        { ab: 9, text: 'Das System weicht zur Seite mit weniger Gasteilchen aus. Aus $14$ Teilchen werden $10$, es entsteht $\\text{NH}_3$.' },
        { ab: 16, text: 'Jetzt wird geheizt. Die Bildung von $\\text{NH}_3$ gibt Wärme ab, der Zerfall braucht Wärme.' },
        { ab: 19.5, text: 'Das System verbraucht die Wärme: $\\text{NH}_3$ zerfällt wieder. Hitze ist hier also schlecht für die Ausbeute.' },
        { ab: 24, text: 'Viel Ammoniak gibt es bei hohem Druck und niedriger Temperatur.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const oben = lerp(34, 112, u(5.4, 7.8)), heiss = u(16.4, 17.6);
        const px = ([a, b]: XY): XY => [L + 10 + a * (R - L - 20), oben + 16 + b * (UN - oben - 28)];
        const h = (x: Art) => zahl(WELT_N, x, t), alle = h('N2') + h('H2') + h('NH3');
        const nh3 = 2 + 4 * u(11, 14.4) - 2 * u(21.4, 22.8);
        return (
          <svg viewBox="0 0 340 266" className="w-full" role="img" aria-label={`Kolben mit ${h('N2')} N₂, ${h('H2')} H₂ und ${h('NH3')} NH₃`}>
            <rect x={L} y={oben} width={R - L} height={UN - oben} fill="#eef6f9" />
            <rect x={L} y={oben} width={R - L} height={UN - oben} fill={C.rot} opacity={0.16 * heiss} />
            <Teilchen w={WELT_N} t={t} px={px} />
            <path d={`M${L},20V${UN}H${R}V20`} fill="none" stroke={GRAU} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <rect x={L + 2} y={oben - 9} width={R - L - 4} height={10} rx={2} fill="#9aa6ab" />
            <path d={`M${(L + R) / 2},${oben - 9}V2`} stroke="#9aa6ab" strokeWidth={9} />
            <Pfeil d={`M${L + 26},${oben - 38}v20m-6,-7l6,7l6,-7M${R - 26},${oben - 38}v20m-6,-7l6,7l6,-7`} farbe={C.lila} breite={3} deck={u(5.6, 6.6)} />
            <g opacity={heiss}>
              {[46, 86, 126].map((x, i) => { const g = 1 + 0.12 * Math.sin(t * 7 + i * 2); return <path key={x} d={`M${x},${UN + 36}q-11,-8 -6,${-18 * g}q3,5 4,2q1,-9 4,${-12 * g}q9,12 8,20q-1,7 -10,${8}Z`} fill={C.gelb} stroke={C.rot} strokeWidth={1.5} />; })}
            </g>
            <Wort x={178} y={28} anker="start" gross={15}>Gasteilchen: {alle}</Wort>
            <g>
              {ART.N2(188, 52)}<Wort x={206} y={57} anker="start" farbe="#14718c">N₂: {h('N2')}</Wort>
              {ART.H2(188, 77)}<Wort x={206} y={82} anker="start">H₂: {h('H2')}</Wort>
              {ART.NH3(188, 104)}<Wort x={206} y={109} anker="start" farbe={C.lila}>NH₃: {h('NH3')}</Wort>
            </g>
            <path d="M176,232H330" stroke="#a8793b" strokeWidth={5} strokeLinecap="round" />
            {[196, 230, 264, 298].map((x, i) => <Halm key={x} x={x} y={230} h={10 + nh3 * 9 + (i % 2) * 5} />)}
            <Wort x={253} y={254} gross={13} farbe="#3f7a2a">Getreide mit Dünger</Wort>
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 4: Ester, Quotient läuft gegen K = 4 ---------- */
const HIN_E = { weg: ['S', 'A'], neu: ['E', 'W'] };
const E_T0 = 5, E_TAU = 2.2, E_T1 = 20, E_TAU1 = 1.7;
const PL_E = raster(7, 2, 8);
const WELT_E1 = welt(PL_E, [...mal(6, 'S'), ...mal(6, 'A')], zeiten(E_T0, 4, E_TAU).map((zeit) => ({ zeit, ...HIN_E })));
const WELT_E2 = welt(PL_E, [...mal(5, 'S'), ...mal(8, 'A')], zeiten(E_T1, 4, E_TAU1).map((zeit) => ({ zeit, ...HIN_E })));
export function Ester() {
  const Y0 = 262, S0 = 292;
  const px = ([a, b]: XY): XY => [74 + a * 254, 12 + b * 104];
  return (
    <Buehne
      titel="Wie viel Ester entsteht?"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Säure (blau) und Alkohol (gold) reagieren zu Ester und Wasser. Ester riecht nach Nagellackentferner.' },
        { ab: 4, text: 'Es entsteht Ester. Rechts rechnen wir mit: $Q = \\frac{\\text{Ester} \\cdot \\text{Wasser}}{\\text{Säure} \\cdot \\text{Alkohol}}$.' },
        { ab: 12, text: 'Bei $Q = \\frac{4 \\cdot 4}{2 \\cdot 2} = 4$ ist Schluss. Es bleibt Säure übrig, das Gleichgewicht ist erreicht.' },
        { ab: 16, text: 'Anderer Start: $5$ Säure und $8$ Alkohol. Bleibt es wieder bei $4$ stehen?' },
        { ab: 19, text: 'Diesmal enden wir bei $1$, $4$, $4$ und $4$. Auch hier gilt $\\frac{4 \\cdot 4}{1 \\cdot 4} = 4$.' },
        { ab: 25.5, text: 'Der Wert am Ende heißt Gleichgewichtskonstante $K_c$. Bei gleicher Temperatur ist er immer gleich.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const zwei = t >= 16, w = zwei ? WELT_E2 : WELT_E1, h = (x: Art) => zahl(w, x, t);
        // Balken wachsen weich zwischen den ganzen Zahlen
        const x = (zwei ? zeiten(E_T1, 4, E_TAU1) : zeiten(E_T0, 4, E_TAU)).reduce((s, z) => s + u(z - 0.1, z + 0.5), 0);
        const [s0, a0] = zwei ? [5, 8] : [6, 6], q = (x * x) / ((s0 - x) * (a0 - x));
        const by: F = (n) => Y0 - n * 12.5, qy: F = (n) => Y0 - n * 22;
        const balken: [string, number, string, number][] = [['Säure', s0 - x, C.blau, h('S')], ['Alkohol', a0 - x, C.gelb, h('A')], ['Ester', x, C.lila, h('E')], ['Wasser', x, '#8fd0e6', h('W')]];
        return (
          <svg viewBox="0 0 340 292" className="w-full" role="img" aria-label={`Säure ${h('S')}, Alkohol ${h('A')}, Ester ${h('E')}, Wasser ${h('W')}, Quotient ${komma(q, 1)}`}>
            {/* Fläschchen: der Geruch wird mit dem Ester stärker */}
            <g>
              <rect x={14} y={62} width={40} height={52} rx={7} fill="#f3ecfa" stroke={GRAU} strokeWidth={2} />
              <rect x={24} y={46} width={20} height={16} rx={3} fill={GRAU} />
              <rect x={14} y={82} width={40} height={16} fill={C.lila} />
              <text x={34} y={94} fontSize={11} fontWeight={700} textAnchor="middle" fill="#fff">Ester</text>
              {[22, 34, 46].map((k) => <path key={k} d={`M${k},40q-5,-6 0,-12q5,-6 0,-12`} fill="none" stroke={C.lila} strokeWidth={2.2} strokeLinecap="round" opacity={x / 4.6} />)}
            </g>
            <rect x={66} y={6} width={268} height={116} rx={12} fill="#f7f9fa" stroke={GRAU} strokeWidth={2} />
            <Teilchen w={w} t={t} px={px} />
            {balken.map(([name, n, farbe, ganz], i) => (
              <g key={name}>
                <rect x={18 + i * 56} y={by(n)} width={34} height={Y0 - by(n)} rx={3} fill={farbe} />
                <Wort x={35 + i * 56} y={by(n) - 6} gross={14}>{ganz}</Wort>
                <Wort x={35 + i * 56} y={Y0 + 18} gross={12}>{name}</Wort>
              </g>
            ))}
            <path d={`M10,${Y0}H234`} stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" />
            {/* Skala für den Quotienten */}
            <g opacity={u(4.2, 5)}>
              <rect x={S0 - 11} y={qy(5)} width={22} height={Y0 - qy(5)} rx={4} fill="#eef1f2" />
              <rect x={S0 - 11} y={qy(q)} width={22} height={Y0 - qy(q)} rx={3} fill={C.gruen} />
              <path d={`M${S0 - 19},${qy(4)}H${S0 + 19}`} stroke={C.rot} strokeWidth={2.6} />
              {[0, 1, 2, 3, 4].map((n) => <text key={n} x={S0 - 23} y={qy(n) + 4} fontSize={12} textAnchor="end" fill={n === 4 ? C.rot : C.text} fontWeight={n === 4 ? 700 : 400}>{n}</text>)}
              <Wort x={S0 + 1} y={Y0 + 18} gross={13} farbe="#3f7a2a">Q = {komma(q, q > 0.095 && Math.abs(q - Math.round(q)) > 0.05 ? 1 : 0)}</Wort>
            </g>
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 5: Bariumsulfat, Lösen und Ausfallen ---------- */
const BA = C.gelb, SO = C.gruen;
const Ion = ({ x, y, ba }: { x: number; y: number; ba: boolean }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
    <circle r={8.4} fill={ba ? BA : SO} stroke="#fff" strokeWidth={1.2} />
    <text y={3.6} fontSize={10} fontWeight={700} textAnchor="middle" fill={ba ? C.text : '#fff'}>{ba ? '2+' : '2−'}</text>
  </g>
);
/** Platz im Kristall: Spalte 0–9, Reihe 0 (unten) bis 2, abwechselnd Ba²⁺ und SO₄²⁻ */
const kristall = (sp: number, re: number): XY => [22 + sp * 17.4, 152 - re * 17.4];
const istBa = (sp: number, re: number) => (sp + re) % 2 === 0;
const FREI: XY[] = [[28, 58], [62, 48], [98, 60], [132, 46], [168, 58], [42, 88], [80, 92], [118, 86], [154, 92], [182, 84], [24, 82], [60, 72], [138, 70], [100, 34]];
const Glas = ({ children }: { children: React.ReactNode }) => (
  <g>
    <path d="M6,28H196V154q0,9 -9,9H15q-9,0 -9,-9Z" fill={WASSER} />
    {children}
    <path d="M4,12V154q0,11 11,11H187q11,0 11,-11V12" fill="none" stroke={GRAU} strokeWidth={2.6} strokeLinecap="round" />
  </g>
);
const Legende = ({ y }: { y: number }) => (
  <g>
    <Ion x={20} y={y} ba /><Wort x={33} y={y + 5} anker="start" farbe={GOLDTEXT}>Ba²⁺</Wort>
    <Ion x={92} y={y} ba={false} /><Wort x={105} y={y + 5} anker="start" farbe="#3f7a2a">SO₄²⁻</Wort>
  </g>
);
/** Oberkörper wie auf einem Röntgenbild, der Magen leuchtet weiß */
function Roentgen({ x, y, an }: { x: number; y: number; an: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={112} height={132} rx={10} fill="#22303a" />
      <path d="M46,6H66V20Q92,24 98,42V128H14V42Q20,24 46,20Z" fill="#3c4f5c" />
      <path d="M56,20V122" stroke="#8fa3b0" strokeWidth={6} strokeDasharray="7 3" />
      {[36, 50, 64].map((k) => <path key={k} d={`M52,${k}Q28,${k - 4} 24,${k + 16}M60,${k}Q84,${k - 4} 88,${k + 16}`} fill="none" stroke="#7d919e" strokeWidth={3.4} strokeLinecap="round" />)}
      <path d="M62,72Q58,86 70,82Q86,76 88,90Q88,110 66,112Q50,112 48,104Q58,104 64,98Q56,90 62,72Z" fill="#fff" opacity={an} />
    </g>
  );
}
// Oberste Kristallreihe: Paare (0,1) bis (6,7) lösen sich, Paar (8,9) bleibt. Danach tauschen zwei Paare.
const S_T0 = 6, S_TAU = 2.2, S_ZEIT = zeiten(S_T0, 4, S_TAU);
const S_PAARE = [[2, 3], [6, 7], [0, 1], [4, 5]];
export function Saettigung() {
  const X0 = 40, Y0 = 286;
  const gx: F = (z) => X0 + (z / 14) * 280, gy: F = (c) => Y0 - c * 60;
  return (
    <Buehne
      titel="Wie viel Barium löst sich?"
      dauer={29}
      schritte={[
        { ab: 0, text: 'Vor dem Röntgen trinkt man Bariumsulfat. Es macht den Magen im Bild weiß. Gelöste $\\text{Ba}^{2+}$-Ionen wären giftig.' },
        { ab: 5, text: 'Im Wasser gehen Ionen aus dem Kristall heraus. Unten siehst du die Konzentration $c(\\text{Ba}^{2+})$.' },
        { ab: 13, text: 'Bald ist Schluss: Die Lösung ist gesättigt, die Konzentration bleibt gleich.' },
        { ab: 16, text: 'Auch das ist ein dynamisches Gleichgewicht: Ein Paar geht hinaus, ein anderes setzt sich wieder an.' },
        { ab: 21, text: 'Es bleibt bei $10^{-5}$ mol pro Liter. Das sind nur etwa $1{,}4$ mg $\\text{Ba}^{2+}$ in einem Liter.' },
        { ab: 25, text: 'Das Produkt der beiden Konzentrationen heißt Löslichkeitsprodukt: $K_L = 10^{-5} \\cdot 10^{-5} = 10^{-10}$.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const c = (z: number) => anteil(z, 0, S_TAU), z = Math.min(14, Math.max(0, t - S_T0));
        const ionen: { ba: boolean; p: XY }[] = [];
        for (let r = 0; r < 2; r++) for (let s = 0; s < 10; s++) ionen.push({ ba: istBa(s, r), p: kristall(s, r) });
        for (let s = 0; s < 10; s++) {
          const k = S_PAARE.findIndex((p) => p.includes(s)), w: [number, number, XY][] = [];
          const wackel: XY = zittern(t, s);
          let frei = 0;
          if (k >= 0) {
            w.push([S_ZEIT[k] - 0.6, S_ZEIT[k] + 0.7, FREI[k * 2 + (s % 2)]]);
            frei = fenster(t, S_ZEIT[k], S_ZEIT[k] + 0.7);
            if (k === 0) { w.push([16.6, 18.2, kristall(s, 2)]); frei *= 1 - fenster(t, 17.6, 18.2); }
          } else { w.push([16.6, 18.2, FREI[8 + (s % 2)]]); frei = fenster(t, 17.4, 18.2); }
          const p = weg(t, kristall(s, 2), w);
          ionen.push({ ba: istBa(s, 2), p: [p[0] + wackel[0] * frei, p[1] + wackel[1] * frei] });
        }
        return (
          <>
            <svg viewBox="0 0 340 306" className="w-full" role="img" aria-label="Kristall aus Bariumsulfat in Wasser, daneben ein Röntgenbild, darunter die Konzentration über der Zeit">
              <Glas>{ionen.map((q, i) => <Ion key={i} x={q.p[0]} y={q.p[1]} ba={q.ba} />)}</Glas>
              <Roentgen x={218} y={14} an={u(1, 2.6)} />
              <Wort x={274} y={164} gross={13}>Röntgenbild</Wort>
              <Legende y={184} />
              <Achsen x0={X0 - 6} x1={332} y={Y0} x={X0} oben={204} />
              <Wort x={X0 + 9} y={212} anker="start" gross={12} farbe={C.leise}>c(Ba²⁺) in 10⁻⁵ mol/l</Wort>
              <Wort x={332} y={Y0 + 16} anker="end" gross={12} farbe={C.leise}>Zeit</Wort>
              <path d={`M${X0 - 4},${gy(1)}h4`} stroke={C.achse} strokeWidth={1.4} />
              <text x={X0 - 9} y={gy(1) + 4} fontSize={13} textAnchor="end" fill={C.text}>1</text>
              <path d={`M${X0},${gy(1)}H326`} stroke={C.lila} strokeWidth={1.5} strokeDasharray="5 4" opacity={u(13, 14)} />
              {z > 0 && <Linie d={kurve(c, gx, gy, 0, z)} farbe={C.gelb} />}
              <circle cx={gx(z)} cy={gy(c(z))} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
              <Wort x={322} y={gy(1) + 18} anker="end" farbe={C.lila} deck={u(13.4, 14.2)}>gesättigt</Wort>
            </svg>
            <div className="h-[30px] text-center text-[16px]" style={{ opacity: u(25.2, 26) }}><K tex={`K_L = c(\\text{Ba}^{2+}) \\cdot c(\\text{SO}_4^{2-})`} /></div>
          </>
        );
      }}
    </Buehne>
  );
}

// 4 Ba²⁺ und 4 SO₄²⁻ (Produkt 16), dazu 6 SO₄²⁻ (40), dann fallen 2 Paare aus: 2 · 8 = 16
export function Ausfaellen() {
  const X0 = 222, Y0 = 158, E = 10.2;
  const gx: F = (n) => X0 + n * E, gy: F = (n) => Y0 - n * 16;
  const baFrei = [0, 2, 6, 8], soFrei = [1, 3, 5, 7], neu = [4, 9, 10, 11, 12, 13];
  return (
    <Buehne
      titel="Noch weniger Barium in Lösung"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Gesättigte Lösung mit je $4$ freien Ionen. Rechts ist ihr Produkt als Fläche: $4 \\cdot 4 = 16$.' },
        { ab: 4.5, text: 'Wir geben Natriumsulfat dazu, also mehr $\\text{SO}_4^{2-}$. ($\\text{Na}^+$ ist nicht gezeichnet.)' },
        { ab: 9.5, text: 'Jetzt ist das Produkt $4 \\cdot 10 = 40$. Das ist zu viel, die Fläche ragt über die Grenze.' },
        { ab: 13, text: 'Ionen setzen sich an den Kristall an, bis das Produkt wieder $2 \\cdot 8 = 16$ ist.' },
        { ab: 20, text: 'Von $4$ freien $\\text{Ba}^{2+}$ sind nur noch $2$ übrig. So hilft Sulfat auch bei einer Bariumvergiftung.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const aus = [14.6, 17.2], f = aus.reduce((s, z) => s + u(z - 0.3, z + 0.7), 0), zu = 6 * u(5.4, 8);
        const ba = 4 - f, so = 4 + zu - f, zuViel = u(9.3, 10) * (1 - u(17.2, 17.9));
        const frei: { ba: boolean; p: XY; i: number }[] = [];
        baFrei.forEach((k, i) => frei.push({ ba: true, i: k, p: weg(t, FREI[k], i < 2 ? [[aus[i] - 0.9, aus[i] + 0.7, kristall([4, 6][i], 2)]] : []) }));
        soFrei.forEach((k, i) => frei.push({ ba: false, i: k, p: weg(t, FREI[k], i < 2 ? [[aus[i] - 0.9, aus[i] + 0.7, kristall([5, 7][i], 2)]] : []) }));
        neu.forEach((k, i) => { const T = 5 + i * 0.4; if (t > T) frei.push({ ba: false, i: k, p: weg(t, [70 + (i % 3) * 14, -4], [[T, T + 1.2, FREI[k]]]) }); });
        return (
          <>
            <svg viewBox="0 -14 340 236" className="w-full" role="img" aria-label={`Freie Ionen: ${Math.round(ba)} Barium, ${Math.round(so)} Sulfat, Produkt ${Math.round(ba * so)}`}>
              <Glas>
                {[0, 1].flatMap((r) => Array.from({ length: 10 }, (_, s) => <Ion key={`${r}${s}`} x={kristall(s, r)[0]} y={kristall(s, r)[1]} ba={istBa(s, r)} />))}
                {[8, 9].map((s) => <Ion key={s} x={kristall(s, 2)[0]} y={kristall(s, 2)[1]} ba={istBa(s, 2)} />)}
              </Glas>
              {frei.map((q, i) => { const w = zittern(t, i), ruhe = q.p[1] > 112 ? 0 : 1; return <Ion key={i} x={q.p[0] + w[0] * ruhe} y={q.p[1] + w[1] * ruhe} ba={q.ba} />; })}
              <Wort x={132} y={0} anker="start" gross={13} farbe="#3f7a2a" deck={u(4.8, 5.4) * (1 - u(9, 9.6))}>+ 6 SO₄²⁻</Wort>
              {/* Produkt als Fläche */}
              <rect x={gx(0)} y={gy(ba)} width={gx(so) - gx(0)} height={Y0 - gy(ba)} fill={zuViel > 0.5 ? C.rot : C.lila} opacity={0.28} />
              <Achsen x0={X0 - 5} x1={336} y={Y0} x={X0} oben={36} />
              <Linie d={kurve((x) => 16 / x, gx, gy, 2.35, 10.8)} farbe={C.lila} breite={2.4} strich="6 5" />
              <circle cx={gx(so)} cy={gy(ba)} r={5.5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
              <Wort x={X0 + 6} y={27} gross={13} farbe={GOLDTEXT}>Ba²⁺</Wort>
              <Wort x={336} y={Y0 + 34} anker="end" gross={13} farbe="#3f7a2a">SO₄²⁻</Wort>
              {[2, 4].map((n) => <text key={n} x={X0 - 6} y={gy(n) + 4} fontSize={12} textAnchor="end" fill={C.text}>{n}</text>)}
              {[4, 8].map((n) => <text key={n} x={gx(n)} y={Y0 + 16} fontSize={12} textAnchor="middle" fill={C.text}>{n}</text>)}
              <Wort x={336} y={60} anker="end" gross={13} farbe={C.lila}>Grenze: 16</Wort>
              <Legende y={186} />
              <Wort x={20} y={214} anker="start" gross={14}>frei: {Math.round(ba)} und {Math.round(so)}</Wort>
            </svg>
            <div className="h-[30px] text-center text-[16px]"><K tex={`${Math.round(ba)} \\cdot ${Math.round(so)} = \\textcolor{${zuViel > 0.5 ? C.rot : C.lila}}{${tz(Math.round(ba) * Math.round(so))}}`} /></div>
          </>
        );
      }}
    </Buehne>
  );
}
