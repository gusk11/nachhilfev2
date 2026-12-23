'use client';

import { Buehne, bahn, fenster, sanft } from '../Zeit';
import { farben } from '../stil';

// Zahlenvergleiche mit maßstäblichen Balken (Regel 25): erst der kleine Balken, dann der große, die Zahl zuletzt.
const C = farben();

/** Ein pH-Schritt = Faktor 10. Alle Balken haben immer denselben Maßstab, vor dem dritten wird herausgezoomt. */
export function PhZehn() {
  const W = 340, H = 256, BODEN = 176, BREIT = 58;
  const X = [62, 170, 278];
  return (
    <Buehne
      titel="Ein pH-Schritt macht viel aus"
      dauer={19.5}
      schritte={[
        { ab: 0, text: 'Der Balken zeigt, wie viele $\\text{H}_3\\text{O}^+$ in einer Lösung mit $\\text{pH} = 3$ sind. Diese Menge nennen wir 1.' },
        { ab: 2, text: 'Ein Schritt runter auf $\\text{pH} = 2$: Es sind 10-mal so viele.' },
        { ab: 5, text: 'Für den nächsten Schritt reicht der Platz nicht. Wir zoomen heraus, alle Balken schrumpfen gleich stark.' },
        { ab: 7.6, text: 'Noch ein Schritt auf $\\text{pH} = 1$: wieder 10-mal so viele.' },
        { ab: 11.2, text: 'Von $\\text{pH} = 3$ auf $\\text{pH} = 1$ sind es zwei Schritte, also $10 \\cdot 10 = 100$-mal so viele $\\text{H}_3\\text{O}^+$.' },
        { ab: 14.2, text: 'So groß ist der Sprung: Der kleine Balken passt 100-mal in den großen.' },
      ]}
    >
      {(t) => {
        const jeEins = 15 * Math.pow(0.1, sanft(fenster(t, 5.2, 7.2))); // Pixel für die Menge 1
        const balken = [
          { ph: 3, menge: sanft(fenster(t, 0.3, 1.2)), da: sanft(fenster(t, 0, 0.5)), zahl: sanft(fenster(t, 1.2, 1.7)) },
          { ph: 2, menge: 10 * sanft(fenster(t, 2.5, 4)), da: sanft(fenster(t, 2, 2.5)), zahl: sanft(fenster(t, 4, 4.6)) },
          { ph: 1, menge: 100 * sanft(fenster(t, 8.1, 10)), da: sanft(fenster(t, 7.6, 8.1)), zahl: sanft(fenster(t, 10, 10.6)) },
        ];
        const hundert = sanft(fenster(t, 11.8, 13.6));
        const blass = 1 - 0.75 * sanft(fenster(t, 11.2, 11.8)); // pH 2 tritt zurück, es geht um 3 → 1
        const stapeln = t >= 14.2;
        const passt = Math.round(100 * bahn(t, [[14.8, 0], [18.6, 1]])); // so viele kleine Balken liegen schon im großen
        const bogen = (von: number, bis: number, tief: number, u: number, dick = 2) => (
          <g fill="none" stroke={C.lila} strokeWidth={dick} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M${von},202Q${(von + bis) / 2},${tief} ${bis},202`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} opacity={u > 0.01 ? 1 : 0} />
            <path d={`M${bis - 9},${203}L${bis},202L${bis - 2},211`} opacity={fenster(u, 0.9, 1)} />
          </g>
        );
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Balken für die Menge an Oxonium-Ionen: pH 3 Menge 1, pH 2 Menge 10, pH 1 Menge 100">
            <path d={`M20,${BODEN}H${W - 20}`} stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" />
            {balken.map((b, i) => {
              const h = b.menge * jeEins;
              return (
                <g key={b.ph} opacity={i === 1 ? blass : 1}>
                  <rect x={X[i] - BREIT / 2} y={BODEN - h} width={BREIT} height={h} fill={C.rot} opacity={i === 2 && stapeln ? 0.25 : 1} />
                  {i === 2 && stapeln && <rect x={X[2] - BREIT / 2} y={BODEN - passt * jeEins} width={BREIT} height={passt * jeEins} fill={C.rot} />}
                  {i === 2 && stapeln && Array.from({ length: Math.floor(Math.min(passt, 99) / 10) }, (_, k) => (
                    <path key={k} d={`M${X[2] - BREIT / 2},${BODEN - (k + 1) * 10 * jeEins}h${BREIT}`} stroke={C.grund} strokeWidth={1} />
                  ))}
                  <text x={X[i]} y={BODEN - h - 7} fontSize={15} fontWeight={700} textAnchor="middle" fill={C.text} opacity={b.zahl}>{i === 2 && stapeln ? passt : 10 ** i}</text>
                  <text x={X[i]} y={194} fontSize={13} textAnchor="middle" fill={C.text} opacity={b.da}>pH {b.ph}</text>
                </g>
              );
            })}
            {/* erst die einzelnen Schritte, am Ende der gemeinsame Bogen */}
            {[0, 1].map((i) => {
              const u = balken[i + 1].zahl * (1 - sanft(fenster(t, 11.2, 11.7)));
              return (
                <g key={i} opacity={u}>
                  {bogen(X[i] + 8, X[i + 1] - 8, 228, 1)}
                  <text x={(X[i] + X[i + 1]) / 2} y={234} fontSize={14} fontWeight={700} textAnchor="middle" fill={C.lila}>· 10</text>
                </g>
              );
            })}
            {bogen(X[0], X[2] - 4, 244, hundert, 3)}
            <text x={X[1]} y={244} fontSize={16} fontWeight={700} textAnchor="middle" fill={C.lila} opacity={fenster(hundert, 0.8, 1)}>· 100</text>
          </svg>
        );
      }}
    </Buehne>
  );
}
