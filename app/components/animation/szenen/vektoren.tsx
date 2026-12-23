'use client';

import { Buehne, fenster, sanft } from '../Zeit';
import { FARBEN, Raum3D, add, einheit, kreuz, misch, mul, sub, type Obj, type Stil, type V3 } from '../Raum3D';

// Vektorgeometrie: Spiegelung, Abstand, Lagebeziehungen. Zahlen so gewählt, dass alles glatt aufgeht.


// E: x1 − 2x2 + 2x3 = 4, n = (1|−2|2), |n| = 3. F(2|1|2) liegt in E, P = F + n = (3|−1|4), P′ = F − n = (1|3|0).
const N: V3 = [1, -2, 2];
const Fp: V3 = [2, 1, 2];
const P: V3 = add(Fp, N);
const P2: V3 = sub(Fp, N);
// Ebenenausschnitt um F: u = (2|1|0)/√5 und w = n × u normiert, beide in E
const U = einheit([2, 1, 0]);
const W = einheit(kreuz(N, U));
const ausschnitt = (m: V3, a: number, b: number): V3[] => [add(m, add(mul(-a, U), mul(-b, W))), add(m, add(mul(a, U), mul(-b, W))), add(m, add(mul(a, U), mul(b, W))), add(m, add(mul(-a, U), mul(b, W)))];
const EBENE = ausschnitt(Fp, 3.2, 2.6);

export function SpiegelungPunkt({ stil = 'buch' }: { stil?: Stil }) {
  const F = FARBEN[stil];
  const dauer = 14;
  return (
    <Buehne
      titel="Spiegelung eines Punktes an einer Ebene"
      dauer={dauer}
      standbild={0.62}
      dunkel={stil === 'neon'}
      schritte={[
        { ab: 0, text: 'Ebene E: x₁ − 2x₂ + 2x₃ = 4 und der Punkt P(3|−1|4).' },
        { ab: 2, text: 'Der Normalenvektor n = (1|−2|2) steht senkrecht auf E. |n| = 3.' },
        { ab: 4, text: 'Die Lotgerade durch P läuft in Richtung n: g: x = P + t·n.' },
        { ab: 5.5, text: 'P wandert auf der Lotgeraden bis zur Ebene: Lotfußpunkt F(2|1|2), bei t = −1.' },
        { ab: 8, text: 'Genauso weit weiter (t = −2): Spiegelpunkt P′(1|3|0).' },
        { ab: 10.5, text: '|PF| = |FP′| = |n| = 3. Der Abstand von P zu E ist 3.' },
      ]}
    >
      {(t) => {
        const ein = sanft(fenster(t, 0, 1));
        const nLen = sanft(fenster(t, 2, 3.5));
        const lot = sanft(fenster(t, 4, 5.2));
        const zuF = sanft(fenster(t, 5.5, 7.3));
        const zuP2 = sanft(fenster(t, 8, 9.8));
        const fertig = t >= 10.5;
        const pos = zuP2 > 0 ? misch(Fp, P2, zuP2) : misch(P, Fp, zuF);
        const o: Obj[] = [
          { art: 'flaeche', ecken: EBENE, farbe: F.petrol, deck: 0.2 * ein, label: ein > 0.5 ? 'E' : undefined, labelBei: 2 },
        ];
        // n entsteht in F und rutscht zur Seite, sobald das Lot kommt (nie zwei Farben auf derselben Linie)
        const nFuss = add(Fp, mul(2.2 * sanft(fenster(t, 3.6, 4.6)), U));
        if (nLen > 0) o.push({ art: 'linie', a: nFuss, b: add(nFuss, mul(nLen * 0.7, N)), farbe: F.gruen, pfeil: true, label: nLen > 0.6 ? 'n' : undefined });
        if (lot > 0) o.push({ art: 'linie', a: misch(P, add(P, mul(-2.6, N)), 0), b: misch(add(P, mul(0.6, N)), add(P, mul(-2.6, N)), lot), farbe: F.grau, breite: 1.4, strich: true });
        if (zuF > 0) o.push({ art: 'linie', a: P, b: zuP2 > 0 ? Fp : pos, farbe: F.gold, breite: 3.2 });
        if (zuP2 > 0) o.push({ art: 'linie', a: Fp, b: pos, farbe: F.lila, breite: 3.2 });
        if (zuF >= 1) {
          o.push({ art: 'winkel', s: Fp, u: U, v: N, farbe: F.text });
          o.push({ art: 'punkt', p: Fp, farbe: F.text, r: 4.5, label: 'F' });
        }
        o.push({ art: 'punkt', p: P, farbe: F.gold, label: 'P', deck: ein, lot: stil === 'tiefe' });
        if (zuF > 0 && !fertig) o.push({ art: 'punkt', p: pos, farbe: zuP2 > 0 ? F.lila : F.gold, r: 6.5 });
        if (zuP2 >= 1) o.push({ art: 'punkt', p: P2, farbe: F.lila, label: 'P′', lot: stil === 'tiefe' });
        if (fertig) {
          o.push({ art: 'text', p: add(misch(P, Fp, 0.5), mul(0.7, U)), text: '3', farbe: F.gold });
          o.push({ art: 'text', p: add(misch(Fp, P2, 0.5), mul(0.7, U)), text: '3', farbe: F.lila });
        }
        return <Raum3D objekte={o} stil={stil} L={6} schwenk={Math.sin((t / dauer) * Math.PI * 2) * 8} drehung={-15} neigung={35} hoehe={330} mitte={Fp} zoom={1.1} pruefe={[N]} pruefeEbene={[N]} />;
      }}
    </Buehne>
  );
}
