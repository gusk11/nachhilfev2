'use client';

import { Buehne, K, bahn, fenster, sanft } from '../Zeit';
import { farben } from '../stil';

// Integral mit Stammfunktion berechnen, an f(x) = 0,3x² + 0,5. Ohne Herleitung: Im Abi zählt das Rechnen.
// F(x) = 0,1x³ + 0,5x hat F(0) = 0, darum ist F(3) hier genau die Fläche von 0 bis 3.
const C = farben();
const f = (x: number) => 0.3 * x * x + 0.5;
const W = 340, H = 212, X0 = 34, EX = 88, Y0 = 188, EY = 50;
const gx = (x: number) => X0 + x * EX;
const gy = (y: number) => Y0 - y * EY;
const kurve = (von: number, bis: number) =>
  `M${Array.from({ length: 61 }, (_, i) => von + ((bis - von) * i) / 60).map((x) => `${gx(x).toFixed(2)},${gy(f(x)).toFixed(2)}`).join('L')}`;
const flaeche = (von: number, bis: number) => `${kurve(von, bis)}V${Y0}H${gx(von)}Z`;

export function Hauptsatz() {
  return (
    <Buehne
      titel="Integrale berechnen"
      dauer={25}
      schritte={[
        { ab: 0, text: 'Wie viel Wasser kommt von Minute $1$ bis $3$ ins Becken? Das ist die Fläche unter der Rate $f$.' },
        { ab: 3.4, text: 'Dafür brauchst du eine Stammfunktion $F$. Abgeleitet ergibt sie $f$.' },
        { ab: 7, text: 'Obere Grenze einsetzen: $F(3)$ ist hier das ganze Wasser von $0$ bis $3$.' },
        { ab: 12, text: 'Untere Grenze einsetzen: $F(1)$ ist das Wasser, das vorher schon da war.' },
        { ab: 16, text: 'Also abziehen. Übrig bleibt genau das Wasser von $1$ bis $3$.' },
        { ab: 20.5, text: 'Das ist der Hauptsatz: Stammfunktion bilden, obere minus untere Grenze.' },
      ]}
    >
      {(t) => {
        const u = (von: number, bis: number) => sanft(fenster(t, von, bis));
        const bis = bahn(t, [[7.4, 0], [10, 3]]);
        const menge = 0.1 * bis ** 3 + 0.5 * bis;
        const stueck = u(12.4, 13.4), weg = u(16.4, 18.2);
        const frage = u(2, 2.8) * (1 - u(7, 7.6)), rest = u(18, 18.8);
        return (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Graph von f. Von der Fläche 0 bis 3 wird das Stück 0 bis 1 abgezogen, übrig bleibt die Fläche von 1 bis 3.">
              {/* Planschbecken: 10 Einheiten je Liter, das Wasser von vorher liegt unten */}
              <path d="M40,20H64V29" fill="none" stroke="#9aa3a8" strokeWidth={7} strokeLinejoin="round" />
              {bis > 0.02 && bis < 2.98 && <rect x={64 - bis * 0.8 - 1} y={30} width={2 + bis * 1.6} height={48 - 10 * menge} fill={C.blau} opacity={0.65} />}
              <rect x={51} y={78 - 10 * menge} width={90} height={10 * menge} fill={C.blau} opacity={0.42} />
              <rect x={51} y={78 - 6} width={90} height={6} fill={C.gelb} opacity={stueck} />
              <path d="M47,34Q47,81 53,81H139Q145,81 145,34" fill="none" stroke={C.rot} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              <g fontSize={13} fontWeight={700}>
                <text x={96} y={62} textAnchor="middle" fill={C.text} opacity={bis > 0 ? 1 - weg : 0}>{menge.toFixed(1).replace('.', ',')} Liter</text>
                <text x={96} y={62} textAnchor="middle" fill={C.lila} opacity={rest}>3,6 Liter neu</text>
                <text x={96} y={99} textAnchor="middle" fontSize={12} fill="#8f5d08" opacity={stueck}>0,6 schon da</text>
              </g>
              {bis > 0 && <path d={flaeche(Math.min(1, bis), bis)} fill={C.blauHell} />}
              {bis > 0 && <path d={flaeche(0, Math.min(1, bis))} fill={C.blauHell} opacity={1 - stueck} />}
              <path d={flaeche(0, 1)} fill={C.gelbHell} opacity={stueck * (1 - weg)} />
              <path d={`M${gx(-0.2)},${Y0}H${gx(3.4)}M${X0},${Y0 + 8}V6`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" />
              <g fontSize={13} fill={C.text} textAnchor="middle">
                {[1, 2, 3].map((v) => <text key={v} x={gx(v)} y={Y0 + 17} fontWeight={v === 2 ? 400 : 700}>{v}</text>)}
              </g>
              <path d={flaeche(1, 3)} fill="none" stroke={C.lila} strokeWidth={2.2} strokeDasharray="6 5" opacity={Math.max(frage, rest)} />
              {t > 0.3 && <path d={kurve(-0.15, -0.15 + 3.4 * u(0.3, 1.9))} fill="none" stroke={C.blau} strokeWidth={3} strokeLinecap="round" />}
              <g fontWeight={700} textAnchor="middle">
                <text x={gx(2.7)} y={gy(f(2.7)) - 12} fontSize={15} fontStyle="italic" fill={C.blau} opacity={u(1.4, 2)}>f</text>
                <text x={gx(2.2)} y={gy(0.75)} fontSize={24} fill={C.lila} opacity={frage}>?</text>
                <text x={gx(2)} y={gy(0.75)} fontSize={20} fill={C.blau} opacity={u(10, 10.7) * (1 - u(16, 16.6))}>4,2</text>
                <text x={gx(0.5)} y={gy(0.18)} fontSize={15} fill="#8f5d08" opacity={stueck * (1 - weg)}>0,6</text>
                <text x={gx(2.2)} y={gy(0.75)} fontSize={24} fill={C.lila} opacity={rest}>3,6</text>
              </g>
            </svg>
            {/* Zwei feste Zeilen: oben Stammfunktion, darunter wächst die Rechnung */}
            <div className="text-center text-[17px]">
              <div className="relative h-9">
                <div className="absolute inset-0" style={{ opacity: u(3.8, 4.6) * (1 - u(20.5, 21.1)) }}><K tex="f(x) = 0{,}3x^2 + 0{,}5 \qquad F(x) = 0{,}1x^3 + 0{,}5x" className="text-[15px]" /></div>
                <div className="absolute inset-0" style={{ opacity: u(21.2, 22) }}><K tex="\textstyle\int_1^3 f(x)\,\mathrm dx = \big[F(x)\big]_1^3 = F(3) - F(1)" /></div>
              </div>
              <div className="h-8 flex justify-center text-[15px]">
                <span style={{ opacity: u(10, 10.7) }}><K tex={`\\textcolor{${C.blau}}{F(3) = 4{,}2}`} /></span>
                <span className="mx-3" style={{ opacity: u(13.2, 14) }}><K tex="\textcolor{#8f5d08}{F(1) = 0{,}6}" /></span>
                <span style={{ opacity: u(18, 18.8) }}><K tex={`4{,}2 - 0{,}6 = \\textcolor{${C.lila}}{3{,}6}`} /></span>
              </div>
            </div>
          </>
        );
      }}
    </Buehne>
  );
}
