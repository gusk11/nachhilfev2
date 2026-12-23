'use client';

import { Buehne, K, fenster, sanft, tz } from '../Zeit';
import { FARBEN, Raum3D, add, dot, einheit, kreuz, misch, mul, sub, type Obj, type Stil, type V3 } from '../Raum3D';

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
      dunkel={stil === 'neon' || stil === 'manim'}
      schritte={[
        { ab: 0, text: 'Ebene $E\\colon x_1-2x_2+2x_3=4$ und der Punkt $P(3\\,|\\,{-1}\\,|\\,4)$.' },
        { ab: 2, text: 'Der Normalenvektor $\\vec n=\\left(\\begin{smallmatrix}1\\\\-2\\\\2\\end{smallmatrix}\\right)$ steht senkrecht auf $E$, $|\\vec n|=3$.' },
        { ab: 4, text: 'Die Lotgerade durch $P$ läuft in Richtung $\\vec n$: $g\\colon \\vec x=\\vec p+t\\cdot\\vec n$.' },
        { ab: 5.5, text: '$P$ wandert auf der Lotgeraden bis zur Ebene: Lotfußpunkt $F(2\\,|\\,1\\,|\\,2)$ bei $t=-1$.' },
        { ab: 8, text: 'Genauso weit weiter ($t=-2$): Spiegelpunkt $P\'(1\\,|\\,3\\,|\\,0)$.' },
        { ab: 10.5, text: '$|\\overline{PF}|=|\\overline{FP\'}|=|\\vec n|=3$. Der Abstand von $P$ zu $E$ ist $3$.' },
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
        o.push({ art: 'punkt', p: P, farbe: F.gold, label: 'P', deck: ein, lot: stil === 'tiefe' || stil === 'manim' || stil === 'b3' });
        if (zuF > 0 && !fertig) o.push({ art: 'punkt', p: pos, farbe: zuP2 > 0 ? F.lila : F.gold, r: 6.5 });
        if (zuP2 >= 1) o.push({ art: 'punkt', p: P2, farbe: F.lila, label: 'P′', lot: stil === 'tiefe' || stil === 'manim' || stil === 'b3' });
        if (fertig) {
          o.push({ art: 'text', p: add(misch(P, Fp, 0.5), mul(0.7, U)), text: '3', farbe: F.gold });
          o.push({ art: 'text', p: add(misch(Fp, P2, 0.5), mul(0.7, U)), text: '3', farbe: F.lila });
        }
        return <Raum3D objekte={o} stil={stil} L={6} schwenk={Math.sin((t / dauer) * Math.PI * 2) * 8} drehung={-15} neigung={35} hoehe={330} mitte={Fp} zoom={1.1} pruefe={[N]} pruefeEbene={[N]} />;
      }}
    </Buehne>
  );
}

const z = (v: number) => (Math.round(v * 100) / 100).toString().replace('.', ',').replace('-', '−');
/** Punkt als TeX: (x | y | z) mit Dezimalkomma */
const fmt = (p: V3) => `(${p.map((v) => tz(z(v))).join('\\,|\\,')})`;
/** Rechteckiger Ebenenausschnitt um m, aufgespannt von den Richtungen a und b */
const patch = (m: V3, a: V3, b: V3, la: number, lb: number): V3[] => {
  const A = mul(la, einheit(a)), B = mul(lb, einheit(b));
  return [add(m, add(mul(-1, A), mul(-1, B))), add(m, add(A, mul(-1, B))), add(m, add(A, B)), add(m, add(mul(-1, A), B))];
};

// Durchstoßpunkt: E wie oben, g: x = A + t·v mit A(3|0|2), v = (1|1|−1). Einsetzen: 7 − 3t = 4, t = 1, S(4|1|1).
const DA: V3 = [3, 0, 2];
const DV: V3 = [1, 1, -1];
const DS: V3 = add(DA, DV);

export function Durchstosspunkt({ stil = 'b3' }: { stil?: Stil }) {
  const F = FARBEN[stil];
  const dauer = 14;
  const ebene = patch(DS, U, W, 3.2, 2.6);
  return (
    <Buehne
      titel="Durchstoßpunkt einer Geraden"
      dauer={dauer}
      standbild={0.75}
      dunkel={stil === 'neon' || stil === 'manim'}
      schritte={[
        { ab: 0, text: '$E\\colon x_1-2x_2+2x_3=4$ und $g\\colon \\vec x=\\left(\\begin{smallmatrix}3\\\\0\\\\2\\end{smallmatrix}\\right)+t\\cdot\\left(\\begin{smallmatrix}1\\\\1\\\\-1\\end{smallmatrix}\\right)$.' },
        { ab: 2.5, text: 'Ein Punkt $X$ läuft auf $g$. Seine Koordinaten hängen von $t$ ab: $X(3+t\\,|\\,t\\,|\\,2-t)$.' },
        { ab: 6.5, text: 'Einsetzen in $E$: $(3+t)-2t+2(2-t)=4$, also $7-3t=4$ und $t=1$.' },
        { ab: 9, text: 'Für $t=1$ liegt $X$ in $E$: Durchstoßpunkt $S(4\\,|\\,1\\,|\\,1)$. Hinter $E$ ist $g$ gestrichelt.' },
      ]}
    >
      {(t) => {
        const ein = sanft(fenster(t, 0, 1));
        const g = sanft(fenster(t, 0.8, 2.3));
        // Parameter: von −1,5 bis 2,5, dann zurück auf 1 (Haltepunkt)
        const tp = t < 2.5 ? -1.5 : t < 6 ? -1.5 + 4 * sanft(fenster(t, 2.5, 6)) : 2.5 - 1.5 * sanft(fenster(t, 7.5, 9));
        const X = add(DA, mul(tp, DV));
        const auf = Math.abs(tp - 1) < 0.02;
        const o: Obj[] = [{ art: 'flaeche', ecken: ebene, farbe: F.petrol, deck: 0.2 * ein, label: ein > 0.5 ? 'E' : undefined, labelBei: 2 }];
        if (g > 0) o.push({ art: 'linie', a: add(DA, mul(-2.2, DV)), b: add(DA, mul(-2.2 + 5.6 * g, DV)), farbe: F.gold, breite: 2.4, label: g > 0.9 && t < 9 ? 'g' : undefined });
        if (t >= 9) o.push({ art: 'text', p: add(DA, mul(-1.9, DV)), text: 'g', farbe: F.gold });
        if (t >= 1.2 && t < 2.6) o.push({ art: 'linie', a: DA, b: add(DA, DV), farbe: F.gruen, pfeil: true, label: 'v' });
        o.push({ art: 'punkt', p: DA, farbe: F.text, r: 3.5, label: t < 2.5 ? 'A' : undefined, deck: g });
        if (t >= 2.5) o.push({ art: 'punkt', p: X, farbe: auf ? F.lila : F.gold, r: 6.5, label: auf ? 'S' : `t = ${z(Math.round(tp * 10) / 10)}`, lot: true });
        return (
          <>
            <Raum3D objekte={o} stil={stil} L={6} schwenk={Math.sin((t / dauer) * Math.PI * 2) * 8} drehung={-15} neigung={35} hoehe={320} mitte={DS} zoom={1.1} pruefe={[DV]} pruefeEbene={[N]} />
            <div className="text-center text-[13px] mt-1" style={{ color: F.text }}>
              {t < 2.5 ? '\u00a0' : auf ? <K tex={`S\\textcolor{${F.lila}}{${fmt(DS)}}`} /> : <K tex={`X\\textcolor{${F.gold}}{${fmt(X)}} \\quad x_1 - 2x_2 + 2x_3 = ${tz(z(X[0] - 2 * X[1] + 2 * X[2]))} ${Math.abs(X[0] - 2 * X[1] + 2 * X[2] - 4) < 0.05 ? '=' : '\\neq'} 4`} />}
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

// Schnittgerade: E₁ wie oben, E₂: x₁ + x₂ = 3. Beide enthalten F(2|1|2). Richtung n₁ × n₂ = (−2|2|3), Winkel ≈ 76,4°.
// (x₁ + x₃ = 4 wäre glatter, aber dafür gibt es keinen Blickwinkel, der Regel 9 und 10 erfüllt: per Gittersuche geprüft)
const N2: V3 = [1, 1, 0];
const SR: V3 = kreuz(N, N2);

export function Schnittgerade({ stil = 'b3' }: { stil?: Stil }) {
  const F = FARBEN[stil];
  const dauer = 15;
  const e1 = patch(Fp, SR, kreuz(N, SR), 3, 2.4);
  const e2 = patch(Fp, SR, kreuz(N2, SR), 3, 2.4);
  // beide Schenkel zeigen zum Betrachter hin (sonst liegen sie hinter den Ebenen und sind gestrichelt)
  const quer1 = mul(-1, einheit(kreuz(N, SR)));
  // Schenkel so gerichtet, dass der spitze Winkel (76,4°) erscheint, nicht der Nebenwinkel
  const q2 = einheit(kreuz(N2, SR));
  const quer2 = dot(quer1, q2) < 0 ? mul(-1, q2) : q2;
  return (
    <Buehne
      titel="Schnittgerade zweier Ebenen"
      dauer={dauer}
      standbild={0.8}
      dunkel={stil === 'neon' || stil === 'manim'}
      schritte={[
        { ab: 0, text: '$E_1\\colon x_1-2x_2+2x_3=4$ mit $\\vec n_1=\\left(\\begin{smallmatrix}1\\\\-2\\\\2\\end{smallmatrix}\\right)$.' },
        { ab: 2, text: '$E_2\\colon x_1+x_2=3$ mit $\\vec n_2=\\left(\\begin{smallmatrix}1\\\\1\\\\0\\end{smallmatrix}\\right)$. Die Ebenen sind nicht parallel, also schneiden sie sich.' },
        { ab: 5, text: 'Die Schnittgerade liegt in beiden Ebenen, also senkrecht zu $\\vec n_1$ und $\\vec n_2$: Richtung $\\vec n_1\\times\\vec n_2=\\left(\\begin{smallmatrix}-2\\\\2\\\\3\\end{smallmatrix}\\right)$.' },
        { ab: 8.5, text: 'Mit dem gemeinsamen Punkt $F(2\\,|\\,1\\,|\\,2)$: $s\\colon \\vec x=\\left(\\begin{smallmatrix}2\\\\1\\\\2\\end{smallmatrix}\\right)+t\\cdot\\left(\\begin{smallmatrix}-2\\\\2\\\\3\\end{smallmatrix}\\right)$.' },
        { ab: 11, text: 'Schnittwinkel: $\\cos\\alpha=\\frac{|\\vec n_1\\cdot\\vec n_2|}{|\\vec n_1|\\cdot|\\vec n_2|}=\\frac{1}{3\\sqrt2}$, also $\\alpha\\approx 76{,}4^\\circ$.' },
      ]}
    >
      {(t) => {
        const a1 = sanft(fenster(t, 0, 1.2));
        const a2 = sanft(fenster(t, 2, 3.2));
        const nz = sanft(fenster(t, 5, 6.2)) * (1 - sanft(fenster(t, 10.5, 11)));
        const s = sanft(fenster(t, 6.5, 8.3));
        const w = sanft(fenster(t, 11, 12));
        const o: Obj[] = [
          { art: 'flaeche', ecken: e1, farbe: F.petrol, deck: 0.22 * a1, label: a1 > 0.5 ? 'E₁' : undefined, labelBei: 2 },
        ];
        if (a2 > 0) o.push({ art: 'flaeche', ecken: e2, farbe: F.gold, deck: 0.22 * a2, label: a2 > 0.5 ? 'E₂' : undefined, labelBei: 1 });
        // Normalen seitlich versetzt, nicht auf der Schnittgeraden
        const fuss1 = add(Fp, mul(-1.6, quer1)), fuss2 = add(Fp, mul(2.3, q2));
        if (nz > 0) {
          o.push({ art: 'linie', a: fuss1, b: add(fuss1, mul(0.6 * nz, N)), farbe: F.gruen, pfeil: true, label: nz > 0.6 ? 'n₁' : undefined });
          o.push({ art: 'linie', a: fuss2, b: add(fuss2, mul(1.2 * nz, N2)), farbe: F.gruen, pfeil: true, label: nz > 0.6 ? 'n₂' : undefined });
        }
        if (s > 0) o.push({ art: 'linie', a: add(Fp, mul(-0.75 * s, SR)), b: add(Fp, mul(0.75 * s, SR)), farbe: F.lila, breite: 3.2, label: s > 0.9 && t < 8.5 ? 's' : undefined });
        if (s >= 1 && t >= 8.5) o.push({ art: 'text', p: add(Fp, mul(0.85, SR)), text: 's', farbe: F.lila });
        if (t >= 8.5) o.push({ art: 'punkt', p: Fp, farbe: F.text, r: 4.5, label: w > 0 ? undefined : 'F' });
        if (w > 0) {
          const m = add(Fp, mul(0.4, SR));
          o.push({ art: 'linie', a: m, b: add(m, mul(2.2 * w, quer1)), farbe: F.petrol, breite: 2.6 });
          o.push({ art: 'linie', a: m, b: add(m, mul(2.2 * w, quer2)), farbe: F.gold, breite: 2.6 });
          if (w >= 1) o.push({ art: 'winkel', s: m, u: quer1, v: quer2, farbe: F.text, g: 1 });
          if (w >= 1) o.push({ art: 'text', p: add(m, mul(1.25, einheit(add(quer1, quer2)))), text: '76,4°', farbe: F.text });
        }
        return <Raum3D objekte={o} stil={stil} L={6} schwenk={Math.sin((t / dauer) * Math.PI * 2) * 8} drehung={-20} neigung={50} hoehe={330} mitte={Fp} zoom={1.15} pruefe={[SR]} pruefeEbene={[N, N2]} />;
      }}
    </Buehne>
  );
}

// Spurpunkte: E: 2x₁ + 3x₂ + 6x₃ = 12, Spurpunkte S₁(6|0|0), S₂(0|4|0), S₃(0|0|2).
export function Spurpunkte({ stil = 'b3' }: { stil?: Stil }) {
  const F = FARBEN[stil];
  const dauer = 13;
  const S1: V3 = [6, 0, 0], S2: V3 = [0, 4, 0], S3: V3 = [0, 0, 2];
  const sp = [S1, S2, S3];
  const name = ['S₁', 'S₂', 'S₃'];
  const txt = ['$x_2=x_3=0$: $2x_1=12$, also $S_1(6\\,|\\,0\\,|\\,0)$.', '$x_1=x_3=0$: $3x_2=12$, also $S_2(0\\,|\\,4\\,|\\,0)$.', '$x_1=x_2=0$: $6x_3=12$, also $S_3(0\\,|\\,0\\,|\\,2)$.'];
  return (
    <Buehne
      titel="Spurpunkte und Spurdreieck"
      dauer={dauer}
      standbild={0.8}
      dunkel={stil === 'neon' || stil === 'manim'}
      schritte={[
        { ab: 0, text: '$E\\colon 2x_1+3x_2+6x_3=12$. Spurpunkte sind die Schnittpunkte mit den Achsen.' },
        ...txt.map((text, i) => ({ ab: 1.5 + i * 2.2, text })),
        { ab: 8.3, text: 'Die Verbindungslinien sind die Spurgeraden. Das Spurdreieck zeigt die Lage von $E$.' },
      ]}
    >
      {(t) => {
        const o: Obj[] = [];
        sp.forEach((S, i) => {
          const a = sanft(fenster(t, 1.5 + i * 2.2, 3 + i * 2.2));
          if (a > 0) {
            o.push({ art: 'linie', a: [0, 0, 0], b: mul(a, S), farbe: F.gold, breite: 3.2 });
            if (a >= 1) o.push({ art: 'punkt', p: S, farbe: F.gold, label: name[i] });
          }
        });
        const d = sanft(fenster(t, 8.3, 9.8));
        if (d > 0) {
          o.push({ art: 'flaeche', ecken: sp, farbe: F.petrol, deck: 0.28 * d });
          if (d > 0.6) o.push({ art: 'text', p: [2.4, 1.6, 0.6], text: 'E', farbe: F.petrol });
          [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => o.push({ art: 'linie', a: sp[i], b: misch(sp[i], sp[j], d), farbe: F.petrol, breite: 2.2 }));
        }
        return <Raum3D objekte={o} stil={stil} L={6.5} schwenk={Math.sin((t / dauer) * Math.PI * 2) * 8} drehung={-30} neigung={22} hoehe={320} mitte={[2, 1.5, 0.8]} zoom={1.05} />;
      }}
    </Buehne>
  );
}
