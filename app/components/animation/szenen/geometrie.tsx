'use client';

import { Buehne, fenster, lerp, sanft } from '../Zeit';
import { farben } from '../stil';

const C = farben();

// ───────────────────────────── Satz des Pythagoras
// Zerlegungsbeweis nach Perigal: b² wird durch die Mitte parallel und senkrecht zu c zerschnitten.
// Die vier Teile werden nur verschoben (nicht gedreht) und lassen in c² genau Platz für a². Gilt für alle a ≤ b.
type P = [number, number];
const A = 3, B = 4, S = 25; // Katheten und Pixel je Einheit
const HYP = Math.hypot(A, B);
const U: P = [B / HYP, A / HYP], V: P = [-A / HYP, B / HYP]; // parallel und senkrecht zu c, y nach oben
const plus = (p: P, q: P, k = 1): P => [p[0] + k * q[0], p[1] + k * q[1]];
// Dreieck: rechter Winkel in (0|0), b nach links, a nach oben
const E_LINKS: P = [-B, 0], E_OBEN: P = [0, A];
const C_MITTE: P = plus(plus(E_LINKS, U, HYP / 2), V, HYP / 2);
const B_MITTE: P = [-B / 2, -B / 2];
const TEILE = ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as P[]).map(([su, sv]) => {
  const pu: P = [su * U[0], su * U[1]], pv: P = [sv * V[0], sv * V[1]];
  const ecke: P = [(Math.sign(pu[0]) * B) / 2, (Math.sign(pv[1]) * B) / 2];
  const zu: P = [(-HYP / 2) * (pu[0] + pv[0]), (-HYP / 2) * (pu[1] + pv[1])];
  return {
    form: [[0, 0], plus([0, 0], pu, HYP / 2), ecke, plus([0, 0], pv, HYP / 2)] as P[],
    weg: plus(plus(C_MITTE, zu), B_MITTE, -1),
    ausein: [Math.sign(ecke[0]) * 0.13, Math.sign(ecke[1]) * 0.13] as P,
  };
});
const X0 = 220, Y0 = 184; // rechter Winkel im Bild
const bild = ([x, y]: P) => `${(X0 + x * S).toFixed(2)},${(Y0 - y * S).toFixed(2)}`;
const NAH = 1.9; // Zoom auf das Dreieck am Anfang
const MITTE = [X0 - (B / 2) * S, Y0 - (A / 2) * S]; // Mitte des Dreiecks im Bild
const pfad = (ps: P[]) => `M${ps.map(bild).join('L')}Z`;

export function Pythagoras() {
  const W = 340, H = 294;
  return (
    <Buehne
      titel="Satz des Pythagoras"
      dauer={24}
      schritte={[
        { ab: 0, text: 'Ein rechtwinkliges Dreieck: Die Katheten $a$ und $b$ bilden den rechten Winkel, die Hypotenuse $c$ liegt gegenüber.' },
        { ab: 2, text: 'Über $a$ und $b$ zeichnen wir je ein Quadrat. Die Flächen sind $a^2$ und $b^2$.' },
        { ab: 6, text: 'Das Quadrat über $c$ ist noch leer. Passen $a^2$ und $b^2$ zusammen genau hinein?' },
        { ab: 8.4, text: 'Wir zerschneiden $b^2$ durch die Mitte: einmal parallel zu $c$, einmal senkrecht dazu.' },
        { ab: 11.2, text: 'Die vier Teile werden nur verschoben, jedes in eine Ecke.' },
        { ab: 17.2, text: 'In der Mitte bleibt eine Lücke. $a^2$ passt genau hinein.' },
        { ab: 20.4, text: 'Also gilt $a^2+b^2=c^2$, in jedem rechtwinkligen Dreieck. Hier: $3^2+4^2=9+16=25=5^2$.' },
      ]}
    >
      {(t) => {
        const weg = sanft(fenster(t, 2, 3.4)); // Kamera: erst nur das Dreieck, dann Platz für die Quadrate
        const zoom = lerp(NAH, 1, weg);
        const quadA = sanft(fenster(t, 3.4, 4.5)), quadB = sanft(fenster(t, 4.6, 5.8));
        const quadC = sanft(fenster(t, 6.2, 7.8));
        const schnitt = sanft(fenster(t, 8.6, 9.9)), spalt = sanft(fenster(t, 10, 10.9));
        const wegA = sanft(fenster(t, 17.6, 19.8));
        const fertig = sanft(fenster(t, 20.6, 22));
        // a² wandert von rechts neben a in die Mitte von c²
        const aEcke: P = [(C_MITTE[0] - A / 2) * wegA, (C_MITTE[1] - A / 2) * wegA];
        const quadrat = (x: number, y: number, b: number, h: number) => pfad([[x, y], [x + b, y], [x + b, y + h], [x, y + h]]);
        const cEcken: P[] = [E_LINKS, E_OBEN, plus(E_OBEN, V, HYP * quadC), plus(E_LINKS, V, HYP * quadC)];
        const wort = (p: P, s: string, o = 1, farbe = C.text, gross = 15) => {
          const [x, y] = bild(p).split(',').map(Number);
          return <text x={x} y={y + gross * 0.33} fontSize={gross} fontWeight={600} textAnchor="middle" fill={farbe} opacity={o}>{s}</text>;
        };
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Die Quadrate über den Katheten füllen zusammen das Quadrat über der Hypotenuse">
            <g transform={`translate(${lerp(W / 2, MITTE[0], weg)},${lerp(H / 2, MITTE[1], weg)}) scale(${zoom}) translate(${-MITTE[0]},${-MITTE[1]})`}>
            {quadC > 0 && <path d={pfad(cEcken)} fill={C.grund} stroke={C.lila} strokeWidth={2} strokeLinejoin="round" />}
            {wort(C_MITTE, 'c²', quadC * (1 - sanft(fenster(t, 11.2, 11.8))), C.lila, 18)}
            {/* leere Umrisse bleiben stehen, damit man sieht, woher die Teile kommen */}
            <g fill="none" stroke={C.leise} strokeWidth={1.2} strokeDasharray="4 4">
              {t > 11.2 && <path d={quadrat(-B, -B, B, B)} />}
              {t > 17.2 && <path d={quadrat(0, 0, A, A)} />}
            </g>
            <path d={pfad([[0, 0], E_LINKS, E_OBEN])} fill={C.gitter} strokeLinejoin="round" />
            <path d={`M${bild([-0.42, 0])}L${bild([-0.42, 0.42])}L${bild([0, 0.42])}`} fill="none" stroke={C.achse} strokeWidth={1.2} />
            {/* b²: erst ganz, dann vier Teile */}
            {t < 8.4 ? quadB > 0 && <path d={quadrat(-B, -B * quadB, B, B * quadB)} fill={C.blau} /> : TEILE.map((q, i) => {
              const u = sanft(fenster(t, 11.4 + i * 1.4, 13 + i * 1.4));
              const k = spalt * (1 - u);
              const wo: P = [B_MITTE[0] + q.weg[0] * u + q.ausein[0] * k, B_MITTE[1] + q.weg[1] * u + q.ausein[1] * k];
              return <path key={i} d={pfad(q.form.map((p) => plus(p, wo)))} fill={C.blau} stroke={C.grund} strokeWidth={1.2 * spalt} strokeLinejoin="round" />;
            })}
            {t >= 8.4 && t < 11.2 && [U, V].map((r, i) => (
              <path key={i} d={`M${bild(plus(B_MITTE, r, (-HYP / 2) * schnitt))}L${bild(plus(B_MITTE, r, (HYP / 2) * schnitt))}`} stroke={C.grund} strokeWidth={2} opacity={1 - spalt} />
            ))}
            {wort(B_MITTE, 'b²', fenster(quadB, 0.8, 1) * (1 - sanft(fenster(t, 8.4, 8.8))), '#fff', 18)}
            {/* a² */}
            {quadA > 0 && <path d={quadrat(aEcke[0], aEcke[1], A * quadA, A)} fill={C.gelb} stroke={C.grund} strokeWidth={1.2 * wegA} />}
            {wort([aEcke[0] + A / 2, aEcke[1] + A / 2], 'a²', fenster(quadA, 0.8, 1), '#fff', 18)}
            {fertig > 0 && <path d={pfad(cEcken)} fill="none" stroke={C.lila} strokeWidth={2 + 2 * fertig} strokeLinejoin="round" />}
            {/* Seiten in der Farbe ihrer Quadrate; der Buchstabe weicht, sobald das Quadrat ihn trägt */}
            <g strokeWidth={4} strokeLinecap="round">
              <path d={`M${bild([0, 0])}L${bild(E_OBEN)}`} stroke={C.gelb} />
              <path d={`M${bild([0, 0])}L${bild(E_LINKS)}`} stroke={C.blau} />
              <path d={`M${bild(E_LINKS)}L${bild(E_OBEN)}`} stroke={C.lila} />
            </g>
            {wort([0.5, A / 2], 'a', 1 - fenster(quadA, 0, 0.3), C.gelb, 24 / zoom)}
            {wort([-B / 2, -0.5], 'b', 1 - fenster(quadB, 0, 0.3), C.blau, 24 / zoom)}
            {wort([-B / 2 + 0.55 * V[0], A / 2 + 0.55 * V[1]], 'c', 1 - fenster(quadC, 0, 0.3), C.lila, 24 / zoom)}
            </g>
          </svg>
        );
      }}
    </Buehne>
  );
}
