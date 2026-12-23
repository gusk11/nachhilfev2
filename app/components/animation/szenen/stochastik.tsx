'use client';

import { Buehne, K, fenster, sanft, tz } from '../Zeit';
import { farben } from '../stil';
const C = farben();

// Stochastik: Galton-Brett, Binomialverteilung. Zufall mit festem Startwert, damit jede Schleife gleich aussieht.

export function zufall(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const binom = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
};
// Regenbogen aus manim-Farben (RED, ORANGE, GOLD, GREEN, TEAL, BLUE, BLUE_E-Violett, PURPLE, PINK), für hellen Grund leicht abgedunkelt
export const BUNT = ['#E0533F', '#EB8A3A', '#E3B21B', '#78B04F', '#3FB89A', '#1F9CC0', '#5A6FD6', '#8E5FC0', '#D147A8'];

const REIHEN = 8;
const KUGELN = 80;
const ABSTAND = 0.1; // s zwischen zwei Kugeln
const PRO_REIHE = 0.16;
// Startwert per Chi²-Test gewählt: typische Stichprobe, nah an B(8; 0,5), mit einer seltenen Kugel in Fach 0
const r0 = zufall(371);
const WEGE = Array.from({ length: KUGELN }, () => Array.from({ length: REIHEN }, (): number => (r0() < 0.5 ? 0 : 1)));

export function GaltonBrett({ variante = 'bunt' }: { variante?: 'bunt' | 'konfetti' | 'ruhig' }) {
  const dauer = 16;
  const W = 340, H = 450;
  const dx = 30, dy = 21, top = 26;
  const unten = top + REIHEN * dy + 10;
  const fach = (k: number) => W / 2 + (k - REIHEN / 2) * dx;
  const r = 3.5;
  const schrittH = 6.9;
  const bunt = variante !== 'ruhig';
  return (
    <Buehne
      titel="Galton-Brett und Binomialverteilung"
      dauer={dauer}
      standbild={0.85}
      schritte={[
        { ab: 0, text: 'Jede Kugel trifft auf 8 Nägel und fällt jeweils mit $p=0{,}5$ nach links oder rechts.' },
        { ab: 4, text: 'Die Anzahl $k$ der Rechts-Sprünge bestimmt das Fach: $0$ bis $8$.' },
        { ab: 10.5, text: 'Gestrichelt: was $B(8;\\,0{,}5)$ erwartet, $P(X=k)=\\binom{8}{k}\\cdot 0{,}5^8$. Die Stichprobe weicht nur wenig ab.' },
      ]}
    >
      {(t) => {
        const hoehen = Array(REIHEN + 1).fill(0);
        const kugeln: React.ReactNode[] = [];
        for (let i = 0; i < KUGELN; i++) {
          const s = t - i * ABSTAND;
          if (s < 0) break;
          const weg = WEGE[i];
          const k = weg.reduce((a, b) => a + b, 0);
          const farbe = variante === 'bunt' ? BUNT[k] : variante === 'konfetti' ? BUNT[(i * 5) % BUNT.length] : C.blau;
          const fallZeit = REIHEN * PRO_REIHE;
          let x: number, y: number;
          if (s < fallZeit) {
            const reihe = Math.floor(s / PRO_REIHE);
            const f = (s - reihe * PRO_REIHE) / PRO_REIHE;
            const vorher = weg.slice(0, reihe).reduce((a, b) => a + b, 0);
            const x0 = W / 2 + (vorher - reihe / 2) * dx;
            const x1 = x0 + (weg[reihe] ? dx / 2 : -dx / 2);
            x = x0 + (x1 - x0) * f;
            y = top + reihe * dy + f * dy - Math.sin(f * Math.PI) * 7;
          } else {
            const stapel = hoehen[k];
            const ziel = H - 30 - stapel * schrittH - r;
            const f = Math.min(1, (s - fallZeit) / 0.25);
            x = fach(k) + ((stapel % 2) - 0.5) * (f >= 1 ? 1.6 : 0);
            y = unten + (ziel - unten) * f * f;
            if (f >= 1) hoehen[k]++;
            else hoehen[k] += 0;
          }
          kugeln.push(<circle key={i} cx={x} cy={y} r={r} fill={farbe} stroke={bunt ? 'rgba(0,0,0,.18)' : '#fff'} strokeWidth={bunt ? 0.6 : 1} />);
        }
        const kurve = sanft(fenster(t, 10.5, 12));
        const balkenH = (k: number) => KUGELN * (binom(REIHEN, k) / 2 ** REIHEN) * schrittH;
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Galton-Brett">
            {Array.from({ length: REIHEN }, (_, reihe) =>
              Array.from({ length: reihe + 1 }, (_, j) => <circle key={`${reihe}-${j}`} cx={W / 2 + (j - reihe / 2) * dx} cy={top + reihe * dy + dy / 2 + 2} r={2.6} fill={bunt ? '#5b6266' : '#8f9a9e'} />),
            )}
            {Array.from({ length: REIHEN + 2 }, (_, k) => (
              <line key={k} x1={fach(k) - dx / 2} x2={fach(k) - dx / 2} y1={unten + 8} y2={H - 30} stroke="#c9ccc6" strokeWidth={1.2} />
            ))}
            <line x1={fach(0) - dx / 2} x2={fach(REIHEN) + dx / 2} y1={H - 30} y2={H - 30} stroke="#161719" strokeWidth={1.4} />
            {kugeln}
            {kurve > 0 &&
              Array.from({ length: REIHEN + 1 }, (_, k) => (
                <rect key={k} x={fach(k) - dx / 2 + 2} y={H - 30 - balkenH(k)} width={dx - 4} height={balkenH(k)} fill="none" stroke={bunt ? '#161719' : C.gelb} strokeWidth={2} strokeDasharray={bunt ? '4 3' : undefined} opacity={kurve} />
              ))}
            {Array.from({ length: REIHEN + 1 }, (_, k) => (
              <text key={k} x={fach(k)} y={H - 12} textAnchor="middle" fontSize={12} fontWeight={600} fill={variante === 'bunt' ? BUNT[k] : '#5f5f5c'}>
                {k}
              </text>
            ))}
          </svg>
        );
      }}
    </Buehne>
  );
}

const zk = (v: number, n = 3) => (Math.round(v * 10 ** n) / 10 ** n).toString().replace('.', ',');

// Gesetz der großen Zahlen: 600 Würfe, gezählt wird die Sechs.
// Startwert 323 per Suche: am Anfang deutlich daneben (h₁₀ = 0,4), später ein paar Ausreißer aus dem 95-%-Trichter, am Ende nah an 1/6.
const WUERFE = 600;
const r1 = zufall(323);
const AUGEN = Array.from({ length: WUERFE }, () => 1 + Math.floor(r1() * 6));
const HAEUF: number[] = [];
AUGEN.reduce((k, a, i) => {
  const neu = k + (a === 6 ? 1 : 0);
  HAEUF[i] = neu / (i + 1);
  return neu;
}, 0);

export function GrosseZahlen() {
  const dauer = 15;
  const W = 340, H = 250, l = 34, r = 10, o = 12, u = 28;
  const p = 1 / 6;
  // Wurzel-Skala auf der n-Achse: die ersten Würfe bekommen Platz
  const sx = (n: number) => l + (Math.sqrt(n) / Math.sqrt(WUERFE)) * (W - l - r);
  const sy = (h: number) => o + (1 - h / 0.5) * (H - o - u);
  return (
    <Buehne
      titel="Gesetz der großen Zahlen"
      dauer={dauer}
      standbild={0.85}
      schritte={[
        { ab: 0, text: 'Ein Würfel wird immer wieder geworfen. Gezählt wird, wie oft eine Sechs fällt.' },
        { ab: 2, text: 'Am Anfang schwankt die relative Häufigkeit $h$ stark: Nach 10 Würfen ist $h=0{,}4$.' },
        { ab: 5.5, text: 'Der Trichter zeigt, wo $h$ in 95 % der Fälle liegt: $p \\pm 1{,}96\\sqrt{\\frac{p(1-p)}{n}}$. Er wird enger.' },
        { ab: 10, text: 'Für große $n$ stabilisiert sich $h$ bei der Wahrscheinlichkeit $p=\\frac16\\approx 0{,}167$.' },
      ]}
    >
      {(t) => {
        const n = Math.max(1, Math.round(WUERFE * sanft(fenster(t, 0.5, 10)) ** 2));
        const trichter = sanft(fenster(t, 5.5, 6.5));
        const pfad = HAEUF.slice(0, n).map((h, i) => `${i ? 'L' : 'M'}${sx(i + 1).toFixed(1)},${sy(h).toFixed(1)}`).join('');
        const tr = (s: number) => Array.from({ length: 60 }, (_, i) => { const m = 1 + ((WUERFE - 1) * i * i) / 59 / 59; return `${i ? 'L' : 'M'}${sx(m).toFixed(1)},${sy(Math.max(0, Math.min(0.5, p + s * 1.96 * Math.sqrt((p * (1 - p)) / m)))).toFixed(1)}`; }).join('');
        const letzte = AUGEN.slice(Math.max(0, n - 12), n);
        const sechsen = Math.round(HAEUF[n - 1] * n);
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`relative Häufigkeit nach ${n} Würfen`}>
              {[0.1, 0.2, 0.3, 0.4, 0.5].map((h) => (
                <g key={h}>
                  <line x1={l} x2={W - r} y1={sy(h)} y2={sy(h)} stroke={C.gitter} />
                  <text x={l - 5} y={sy(h) + 4} fontSize={10} textAnchor="end" fill={C.leise}>{zk(h, 1)}</text>
                </g>
              ))}
              {[1, 10, 50, 100, 200, 400, 600].map((m) => (
                <text key={m} x={sx(m)} y={H - 10} fontSize={10} textAnchor="middle" fill={C.leise}>{m}</text>
              ))}
              <text x={W - r} y={H - 0} fontSize={10} textAnchor="end" fill={C.leise}>n</text>
              {trichter > 0 && (
                <path d={`${tr(1)}${tr(-1).replace('M', 'M')}`} fill="none" stroke={C.lila} strokeOpacity={0.5 * trichter} strokeWidth={1.4} strokeDasharray="4 3" />
              )}
              <line x1={l} x2={W - r} y1={sy(p)} y2={sy(p)} stroke={C.gruen} strokeWidth={1.6} />
              <text x={sx(3)} y={sy(p) + 14} fontSize={11} fill={C.gruen} fontWeight={600}>p = 1/6</text>
              <line x1={l} x2={l} y1={o} y2={H - u} stroke={C.achse} />
              <line x1={l} x2={W - r} y1={H - u} y2={H - u} stroke={C.achse} />
              <path d={pfad} fill="none" stroke={C.rot} strokeWidth={2} strokeLinejoin="round" />
              <circle cx={sx(n)} cy={sy(HAEUF[n - 1])} r={4.5} fill={C.rot} stroke="#fff" strokeWidth={1.5} />
            </svg>
            <div className="flex justify-center gap-1 mt-1" aria-hidden>
              {letzte.map((a, i) => (
                <span key={n - letzte.length + i} className="w-6 h-6 rounded-md grid place-items-center text-xs font-bold" style={{ background: a === 6 ? C.rot : BUNT[a + 1], color: '#fff', opacity: 0.45 + (0.55 * (i + 1)) / letzte.length }}>
                  {a}
                </span>
              ))}
            </div>
            <div className="text-center text-[15px] mt-1">
              <K tex={`n = ${n} \\qquad \\text{Sechsen: } ${sechsen} \\qquad h = \\textcolor{${C.rot}}{${tz(zk(HAEUF[n - 1]))}}`} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

// Binomialverteilung B(n; 0,3) für wachsendes n mit 2σ-Umgebung
export function BinomialSigma() {
  const dauer = 15;
  const p = 0.3;
  const W = 340, H = 230, l = 12, r = 12, o = 14, u = 30;
  const NMAX = 100;
  const sx = (k: number) => l + ((k + 0.5) / (NMAX * 0.5 + 1)) * (W - l - r);
  const yMax = 0.28;
  const sy = (q: number) => o + (1 - q / yMax) * (H - o - u);
  const stufen = [10, 20, 30, 50, 75, 100];
  return (
    <Buehne
      titel="Binomialverteilung und σ-Regeln"
      dauer={dauer}
      standbild={0.9}
      schritte={[
        { ab: 0, text: '$X \\sim B(n;\\,0{,}3)$. Erwartungswert $\\mu = n\\cdot p$, Standardabweichung $\\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}$.' },
        { ab: 2.5, text: 'Wächst $n$, wandert $\\mu$ nach rechts. Die Verteilung wird breiter und flacher.' },
        { ab: 8, text: 'Die farbigen Säulen liegen in $[\\mu-2\\sigma;\\,\\mu+2\\sigma]$. Zusammen ergeben sie immer etwa 95 %.' },
        { ab: 11.5, text: 'Faustregel (für $\\sigma>3$): $P(|X-\\mu|\\le 2\\sigma)\\approx 95{,}4\\,\\%$.' },
      ]}
    >
      {(t) => {
        const i = Math.min(stufen.length - 1, Math.floor(fenster(t, 0.8, 10.5) * stufen.length));
        const n = stufen[i];
        const mu = n * p, sigma = Math.sqrt(n * p * (1 - p));
        const band = sanft(fenster(t, 8, 9));
        const P = Array.from({ length: n + 1 }, (_, k) => binom(n, k) * p ** k * (1 - p) ** (n - k));
        const lo = Math.ceil(mu - 2 * sigma), hi = Math.floor(mu + 2 * sigma);
        const drin = P.slice(Math.max(0, lo), hi + 1).reduce((a, b) => a + b, 0);
        const bw = Math.max(1.5, (W - l - r) / (NMAX * 0.5 + 1) - 1);
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`B(${n}; 0,3)`}>
              {band > 0 && <rect x={sx(mu - 2 * sigma) - bw / 2} y={o} width={sx(mu + 2 * sigma) - sx(mu - 2 * sigma) + bw} height={H - o - u} fill={C.lila} opacity={0.08 * band} rx={4} />}
              {P.map((q, k) => {
                if (k > NMAX * 0.5) return null;
                const innen = k >= lo && k <= hi;
                const farbe = band > 0 && innen ? BUNT[Math.round(((k - lo) / Math.max(1, hi - lo)) * 8)] : band > 0 ? '#cfcdc6' : C.blau;
                return <rect key={k} x={sx(k) - bw / 2} y={sy(q)} width={bw} height={sy(0) - sy(q)} fill={farbe} rx={1} />;
              })}
              <line x1={sx(mu)} x2={sx(mu)} y1={o} y2={H - u} stroke={C.achse} strokeDasharray="3 3" />
              <text x={sx(mu)} y={o + 2} dy={8} dx={4} fontSize={11} fill={C.achse} fontWeight={600}>μ = {zk(mu, 1)}</text>
              {band > 0 && (
                <g opacity={band}>
                  <line x1={sx(mu - 2 * sigma)} x2={sx(mu + 2 * sigma)} y1={H - u + 8} y2={H - u + 8} stroke={C.lila} strokeWidth={1.4} />
                  <text x={sx(mu - 2 * sigma) + 4} y={o + 30} fontSize={10.5} fill={C.lila} fontWeight={600}>μ ± 2σ</text>
                </g>
              )}
              <line x1={l} x2={W - r} y1={sy(0)} y2={sy(0)} stroke={C.achse} />
              {[0, 10, 20, 30, 40, 50].map((k) => (
                <text key={k} x={sx(k)} y={H - 4} fontSize={10} textAnchor="middle" fill={C.leise}>{k}</text>
              ))}
            </svg>
            <div className="grid grid-cols-3 text-center text-sm mt-1">
              <K tex={`n = ${n}`} />
              <K tex={`\\sigma = ${tz(zk(sigma, 2))}`} />
              <K tex={band > 0 ? `\\textcolor{${C.lila}}{P = ${tz(zk(drin * 100, 1))}\\,\\%}` : `\\mu = ${tz(zk(mu, 1))}`} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}
