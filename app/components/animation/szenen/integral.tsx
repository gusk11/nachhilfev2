'use client';

import { Buehne, K, bahn, fenster, lerp, sanft, tz } from '../Zeit';
import { farben } from '../stil';

// Szenen für den Pfad m6 (Integralrechnung). Zahlen nachgerechnet in lernwelt/pruefung/m6.md.
const C = farben();
const GOLDTEXT = '#8f5d08'; // Gold als Schrift: dunkler, sonst zu blass
type F = (x: number) => number;
const komma = (x: number, n = 0) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('.', ',').replace('-', '−');

/** Kurve von f als SVG-Pfad */
const kurve = (f: F, gx: F, gy: F, von: number, bis: number, n = 60) =>
  `M${Array.from({ length: n + 1 }, (_, i) => von + ((bis - von) * i) / n).map((x) => `${gx(x).toFixed(2)},${gy(f(x)).toFixed(2)}`).join('L')}`;
/** Fläche zwischen f und g (ohne g: Achse) */
const flaeche = (f: F, gx: F, gy: F, von: number, bis: number, g: F = () => 0) =>
  bis - von < 1e-6 ? '' : `${kurve(f, gx, gy, von, bis)}L${kurve(g, gx, gy, bis, von).slice(1)}Z`;

const Wort = ({ x, y, farbe = C.text, anker = 'middle', gross = 14, deck = 1, kursiv, children }: { x: number; y: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; deck?: number; kursiv?: boolean; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={gross} fontWeight={700} fontStyle={kursiv ? 'italic' : undefined} textAnchor={anker} fill={farbe} stroke={C.halo} strokeWidth={3.5} paintOrder="stroke" opacity={deck}>{children}</text>
);
const Achsen = ({ x0, x1, y, x, oben, unten }: { x0: number; x1: number; y: number; x: number; oben: number; unten: number }) => (
  <path d={`M${x0},${y}H${x1}m-6,-4l6,4l-6,4M${x},${unten}V${oben}m-4,6l4,-6l4,6`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
);
/** Formelzeilen mit festem Platz: nichts springt, wenn eine dazukommt */
const Zeile = ({ tex, deck }: { tex: string; deck: number }) => <div className="absolute inset-0 text-center text-[16px]" style={{ opacity: deck }}><K tex={tex} /></div>;

/* ---------- Kleine Bilder für den Alltagsbezug ---------- */
/** Auto von der Seite, x ist die Mitte, y die Straße */
const Auto = ({ x, y, farbe = C.gelb, deck = 1 }: { x: number; y: number; farbe?: string; deck?: number }) => (
  <g transform={`translate(${x.toFixed(2)} ${y})`} opacity={deck}>
    <path d="M-17,-5V-11Q-17,-13 -14,-13.5L-9,-20Q-8,-21 -6,-21H4Q6,-21 7,-20L11,-14L15,-12.5Q17,-12 17,-10V-5Z" fill={farbe} />
    <path d="M-9.5,-14L-6,-18.5H-1.5V-14ZM0.5,-14V-18.5H4L7.5,-14Z" fill="#fff" />
    {[-9, 9].map((r) => <circle key={r} cx={r} cy={-4} r={4} fill={C.text} stroke="#fff" strokeWidth={1.2} />)}
  </g>
);
const Ampel = ({ x, y }: { x: number; y: number }) => (
  <g>
    <path d={`M${x},${y}V${y - 26}`} stroke={C.text} strokeWidth={2.4} />
    <rect x={x - 6} y={y - 50} width={12} height={28} rx={3} fill={C.text} />
    {[['#6b3a34', 44], ['#6b5a34', 36], ['#6fd06f', 28]].map(([f, d]) => <circle key={d} cx={x} cy={y - Number(d)} r={3} fill={String(f)} />)}
  </g>
);
const Sonne = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
    <path d={Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4).map((w) => `M${(11 * Math.cos(w)).toFixed(1)},${(11 * Math.sin(w)).toFixed(1)}L${(15 * Math.cos(w)).toFixed(1)},${(15 * Math.sin(w)).toFixed(1)}`).join('')} stroke={C.gelb} strokeWidth={2} strokeLinecap="round" />
    <circle r={8} fill={C.gelb} />
  </g>
);
/** Haus oder Garage mit Solarplatten auf dem Dach, x ist die Mitte, y der Boden */
const Haus = ({ x, y, garage, deck = 1 }: { x: number; y: number; garage?: boolean; deck?: number }) => {
  const b = garage ? 17 : 23, w = garage ? 15 : 20, d = garage ? 8 : 16;
  return (
    <g transform={`translate(${x} ${y})`} opacity={deck} strokeLinejoin="round">
      <rect x={-b + 3} y={-w} width={2 * b - 6} height={w} fill="#f1eee7" stroke={C.text} strokeWidth={1.5} />
      <path d={`M${-b - 2},${-w}L${-b + 7},${-w - d}H${b - 7}L${b + 2},${-w}Z`} fill={garage ? C.gelb : C.blau} stroke={C.text} strokeWidth={1.5} />
      <path d={`M${-b + 2.5},${-w - d / 2}H${b - 2.5}M0,${-w}V${-w - d}`} stroke="#fff" strokeWidth={1.2} />
      {garage ? <path d="M-9,0V-10H9V0M-9,-5H9" fill="none" stroke={C.text} strokeWidth={1.3} /> : <path d="M-4,0V-11H4V0M9,-13h5v5h-5z" fill="#fff" stroke={C.text} strokeWidth={1.3} />}
    </g>
  );
};

/* ---------- Station 1: Graph von F rutscht um C, die Steigung bleibt. Darunter fährt das Auto. ---------- */
export function StammfunktionC() {
  const W = 340, H = 296, X0 = 46, Y0 = 158, STR = 274, TE = 2.4;
  const gx = (x: number) => X0 + x * 108, gy = (y: number) => Y0 - y * 17.5;
  const sx = (m: number) => 20 + (m + 3) * 25; // Straße: 25 Einheiten je Meter
  const steigung = (cx: number, c: number) => `M${gx(cx - 0.62)},${gy(1 + c - 1.24)}L${gx(cx + 0.62)},${gy(1 + c + 1.24)}`;
  return (
    <Buehne
      titel="Wo ist das Auto gestartet?"
      dauer={30}
      schritte={[
        { ab: 0, text: 'Das Auto startet an der Ampel und wird schneller: $v(t) = 2t$. Sein Weg ist $s(t) = t^2$.' },
        { ab: 4.5, text: 'Bei $t = 1$ hat der Graph die Steigung $2$. Das ist genau $v(1)$.' },
        { ab: 8.5, text: 'Startet das Auto $3$ Meter hinter der Ampel, rutscht der ganze Graph um $3$ nach oben.' },
        { ab: 14.5, text: 'Startet es $3$ Meter vor der Ampel, rutscht der Graph um $3$ nach unten.' },
        { ab: 21, text: 'Bei $t = 1$ sind alle drei Autos gleich schnell. Der Tacho verrät also nicht, wo sie gestartet sind.' },
        { ab: 26, text: 'Darum schreibt man $s(t) = t^2 + C$. Das $C$ ist hier der Startpunkt.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const c = bahn(t, [[9.4, 0], [10.8, 3], [15.4, 3], [17.2, -3]]);
        // Fahrzeit: gleichmäßig beim Fahren, damit das Auto wirklich schneller wird
        const z = t < 4.5 ? TE * fenster(t, 0.8, 3.6)
          : t < 11 ? bahn(t, [[4.6, TE], [5.6, 1], [8.6, 1], [9.2, 0]])
          : t < 14.5 ? 2.3 * fenster(t, 11.1, 13.7)
          : t < 17.4 ? bahn(t, [[14.6, 2.3], [15.2, 0]])
          : t < 21 ? TE * fenster(t, 17.5, 20.1)
          : bahn(t, [[21.1, TE], [21.9, 0], [22.1, 0], [23.6, 1], [26.2, 1], [27.4, 0]]);
        const alle = u(21.9, 22.3), xEnde = t < 4.5 ? Math.max(0.01, z) : c > 1 ? lerp(2.45, 2.3, Math.min(1, (c - 1) / 2)) : 2.45;
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Graph von s(t) = t² + C mit C = ${komma(c, 1)}, darunter eine Straße mit Ampel. Das Auto ist ${komma(z * z + c, 1)} Meter von der Ampel entfernt.`}>
              <Achsen x0={X0 - 8} x1={326} y={Y0} x={X0} oben={8} unten={214} />
              <Wort x={326} y={Y0 - 9} farbe={C.leise} anker="end" gross={12}>t in s</Wort>
              <Wort x={X0 + 10} y={16} farbe={C.leise} anker="start" gross={12}>s in m</Wort>
              {[1, 2].map((v) => <text key={v} x={gx(v)} y={Y0 + 16} fontSize={13} textAnchor="middle" fill={C.text}>{v}</text>)}
              {[-3, 3].map((v) => <text key={v} x={X0 - 9} y={gy(v) + 4} fontSize={13} textAnchor="end" fill={C.text}>{komma(v)}</text>)}
              <Wort x={X0 - 9} y={Y0 - 5} anker="end" gross={11} farbe={C.leise}>Ampel</Wort>
              {/* Spuren der früheren Lagen */}
              {([[0, u(9.4, 10.2)], [3, u(15.4, 16.4)]] as const).map(([k, deck]) => (
                <g key={k} opacity={deck}>
                  <path d={kurve((x) => x * x + k, gx, gy, 0, k ? 2.3 : 2.45)} fill="none" stroke={C.blauHell} strokeWidth={3} strokeLinecap="round" />
                  <g opacity={alle}>
                    <path d={steigung(1, k)} stroke={C.gruen} strokeWidth={2.6} strokeLinecap="round" />
                    <circle cx={gx(z)} cy={gy(z * z + k)} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
                  </g>
                </g>
              ))}
              <path d={kurve((x) => x * x + c, gx, gy, 0, xEnde)} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />
              <path d={steigung(1, c)} stroke={C.gruen} strokeWidth={3} strokeLinecap="round" opacity={u(5.6, 6.4)} />
              <circle cx={gx(z)} cy={gy(z * z + c)} r={5.5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
              {/* Straße */}
              <path d={`M6,${STR + 1.5}H334`} stroke="#c9c7c0" strokeWidth={5} strokeLinecap="round" />
              <Ampel x={sx(0)} y={STR - 1} />
              {[-3, 3].map((m) => (
                <g key={m} opacity={m > 0 ? u(9.4, 10.2) : u(15.4, 16.4)}>
                  <path d={`M${sx(m)},${STR - 1}v7`} stroke={C.text} strokeWidth={2} />
                  <text x={m < 0 ? 4 : sx(m)} y={STR + 19} fontSize={12} textAnchor={m < 0 ? 'start' : 'middle'} fill={C.text}>{m < 0 ? '3 m davor' : '3 m dahinter'}</text>
                </g>
              ))}
              {[0, 3].map((k) => <Auto key={k} x={sx(z * z + k)} y={STR - 1} deck={alle} />)}
              <Auto x={sx(z * z + c)} y={STR - 1} />
              <Wort x={334} y={STR - 36} anker="end" gross={13} farbe={GOLDTEXT}>{`t = ${komma(z, 1)} s`}</Wort>
            </svg>
            <div className="h-8 flex justify-center gap-6 text-[16px]">
              <span style={{ opacity: u(1.6, 2.4) }}><K tex={t >= 26 ? `\\textcolor{${C.blau}}{s(t) = t^2 + C}` : `\\textcolor{${C.blau}}{s(t) = t^2${Math.abs(c) < 0.05 ? '' : ` ${c > 0 ? '+' : '-'} ${tz(komma(Math.abs(c), Number.isInteger(c) ? 0 : 1))}`}}`} /></span>
              <span style={{ opacity: u(6, 6.8) }}><K tex={`\\textcolor{${C.gruen}}{s'(1) = 2}`} /></span>
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 2: Steigungen von −cos x ergeben sin x ---------- */
export function SinusStamm() {
  const W = 340, H = 262, X0 = 26, PI = Math.PI;
  const gx = (x: number) => X0 + x * 46;
  const o = (y: number) => 62 - y * 38, un = (y: number) => 196 - y * 38;
  return (
    <Buehne
      titel="Warum steht beim Sinus ein Minus?"
      dauer={26}
      schritte={[
        { ab: 0, text: 'Welche Funktion ergibt abgeleitet $\\sin x$? Wir testen $F(x) = -\\cos x$.' },
        { ab: 3.5, text: 'Wir messen die Steigung und tragen sie unten ein. Bei $x = 0$ ist sie $0$.' },
        { ab: 7, text: 'Der Graph steigt immer steiler. Bei $x = \\frac{\\pi}{2}$ ist die Steigung $1$.' },
        { ab: 11, text: 'Oben ist die Steigung wieder $0$. Danach fällt der Graph, die Steigung ist negativ.' },
        { ab: 18, text: 'Unten ist $\\sin x$ entstanden. Also ist $-\\cos x$ eine Stammfunktion von $\\sin x$.' },
        { ab: 22, text: 'Ohne das Minus wäre jede Steigung umgekehrt (rot). Darum steht es da.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const x = bahn(t, [[7.3, 0], [9.8, PI / 2], [11.3, PI / 2], [13, PI], [13.8, PI], [17.4, 2 * PI]]);
        const m = Math.sin(x), l = 0.62 / Math.hypot(1, m), da = u(3.8, 4.6) * (1 - u(18.2, 19)), rot = u(22.4, 23.6);
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Oben der Graph von minus Kosinus mit wandernder Tangente, unten entsteht aus den Steigungen der Sinus">
            <Achsen x0={X0 - 8} x1={332} y={o(0)} x={X0} oben={10} unten={112} />
            <Achsen x0={X0 - 8} x1={332} y={un(0)} x={X0} oben={144} unten={246} />
            {([['π/2', PI / 2], ['π', PI], ['3π/2', 1.5 * PI], ['2π', 2 * PI]] as const).map(([n, v]) => (
              <g key={n}>
                <path d={`M${gx(v)},${o(0) - 3}v6M${gx(v)},${un(0) - 3}v6`} stroke={C.achse} strokeWidth={1.4} />
                <Wort x={gx(v)} y={un(0) + (v > PI && v < 6 ? -9 : 18)} gross={12}>{n}</Wort>
              </g>
            ))}
            <g opacity={rot}>
              <path d={kurve(Math.cos, gx, o, 0, 2 * PI)} fill="none" stroke={C.rot} strokeWidth={2.2} strokeDasharray="6 5" />
              <path d={kurve((v) => -Math.sin(v), gx, un, 0, 2 * PI)} fill="none" stroke={C.rot} strokeWidth={2.2} strokeDasharray="6 5" />
            </g>
            <path d={kurve((v) => -Math.cos(v), gx, o, 0, 0.01 + (2 * PI - 0.01) * u(0.5, 2.8))} fill="none" stroke={C.lila} strokeWidth={3} strokeLinecap="round" />
            {x > 0.01 && <path d={kurve(Math.sin, gx, un, 0, x)} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />}
            <g opacity={da}>
              <path d={`M${gx(x)},${o(-Math.cos(x))}V${un(m)}`} stroke={C.leise} strokeWidth={1.3} strokeDasharray="4 4" />
              <path d={`M${gx(x - l)},${o(-Math.cos(x) - m * l)}L${gx(x + l)},${o(-Math.cos(x) + m * l)}`} stroke={C.gruen} strokeWidth={3.4} strokeLinecap="round" />
              <circle cx={gx(x)} cy={o(-Math.cos(x))} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
              <circle cx={gx(x)} cy={un(m)} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
            </g>
            <Wort x={gx(PI)} y={14} farbe={C.lila} deck={u(2.2, 3)}>−cos x</Wort>
            <Wort x={x < PI - 0.01 ? 330 : X0 + 10} y={148} anker={x < PI - 0.01 ? 'end' : 'start'} gross={12} farbe={C.gruen} deck={u(3.8, 4.6) * (1 - u(18.2, 19))}>Steigung {komma(m, 1)}</Wort>
            <Wort x={gx(PI / 2) + 30} y={un(1) + 2} anker="start" farbe={C.blau} deck={u(18.4, 19.4)}>sin x</Wort>
          </svg>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 3: Tank füllt sich, die Fläche unter der Rate wächst mit ---------- */
type TankDaten = { rate: F; menge: F; start: number; max: number; tEnde: number; rMin: number; rMax: number; marken: number[] };

/** Links der Tank, rechts die Rate über der Zeit. z ist die Zeit im Vorgang. */
function TankBild({ d, z, laeuft, flaechen, children }: { d: TankDaten; z: number; laeuft: boolean; flaechen: { von: number; bis: number; farbe: string }[]; children?: (gx: F, gy: F) => React.ReactNode }) {
  const W = 340, H = 218, TX = 20, TB = 88, TO = 48, TU = 178;
  const L = 164, UN = 192, OB = 26;
  const gx = (v: number) => L + (v / d.tEnde) * 150, gy = (v: number) => UN - 14 - ((v - d.rMin) / (d.rMax - d.rMin)) * (UN - 14 - OB);
  const menge = d.start + d.menge(z), pegel = TU - (menge / d.max) * (TU - TO - 8), r = d.rate(z);
  const dicke = laeuft ? Math.min(9, 1.5 + Math.abs(r) * 2.4) : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Im Tank sind ${komma(menge, 1)} Liter, die Rate ist ${komma(r, 1)} Liter pro Minute`}>
      {/* Zulauf und Abfluss */}
      <path d={`M${TX - 12},26H${TX + 24}V38`} fill="none" stroke="#9aa3a8" strokeWidth={11} strokeLinejoin="round" />
      {d.rMin < 0 && <path d={`M${TX + TB - 2},${TU - 9}H${TX + TB + 15}V${TU + 6}`} fill="none" stroke="#9aa3a8" strokeWidth={9} strokeLinejoin="round" />}
      {r > 0.02 && dicke > 0 && <rect x={TX + 24 - dicke / 2} y={39} width={dicke} height={Math.max(0, pegel - 39)} fill={C.blau} opacity={0.65} />}
      {r < -0.02 && dicke > 0 && <rect x={TX + TB + 15 - dicke / 2} y={TU + 7} width={dicke} height={26} fill={C.blau} opacity={0.65} />}
      <rect x={TX} y={pegel} width={TB} height={TU - pegel} fill={C.blau} opacity={0.42} />
      <path d={`M${TX},${TO}V${TU}H${TX + TB}V${TO}`} fill="none" stroke={C.achse} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <Wort x={TX + TB / 2} y={H - 14} farbe={C.blau} gross={15}>{komma(menge, Math.abs(menge - Math.round(menge)) < 0.02 ? 0 : 1)} Liter</Wort>
      {/* Rate */}
      {flaechen.map((fl, i) => <path key={i} d={flaeche(d.rate, gx, gy, fl.von, Math.max(fl.von, Math.min(fl.bis, z)))} fill={fl.farbe} />)}
      <Achsen x0={L - 6} x1={332} y={gy(0)} x={L} oben={10} unten={d.rMin < 0 ? UN : gy(0) + 6} />
      <Wort x={L + 9} y={16} anker="start" gross={12} farbe={C.leise}>Liter pro Minute</Wort>
      <Wort x={332} y={d.rMin < 0 ? gy(0) - 25 : gy(0) + 31} anker="end" gross={12} farbe={C.leise}>{d.rMin < 0 ? 't in min' : 'Zeit in min'}</Wort>
      {d.marken.map((v) => <text key={v} x={L - 9} y={gy(v) + 4} fontSize={13} textAnchor="end" fill={C.text}>{komma(v)}</text>)}
      {Array.from({ length: d.tEnde }, (_, i) => i + 1).map((v) => <text key={v} x={gx(v)} y={gy(0) + (d.rate(v) < 0 ? -8 : 16)} fontSize={13} textAnchor="middle" fill={C.text}>{v}</text>)}
      <path d={kurve(d.rate, gx, gy, 0, d.tEnde, 80)} fill="none" stroke={C.blau} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {z > 0 && <path d={`M${gx(z)},${gy(0)}V${gy(r)}`} stroke={C.gelb} strokeWidth={2.6} />}
      <circle cx={gx(z)} cy={gy(r)} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} />
      {children?.(gx, gy)}
    </svg>
  );
}

const ZU: TankDaten = {
  rate: (x) => (x <= 2 ? 3 : 6 - 1.5 * x), // 3 l/min, ab t = 2 gleichmäßig zugedreht bis t = 4
  menge: (x) => (x <= 2 ? 3 * x : 6 + 6 * (x - 2) - 0.75 * (x * x - 4)),
  start: 0, max: 10, tEnde: 4, rMin: 0, rMax: 3.4, marken: [3],
};
export function TankFuellen() {
  return (
    <Buehne
      titel="Wie viel Wasser ist im Tank?"
      dauer={23}
      schritte={[
        { ab: 0, text: 'Rechts siehst du, wie schnell das Wasser läuft. Wie viel ist nach $4$ Minuten im Tank?' },
        { ab: 3, text: 'Zwei Minuten lang laufen $3$ Liter pro Minute. Tank und Fläche wachsen zusammen.' },
        { ab: 8, text: 'Die Fläche ist $2 \\cdot 3 = 6$. Genau so viele Liter sind im Tank.' },
        { ab: 11, text: 'Jetzt wird der Hahn zugedreht. Es kommt immer langsamer Wasser dazu.' },
        { ab: 16, text: 'Das Dreieck hat die Fläche $\\frac12 \\cdot 2 \\cdot 3 = 3$. Es sind $3$ Liter dazugekommen.' },
        { ab: 19.5, text: 'Zusammen sind es $6 + 3 = 9$ Liter. Die Fläche unter der Rate ist die Menge.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        // gleichmäßige Zeit, damit die Pegel-Geschwindigkeit zur Rate passt
        const z = t < 9 ? 2 * fenster(t, 3.3, 7.3) : 2 + 2 * fenster(t, 11.3, 15.3);
        const laeuft = (z > 0 && z < 2) || (z > 2 && z < 4);
        return (
          <TankBild d={ZU} z={z} laeuft={laeuft} flaechen={[{ von: 0, bis: 2, farbe: C.blauHell }, { von: 2, bis: 4, farbe: '#dff1f7' }]}>
            {(gx, gy) => (
              <>
                <Wort x={gx(1)} y={gy(1.4)} gross={20} farbe={C.lila} deck={u(8.3, 9.1)}>6</Wort>
                <Wort x={gx(2.55)} y={gy(0.75)} gross={20} farbe={C.lila} deck={u(16.3, 17.1)}>3</Wort>
              </>
            )}
          </TankBild>
        );
      }}
    </Buehne>
  );
}

const HINHER: TankDaten = { rate: (x) => 2 - x, menge: (x) => 2 * x - (x * x) / 2, start: 1, max: 4, tEnde: 4, rMin: -2.2, rMax: 2.6, marken: [2, -2] };
export function TankBilanz() {
  return (
    <Buehne
      titel="Was passiert unter der Achse?"
      dauer={20}
      schritte={[
        { ab: 0, text: 'Im Tank ist schon $1$ Liter. Die Rate fällt, ab $t = 2$ ist sie negativ. Was heißt das?' },
        { ab: 3.5, text: 'Erst ist die Rate positiv: Es kommen $\\frac12 \\cdot 2 \\cdot 2 = 2$ Liter dazu.' },
        { ab: 9, text: 'Jetzt ist die Rate negativ. Das Wasser fließt ab, und die Fläche liegt unter der Achse.' },
        { ab: 14.5, text: 'Unten sind es auch $2$ Liter, aber mit Minus. Die Bilanz ist $2 - 2 = 0$: Im Tank ist so viel wie am Anfang.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const z = t < 9 ? 2 * fenster(t, 3.8, 7.3) : 2 + 2 * fenster(t, 9.3, 12.8);
        const laeuft = (z > 0 && z < 2) || (z > 2 && z < 4);
        return (
          <TankBild d={HINHER} z={z} laeuft={laeuft} flaechen={[{ von: 0, bis: 2, farbe: C.blauHell }, { von: 2, bis: 4, farbe: '#f5c9c1' }]}>
            {(gx, gy) => (
              <>
                <Wort x={gx(0.62)} y={gy(0.45)} gross={18} farbe={C.lila} deck={u(7.4, 8.2)}>+2</Wort>
                <Wort x={gx(3.4)} y={gy(-0.95)} gross={18} farbe={C.rot} deck={u(12.9, 13.7)}>−2</Wort>
              </>
            )}
          </TankBild>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 4: Faktor und Summe am Solardach ---------- */
export function SolarSumme() {
  // Fläche unter k·(1 − x²/16) von −4 bis 4 ist k · 16/3: Dach 4, Garage 2
  const W = 340, H = 286, Y0 = 260, BODEN = 74;
  const dach: F = (x) => 0.75 * (1 - (x * x) / 16), garage: F = (x) => 0.375 * (1 - (x * x) / 16);
  const gx = (x: number) => 170 + x * 36, gy = (y: number) => Y0 - y * 78;
  return (
    <Buehne
      titel="Zwei Dächer und eine Garage"
      dauer={22}
      schritte={[
        { ab: 0, text: 'Ein Solardach liefert heute $4$ kWh. Das ist die Fläche unter $f$.' },
        { ab: 4, text: 'Ein zweites, gleiches Dach kommt dazu. Die Leistung ist jetzt immer doppelt so hoch.' },
        { ab: 8.5, text: 'Doppelt so hoch heißt doppelte Fläche: $2 \\cdot 4 = 8$.' },
        { ab: 12, text: 'Die Garage liefert $2$ kWh. Ihre Leistung $g$ kommt oben drauf.' },
        { ab: 16.5, text: 'Zusammen sind es $8 + 2 = 10$ kWh. Du rechnest jeden Teil einzeln und addierst.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const sonne = u(0.3, 2.6);
        const zwei = u(4.4, 6.8), g = u(12.4, 14.8);
        const f1: F = dach, f2: F = (x) => dach(x) * (1 + zwei), f3: F = (x) => f2(x) + garage(x) * g;
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Leistung über der Uhrzeit: ein Dach mit 4, ein zweites mit 4 und die Garage mit 2 Kilowattstunden übereinander">
              {/* Die Sonne wandert, während der Graph entsteht */}
              <Sonne x={lerp(26, 314, sonne)} y={50 - 32 * Math.sin(Math.PI * sonne)} />
              <path d={`M10,${BODEN}H330`} stroke="#c9c7c0" strokeWidth={3} strokeLinecap="round" />
              <Haus x={80} y={BODEN} />
              <Haus x={170} y={BODEN + 14 * (1 - u(4.2, 5))} deck={u(4.2, 5)} />
              <Haus x={258} y={BODEN + 14 * (1 - u(12.2, 13))} garage deck={u(12.2, 13)} />
              <path d={flaeche(f1, gx, gy, -4, 4)} fill={C.blauHell} opacity={u(2.4, 3.2)} />
              {zwei > 0 && <path d={flaeche(f2, gx, gy, -4, 4, f1)} fill="#dff1f7" />}
              {g > 0 && <path d={flaeche(f3, gx, gy, -4, 4, f2)} fill={C.gelbHell} />}
              <Achsen x0={16} x1={330} y={Y0} x={gx(-4)} oben={100} unten={Y0 + 6} />
              <Wort x={gx(-4) + 9} y={106} anker="start" gross={12} farbe={C.leise}>Leistung in kW</Wort>
              {([['8 Uhr', -4], ['12 Uhr', 0], ['16 Uhr', 4]] as const).map(([n, v]) => <text key={n} x={gx(v)} y={Y0 + 17} fontSize={12.5} textAnchor="middle" fill={C.text}>{n}</text>)}
              <path d={kurve(f1, gx, gy, -4, -4 + 0.01 + 7.99 * sonne)} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />
              {zwei > 0 && <path d={kurve(f2, gx, gy, -4, 4)} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />}
              {g > 0 && <path d={kurve(f3, gx, gy, -4, 4)} fill="none" stroke={C.gelb} strokeWidth={3} strokeLinecap="round" />}
              <Wort x={gx(0)} y={gy(0.3)} gross={19} farbe={C.blau} deck={u(2.6, 3.4)}>4</Wort>
              <Wort x={gx(0)} y={gy(1.03)} gross={19} farbe={C.blau} deck={u(6.4, 7.2)}>4</Wort>
              <Wort x={gx(0)} y={gy(1.6)} gross={17} farbe={GOLDTEXT} deck={u(14.4, 15.2)}>2</Wort>
            </svg>
            <div className="relative h-9">
              <Zeile tex={`\\textstyle\\int f = 4`} deck={u(2.8, 3.6) * (1 - u(8.5, 9))} />
              <Zeile tex={`\\textstyle\\int 2f = 2 \\cdot \\int f = 8`} deck={u(9, 9.8) * (1 - u(16.5, 17))} />
              <Zeile tex={`\\textstyle\\int (2f + g) = 2 \\cdot \\int f + \\int g = 10`} deck={u(17, 18)} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 4: Symmetrie, eine Hälfte umklappen oder drehen ---------- */
export function IntegralSymmetrie() {
  const W = 340, H = 222, X0 = 170, Y0 = 112;
  const gx = (x: number) => X0 + x * 46, gy = (y: number) => Y0 - y * 33;
  const gerade: F = (x) => 5.9 / 3 - 0.1 * x * x; // Fläche 0 bis 3: 5,9 − 0,9 = 5
  const ungerade: F = (x) => ((5 * Math.PI) / 6) * Math.sin((Math.PI * x) / 6); // Fläche 0 bis 3: 5
  return (
    <Buehne
      titel="Nur die halbe Arbeit"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Am Nachmittag liefert das Dach $5$ kWh. Wie viel ist es von $-3$ bis $3$, also am ganzen Tag?' },
        { ab: 3.5, text: 'Der Vormittag ist das Spiegelbild. Der Graph ist achsensymmetrisch: Klapp die Fläche um, sie passt genau.' },
        { ab: 8, text: 'Beide Teile liegen über der Achse. Das Integral ist $2 \\cdot 5 = 10$.' },
        { ab: 11.5, text: 'Jetzt ein Akku: erst entladen, dann laden. Der Graph ist punktsymmetrisch: Dreh die Fläche um den Ursprung.' },
        { ab: 18, text: 'Der linke Teil zählt negativ: $5 - 5 = 0$. Der Akku ist am Ende so voll wie am Anfang.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const zweite = t >= 12, f = zweite ? ungerade : gerade;
        const da = zweite ? u(12, 13) : 1 - u(11.5, 12);
        const klapp = u(4.2, 6.6), dreh = u(14.4, 17), rot = u(18.2, 19);
        const x = -3 + 6 * fenster(t, 19.4, 24.4), akku = 8 - 5 * Math.cos((Math.PI * x) / 6), lauf = u(18.6, 19.2);
        const teil = flaeche(f, gx, gy, 0, 3);
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Die Fläche rechts der y-Achse wird nach links geklappt oder um den Ursprung gedreht">
              <g opacity={da}>
                <path d={teil} fill={C.blauHell} />
                {!zweite && klapp > 0 && <path d={teil} fill={C.gelbHell} opacity={0.9} transform={`translate(${X0} 0) scale(${1 - 2 * klapp} 1) translate(${-X0} 0)`} />}
                {zweite && dreh > 0 && <path d={teil} fill={C.gelbHell} opacity={0.9} transform={`translate(${X0} ${Y0}) rotate(${-180 * dreh}) scale(${1 - 0.36 * Math.sin(Math.PI * dreh)}) translate(${-X0} ${-Y0})`} />}
                {zweite && rot > 0 && <path d={teil} fill="#f5c9c1" opacity={rot} transform={`rotate(180 ${X0} ${Y0})`} />}
              </g>
              <Achsen x0={14} x1={330} y={Y0} x={X0} oben={8} unten={zweite ? H - 8 : Y0 + 6} />
              <g fontSize={13} fill={C.text} textAnchor="middle">
                <text x={gx(3)} y={Y0 + 17}>3</text>
                <text x={gx(-3)} y={Y0 + (zweite ? -9 : 17)}>−3</text>
              </g>
              <path d={kurve(f, gx, gy, -3, 3)} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" opacity={zweite ? da : Math.min(da, u(0.2, 1))} />
              {!zweite && (
                <g opacity={da}>
                  <path d="M50,208H290" stroke="#c9c7c0" strokeWidth={3} strokeLinecap="round" />
                  <Haus x={X0} y={207} />
                  <Sonne x={X0 + 92 * Math.cos(Math.PI * klapp)} y={190 - 46 * Math.sin(Math.PI * klapp)} />
                  <Wort x={gx(-2)} y={150} gross={12.5} farbe={C.leise}>Vormittag</Wort>
                  <Wort x={gx(2)} y={150} gross={12.5} farbe={C.leise}>Nachmittag</Wort>
                </g>
              )}
              {zweite && (
                <g opacity={da}>
                  <rect x={34} y={28} width={74} height={34} rx={6} fill="#fff" stroke={C.text} strokeWidth={2} />
                  <rect x={109} y={38} width={5} height={14} rx={2} fill={C.text} />
                  <rect x={38} y={32} width={6.6 * akku} height={26} rx={3} fill={x > -3 && x < 0 ? C.rot : C.gruen} />
                  <Wort x={71} y={20} gross={13}>{`Akku: ${komma(akku, Math.abs(akku - Math.round(akku)) < 0.03 ? 0 : 1)} kWh`}</Wort>
                </g>
              )}
              {zweite && <path d={`M${gx(x)},${Y0}V${gy(f(x))}`} stroke={C.gelb} strokeWidth={3} opacity={lauf} />}
              {zweite && <circle cx={gx(x)} cy={gy(f(x))} r={5} fill={C.gelb} stroke={C.halo} strokeWidth={1.5} opacity={lauf} />}
              <Wort x={gx(1.6)} y={gy(0.62)} gross={20} farbe={C.blau} deck={zweite ? da : da * u(0.8, 1.6)}>5</Wort>
              <Wort x={gx(-1.6)} y={gy(0.62)} gross={20} farbe={GOLDTEXT} deck={zweite ? 0 : da * u(6.4, 7.2)}>5</Wort>
              <Wort x={gx(-1.7)} y={gy(-0.62) + 12} gross={20} farbe={C.rot} deck={rot}>−5</Wort>
            </svg>
            <div className="relative h-9">
              <Zeile tex={`\\textstyle\\int_{-3}^{3} f(x)\\,\\mathrm dx = 5 + 5 = \\textcolor{${C.lila}}{10}`} deck={u(8.3, 9.1) * (1 - u(11.5, 12))} />
              <Zeile tex={`\\textstyle\\int_{-3}^{3} f(x)\\,\\mathrm dx = 5 - 5 = \\textcolor{${C.lila}}{0}`} deck={u(24.6, 25.4)} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 6: Fläche zwischen zwei Graphen mit wanderndem Streifen ---------- */
export function FlaecheZwischen() {
  const W = 340, H = 226, X0 = 36, Y0 = 156;
  const gx = (x: number) => X0 + x * 66, gy = (y: number) => Y0 - y * 38;
  // Blumen: x und Lage zwischen g (0) und f (1). Sie blühen auf, wenn der Streifen vorbeikommt.
  const BLUMEN: [number, number, string][] = [[0.55, 0.5, C.rot], [1, 0.75, C.gelb], [1.15, 0.28, C.lila], [1.55, 0.55, C.rot], [2.55, 0.8, C.lila], [2.45, 0.22, C.gelb], [2.9, 0.5, C.rot], [3.4, 0.55, C.lila]];
  return (
    <Buehne
      titel="Ein Beet zwischen zwei Wegen"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Das Beet liegt zwischen den Wegen $f$ und $g$ (Angaben in Metern). Wie groß ist es?' },
        { ab: 3.5, text: 'Nimm einen schmalen Streifen. Er ist so hoch wie der Abstand: oben minus unten.' },
        { ab: 9, text: 'Der Streifen wandert von einer Schnittstelle zur anderen. Zusammen füllen alle Streifen das Beet.' },
        { ab: 15.5, text: 'Das Integral zählt alle Streifen zusammen. Das bepflanzte Beet ist $8$ m² groß.' },
        { ab: 20, text: 'Schieb beide Graphen nach unten: Jeder Streifen bleibt gleich hoch. Wo die $x$-Achse liegt, ist egal.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const ab = 2 * u(20.4, 23);
        // Differenz 0,75·x·(4 − x), Fläche 8
        const f: F = (x) => -0.5 * x * x + 2 * x + 1.5 - ab, g: F = (x) => 0.25 * x * x - x + 1.5 - ab;
        const x = bahn(t, [[4.6, 1], [6.6, 2], [9.2, 2], [10, 0], [14.6, 4], [15.5, 4], [16.8, 2]]);
        const gefuellt = t < 10 ? 0 : t < 14.6 ? x : 4, b = 0.09;
        const h = f(x) - g(x), streifen = u(3.8, 4.6);
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Fläche zwischen zwei Graphen, ein Streifen bei x = ${komma(x, 1)} mit der Höhe ${komma(h, 1)}`}>
              <path d={flaeche(f, gx, gy, 0, 4, g)} fill={C.gitter} opacity={0.55 * u(2, 3)} />
              <path d={flaeche(f, gx, gy, 0, gefuellt, g)} fill={C.blauHell} />
              {[f, g].map((h, k) => <path key={k} d={kurve(h, gx, gy, 0, 0.01 + 3.99 * u(0.3 + 0.5 * k, 1.8 + 0.5 * k))} fill="none" stroke="#e3d3b4" strokeWidth={13} strokeLinecap="round" />)}
              {BLUMEN.map(([bx, l, farbe]) => {
                const gr = sanft(fenster(gefuellt, bx, bx + 0.35));
                return gr > 0 && (
                  <g key={bx} transform={`translate(${gx(bx)} ${gy(lerp(g(bx), f(bx), l)).toFixed(1)}) scale(${gr})`}>
                    <path d="M0,2V12M0,9Q5,8 6,4" fill="none" stroke={C.gruen} strokeWidth={2} strokeLinecap="round" />
                    {[0, 1, 2, 3, 4].map((n) => <circle key={n} cx={4 * Math.cos(n * 1.2566)} cy={4 * Math.sin(n * 1.2566)} r={2.9} fill={farbe} />)}
                    <circle r={2.4} fill="#fff" />
                  </g>
                );
              })}
              <Achsen x0={14} x1={330} y={Y0} x={X0} oben={8} unten={H - 6} />
              {[2, 4].map((v) => <text key={v} x={gx(v) + (v === 4 ? 6 * ab : 0)} y={Y0 + 16} fontSize={13} textAnchor="middle" fill={C.text} opacity={v === 4 ? 1 : 1 - u(20.4, 21)}>{v}</text>)}
              <path d={flaeche(f, gx, gy, Math.max(0, x - b), Math.min(4, x + b), g)} fill={C.gelb} opacity={streifen * 0.85} />
              <path d={kurve(f, gx, gy, 0, 0.01 + 3.99 * u(0.3, 1.8))} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />
              <path d={kurve(g, gx, gy, 0, 0.01 + 3.99 * u(0.8, 2.3))} fill="none" stroke={C.gruen} strokeWidth={3} strokeLinecap="round" />
              <Wort x={gx(3)} y={gy(f(3)) - 14} farbe={C.blau} kursiv gross={16} deck={u(1.6, 2.4)}>f</Wort>
              <Wort x={gx(3.25)} y={gy(g(3.25)) + 23} farbe={C.gruen} kursiv gross={16} deck={u(1.8, 2.6)}>g</Wort>
              <Wort x={gx(x) + 11} y={gy((f(x) + g(x)) / 2 + 0.35 * ab) + 5} anker="start" gross={16} farbe={GOLDTEXT} deck={streifen * (1 - u(9, 9.4)) + u(16.9, 17.6)}>{komma(h, Math.abs(h - 3) < 0.01 ? 0 : 1)}</Wort>
            </svg>
            <div className="relative h-9">
              <Zeile tex={`\\textcolor{${GOLDTEXT}}{\\text{Höhe} = f(x) - g(x)}`} deck={u(5, 5.8) * (1 - u(15.5, 16))} />
              <Zeile tex={`\\textstyle A = \\int_0^4 \\big(f(x) - g(x)\\big)\\,\\mathrm dx = \\textcolor{${C.lila}}{8}`} deck={u(16.2, 17.2)} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

/* ---------- Station 7: Fläche dreht sich, eine Scheibe ist hervorgehoben ---------- */
export function Rotationskoerper() {
  const W = 340, H = 232, Y0 = 116, M = 44, TIEF = 0.34, ENDE = 5;
  const f: F = (x) => 1.35 + 0.5 * Math.sin(1.25 * x + 0.3);
  const gx = (x: number) => 52 + x * 46;
  /** Punkt auf dem Mantel: Winkel 0 zeigt nach oben, dann dreht es sich zum Betrachter hin */
  const P = (x: number, r: number, w: number) => `${(gx(x) - Math.sin(w) * r * M * TIEF).toFixed(1)},${(Y0 - Math.cos(w) * r * M).toFixed(1)}`;
  const XE = Array.from({ length: 25 }, (_, i) => (ENDE * i) / 24);
  const profil = (w: number) => XE.map((x) => P(x, f(x), w));
  const N = 48;
  const Scheibe = ({ x, deck }: { x: number; deck: number }) => {
    const r = f(x) * M, d = 5;
    return (
      <g opacity={deck}>
        <path d={`M${gx(x) - d},${Y0 - r}A${r * TIEF},${r} 0 0 0 ${gx(x) - d},${Y0 + r}L${gx(x) + d},${Y0 + r}V${Y0 - r}Z`} fill="#c98414" />
        <ellipse cx={gx(x) + d} cy={Y0} rx={r * TIEF} ry={r} fill={C.gelb} stroke={C.halo} strokeWidth={1.2} />
      </g>
    );
  };
  return (
    <Buehne
      titel="Wie viel passt in die Vase?"
      dauer={27}
      schritte={[
        { ab: 0, text: 'Der Rand einer liegenden Vase ist der Graph von $f$.' },
        { ab: 3, text: 'Die Fläche darunter dreht sich einmal um die $x$-Achse. So entsteht der Körper.' },
        { ab: 9, text: 'Schneide eine dünne Scheibe heraus. Sie ist ein Kreis mit dem Radius $f(x)$.' },
        { ab: 14, text: 'So eine Scheibe gibt es an jeder Stelle, mal größer, mal kleiner.' },
        { ab: 21, text: 'Das Integral zählt alle Scheiben zusammen. Das ergibt das Volumen.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const w = 2 * Math.PI * u(3.4, 7.8), voll = w > 2 * Math.PI - 0.01;
        const x = bahn(t, [[14.3, 1], [15.2, 0.15], [19.8, 4.85], [21.2, 4.85], [22.6, 1]]);
        const blass = u(9.2, 10.2), scheibe = u(9.6, 10.6);
        // Streifen des Mantels, hinten zuerst
        const streifen = Array.from({ length: N }, (_, i) => ({ a: (2 * Math.PI * i) / N, e: Math.min(w, (2 * Math.PI * (i + 1)) / N) }))
          .filter((s) => s.e > s.a)
          .map((s) => ({ ...s, tiefe: Math.sin((s.a + s.e) / 2), hell: Math.cos((s.a + s.e) / 2 - 0.7) }))
          .sort((p, q) => p.tiefe - q.tiefe);
        const rE = f(ENDE) * M, r = f(x) * M;
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Eine Fläche dreht sich um die x-Achse, es entsteht eine liegende Vase. Eine Scheibe ist hervorgehoben.">
              <g opacity={1 - 0.72 * blass}>
                {streifen.map((s) => {
                  const g = Math.round(lerp(150, 214, (s.hell + 1) / 2)), farbe = `rgb(${g - 38},${g + 14},${g + 26})`;
                  return <path key={s.a} d={`M${profil(s.a).join('L')}L${profil(s.e).reverse().join('L')}Z`} fill={farbe} stroke={farbe} strokeWidth={0.8} />;
                })}
                {voll && <ellipse cx={gx(ENDE)} cy={Y0} rx={rE * TIEF} ry={rE} fill="#e6f4f9" stroke={C.blau} strokeWidth={1.6} />}
              </g>
              <path d={`M14,${Y0}H330m-6,-4l6,4l-6,4`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={undefined} opacity={voll ? 0.55 : 1} />
              <Wort x={330} y={Y0 - 9} anker="end" kursiv farbe={C.leise} gross={13}>x</Wort>
              {/* die drehende Fläche */}
              {!voll && <path d={`M${profil(w).join('L')}L${gx(ENDE)},${Y0}H${gx(0)}Z`} fill={C.gelbHell} stroke={C.gelb} strokeWidth={1.4} opacity={0.88 * u(1.6, 2.6)} />}
              <path d={kurve(f, gx, (y) => Y0 - y * M, 0, 0.01 + (ENDE - 0.01) * u(0.3, 1.8))} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />
              <Wort x={gx(1)} y={Y0 - f(1) * M - 12} farbe={C.blau} kursiv gross={16} deck={u(1.4, 2.2)}>f</Wort>
              {scheibe > 0 && (
                <>
                  <Scheibe x={x} deck={scheibe} />
                  <g opacity={u(10.8, 11.6)}>
                    <path d={`M${gx(x) + 5},${Y0}V${Y0 - r}`} stroke={C.text} strokeWidth={2.4} />
                    <circle cx={gx(x) + 5} cy={Y0} r={2.8} fill={C.text} />
                    <Wort x={gx(x) + 11} y={Y0 - r / 2 + 5} anker="start" gross={14} deck={1 - u(14, 14.4) + u(22.4, 23)}>f(x)</Wort>
                  </g>
                </>
              )}
            </svg>
            <div className="relative h-9">
              <Zeile tex={`\\textcolor{${GOLDTEXT}}{\\text{Kreisfläche} = \\pi \\cdot f(x)^2}`} deck={u(11.8, 12.6) * (1 - u(21, 21.5))} />
              <Zeile tex={`\\textstyle V = \\pi \\int_a^b f(x)^2\\,\\mathrm dx`} deck={u(22, 23)} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}
