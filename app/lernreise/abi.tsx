'use client';

import { H, Tex, Explain, Card, MC } from './ui';
import type { StepDef } from './steps';
import { mcStep } from './expo';
import { QItem, QuickSet, SolList } from './expo-ui';
import { Auftrag, BinomExplorer, GOLD, GREEN, Gluecksrad, HuegelBild, RED, SantaSumi, ScharExplorer, Snow, Spielwiese, Tree, XKicker, ZeltBild } from './abi-ui';

/* Stunde: Abi Teil A (Grundkurs, hilfsmittelfrei) im Weihnachtsgewand, ca. 60–90 Min.
   Aufbau nach dem Muster der IQB-Pool-Aufgaben: Aufgabe 1 mit 5 Single-Choice-Aufgaben quer durch alle
   Gebiete, dann je eine Aufgabe zu Analysis, Geometrie und Stochastik mit den Teilaufgaben a–e, die
   zusammen die wichtigsten Themen des Gebiets abdecken. Karten dazu (vorerst nur Stochastik): content/learnsome/_pfade/abi-weihnacht.json */

/** Teilaufgabe: Aufgabentext (optional mit Bild), dann Schritt-für-Schritt-Eingaben */
function partStep(o: { title: string; kicker: string; task?: React.ReactNode; be?: number; pic?: React.ReactNode; items: QItem[] }): StepDef {
  return {
    title: o.title,
    scored: true,
    gate: true,
    solution: <SolList items={o.items} />,
    render: (ctx) => (
      <div>
        <XKicker>{o.kicker}</XKicker>
        {o.pic && <div className="mb-3">{o.pic}</div>}
        {o.task && <Auftrag be={o.be}>{o.task}</Auftrag>}
        <QuickSet ctx={ctx} items={o.items} />
      </div>
    ),
  };
}

/** MC im Weihnachtslook (Kicker rot) */
function xmc(o: Parameters<typeof mcStep>[0] & { pic?: React.ReactNode }): StepDef {
  const base = mcStep(o);
  return {
    ...base,
    render: (ctx) => (
      <div>
        <XKicker>{o.kicker}</XKicker>
        {o.pic && <div className="mb-3">{o.pic}</div>}
        <MC ctx={ctx} question={o.question} options={o.options} correct={o.correct} explain={o.explain} />
      </div>
    ),
  };
}

/* ================= Aufgabe 2: Analysis – der Schlittenhügel ================= */

const HUEGEL_TEXT = (
  <>
    Das Profil eines Schlittenhügels wird für <Tex t="0\le x\le 3" /> durch <Tex t="f(x)=x^3-6x^2+9x=x\,(x-3)^2" /> beschrieben (1 LE = 10 m).
  </>
);

const AN_A: QItem[] = [
  {
    q: <>Der Hügel beginnt bei <Tex t="x=0" />. An welcher Stelle <Tex t="x>0" /> endet er (zweite Nullstelle)?</>,
    answer: 3,
    hint: 'Nutze die faktorisierte Form x·(x−3)². Ein Produkt ist null, wenn ein Faktor null ist.',
    solution: <Tex t="x\,(x-3)^2=0\ \Rightarrow\ x=0\ \text{oder}\ x=3\ (\text{doppelte Nullstelle})" />,
  },
  {
    q: <>Bilde <Tex t="f'(x)" />. Welchen Wert hat <Tex t="f'(0)" /> (Steigung am Hügelanfang)?</>,
    answer: 9,
    hint: 'Potenzregel: (xⁿ)′ = n·xⁿ⁻¹ für jeden Summanden.',
    solution: <Tex t="f'(x)=3x^2-12x+9,\quad f'(0)=9" />,
  },
  {
    q: <>Welchen Wert hat <Tex t="f'(3)" />?</>,
    answer: 0,
    solution: <Tex t="f'(3)=27-36+9=0\ \Rightarrow\ \text{Der Hügel läuft bei }x=3\text{ waagerecht aus.}" />,
  },
];

const AN_B: QItem[] = [
  {
    q: <>Löse <Tex t="f'(x)=0" />. Eine Lösung ist <Tex t="x=3" />. Wie lautet die andere?</>,
    answer: 1,
    hint: 'Klammere 3 aus: 3(x² − 4x + 3) = 0, dann pq-Formel oder Vieta.',
    solution: <Tex t="3(x^2-4x+3)=3(x-1)(x-3)=0\ \Rightarrow\ x_1=1,\ x_2=3" />,
  },
  {
    q: <>Bilde <Tex t="f''(x)" />. Welchen Wert hat <Tex t="f''(1)" />?</>,
    answer: -6,
    solution: <Tex t="f''(x)=6x-12,\quad f''(1)=-6<0\ \Rightarrow\ \text{Hochpunkt}" />,
  },
  {
    q: <>Wie hoch ist der Hügel an seiner höchsten Stelle? (<Tex t="f(1)" /> in LE)</>,
    answer: 4,
    solution: <Tex t="f(1)=1-6+9=4\ \Rightarrow\ H(1\,|\,4),\ \text{also }40\text{ m hoch}" />,
  },
];

const AN_C: QItem[] = [
  {
    q: <>Wendestelle: Für welches <Tex t="x" /> gilt <Tex t="f''(x)=0" />?</>,
    answer: 2,
    solution: <Tex t="6x-12=0\ \Rightarrow\ x=2,\quad f'''(x)=6\neq0" />,
  },
  {
    q: <><Tex t="y" />-Koordinate des Wendepunkts?</>,
    answer: 2,
    solution: <Tex t="f(2)=8-24+18=2\ \Rightarrow\ W(2\,|\,2)" />,
  },
  {
    q: <>Die Abfahrt ist im Wendepunkt am steilsten. Welche Steigung hat sie dort?</>,
    answer: -3,
    hint: 'Steigung = Wert der ersten Ableitung.',
    solution: <Tex t="f'(2)=12-24+9=-3" />,
  },
  {
    q: <>Wendetangente <Tex t="t(x)=-3x+n" />. Bestimme <Tex t="n" />.</>,
    answer: 8,
    hint: 'Setze W(2|2) ein: 2 = −3·2 + n.',
    solution: <Tex t="2=-3\cdot2+n\ \Rightarrow\ n=8,\quad t(x)=-3x+8" />,
  },
];

const AN_D: QItem[] = [
  {
    q: <>Gib eine Stammfunktion an: <Tex t="F(x)=\tfrac14x^4-2x^3+\square\,x^2" />. Welche Zahl gehört ins Kästchen?</>,
    answer: 4.5,
    hint: 'Leite 9x auf: Exponent um 1 erhöhen, durch den neuen Exponenten teilen.',
    solution: <Tex t="\int 9x\,dx=\tfrac92x^2\ \Rightarrow\ F(x)=\tfrac14x^4-2x^3+\tfrac92x^2" />,
  },
  {
    q: <>Berechne die Querschnittsfläche des Hügels <Tex t="\int_0^3 f(x)\,dx" /> in FE.</>,
    answer: 6.75,
    hint: 'F(3) − F(0). Rechne 81/4 − 54 + 81/2.',
    solution: <Tex t="F(3)-F(0)=\tfrac{81}{4}-54+\tfrac{81}{2}=\tfrac{27}{4}=6{,}75" />,
  },
  {
    q: <>1 LE = 10 m, also 1 FE = 100 m². Wie viele m² Schnee liegen im Querschnitt?</>,
    answer: 675,
    unit: 'm²',
    solution: <Tex t="6{,}75\cdot100\,\text{m}^2=675\,\text{m}^2" />,
  },
];

/* Funktionenschar f_a(x) = x(x−a)² */
const SCHAR: QItem[] = [
  {
    q: <>Stelle <Tex t="a=6" /> ein. An welcher Stelle liegt jetzt der Hochpunkt?</>,
    answer: 2,
    solution: <Tex t="f_a'(x)=(x-a)(3x-a)=0\ \Rightarrow\ x=\tfrac a3=2" />,
  },
  {
    q: <>Wie hoch ist der Hügel für <Tex t="a=6" />?</>,
    answer: 32,
    hint: 'f₆(2) = 2·(2−6)²',
    solution: <Tex t="f_6(2)=2\cdot(-4)^2=32" />,
  },
  {
    q: <>Allgemein liegt der Hochpunkt bei <Tex t="H\!\left(\tfrac a3\,\big|\,\tfrac{4}{27}a^3\right)" />. Für welches <Tex t="a" /> liegt er bei <Tex t="x=1{,}5" />?</>,
    answer: 4.5,
    solution: <Tex t="\tfrac a3=1{,}5\ \Rightarrow\ a=4{,}5" />,
  },
  {
    q: <>Für welches <Tex t="a" /> ist der Hügel genau 4 LE hoch?</>,
    answer: 3,
    hint: '4/27 · a³ = 4',
    solution: <Tex t="\tfrac{4}{27}a^3=4\ \Rightarrow\ a^3=27\ \Rightarrow\ a=3\ (\text{unser Hügel})" />,
  },
];

const SPIEL: QItem[] = [
  {
    q: <>Stelle <Tex t="f(x)=-(x-2)^2+3" /> ein. <Tex t="x" />-Koordinate des Scheitelpunkts?</>,
    answer: 2,
    solution: <Tex t="S(2\,|\,3):\ c=2\text{ verschiebt nach rechts},\ d=3\text{ nach oben},\ a=-1\text{ spiegelt}" />,
  },
  {
    q: <>Der Graph von <Tex t="e^x" /> soll um 3 nach <b>links</b> verschoben werden. Welchen Wert hat <Tex t="c" />?</>,
    answer: -3,
    hint: 'Probier es aus: f(x) = e^(x − c).',
    solution: <Tex t="e^{x-(-3)}=e^{x+3}\ \Rightarrow\ c=-3" />,
  },
  {
    q: <>Wähle <Tex t="\sin x" /> und <Tex t="b=2" />. Wie lang ist dann eine Periode? (auf 2 Dezimalen, <Tex t="\pi\approx3{,}14" />)</>,
    answer: Math.PI,
    tol: 0.01,
    hint: 'Periode von sin(bx) ist 2π/b.',
    solution: <Tex t="p=\tfrac{2\pi}{b}=\pi\approx3{,}14" />,
  },
];

/* ================= Aufgabe 3: Geometrie – das Weihnachtsmarkt-Zelt ================= */

const ZELT_TEXT = (
  <>
    Ein Zelt auf dem Weihnachtsmarkt hat die Form einer Pyramide mit <Tex t="A(0|0|0)" />, <Tex t="B(6|0|0)" />, <Tex t="C(6|6|0)" />, <Tex t="D(0|6|0)" /> und Spitze <Tex t="S(3|3|4)" /> (1 LE = 1 m). <Tex t="M" /> ist der Mittelpunkt von <Tex t="\overline{AB}" />.
  </>
);

const GE_AB: QItem[] = [
  {
    q: <>Vektor <Tex t="\overrightarrow{AS}=\begin{pmatrix}3\\3\\z\end{pmatrix}" />. Welchen Wert hat <Tex t="z" />?</>,
    answer: 4,
    hint: 'Spitze minus Fuß: S − A.',
    solution: <Tex t="\overrightarrow{AS}=S-A=\begin{pmatrix}3\\3\\4\end{pmatrix}" />,
  },
  {
    q: <>Die Lichterkette hängt an der Kante <Tex t="\overline{AS}" />. Es gilt <Tex t="|\overrightarrow{AS}|=\sqrt{\square}" />. Welche Zahl steht unter der Wurzel?</>,
    answer: 34,
    solution: <Tex t="|\overrightarrow{AS}|=\sqrt{3^2+3^2+4^2}=\sqrt{34}\approx5{,}83\,\text{m}" />,
  },
  {
    q: <>Mittelpunkt <Tex t="M" /> von <Tex t="\overline{AB}" />: Welche <Tex t="x" />-Koordinate hat er?</>,
    answer: 3,
    solution: <Tex t="M=\tfrac12(A+B)=(3\,|\,0\,|\,0)" />,
  },
  {
    q: <>Länge der Seitenhöhe <Tex t="|\overrightarrow{MS}|" /> in m?</>,
    answer: 5,
    solution: <Tex t="\overrightarrow{MS}=\begin{pmatrix}0\\3\\4\end{pmatrix},\ |\overrightarrow{MS}|=\sqrt{9+16}=5" />,
  },
  {
    q: <>Skalarprodukt <Tex t="\overrightarrow{AB}\cdot\overrightarrow{MS}" />?</>,
    answer: 0,
    solution: <Tex t="\begin{pmatrix}6\\0\\0\end{pmatrix}\cdot\begin{pmatrix}0\\3\\4\end{pmatrix}=0\ \Rightarrow\ MS\perp AB" />,
  },
];

const GE_C: QItem[] = [
  {
    q: <>Die Kante <Tex t="AS" /> liegt auf <Tex t="g:\ \vec x=t\cdot\begin{pmatrix}3\\3\\4\end{pmatrix}" />. Ein Stern hängt bei <Tex t="T(1{,}5\,|\,1{,}5\,|\,2)" />. Für welches <Tex t="t" /> liegt <Tex t="T" /> auf <Tex t="g" />?</>,
    answer: 0.5,
    hint: 'Alle drei Gleichungen 3t = 1,5; 3t = 1,5; 4t = 2 müssen dasselbe t liefern.',
    solution: <Tex t="3t=1{,}5,\ 3t=1{,}5,\ 4t=2\ \Rightarrow\ t=0{,}5\ (\text{Mitte der Kante})" />,
  },
  {
    q: <>Der Punkt <Tex t="P(6|6|8)" /> liegt auch auf <Tex t="g" />. Zu welchem <Tex t="t" />?</>,
    answer: 2,
    solution: <Tex t="t=2>1\ \Rightarrow\ P\text{ liegt auf }g,\text{ aber nicht auf der Kante (über der Spitze)}" />,
  },
  {
    q: <>Volumen des Zelts in m³?</>,
    answer: 48,
    hint: 'V = ⅓ · Grundfläche · Höhe',
    solution: <Tex t="V=\tfrac13\cdot6\cdot6\cdot4=48\,\text{m}^3" />,
  },
];

const GE_D: QItem[] = [
  {
    q: <>Ebene <Tex t="E" /> durch <Tex t="A,B,S" />. Ein Normalenvektor ist <Tex t="\vec n=\begin{pmatrix}0\\4\\n_3\end{pmatrix}" />. Bestimme <Tex t="n_3" />.</>,
    answer: -3,
    hint: 'n muss senkrecht zu AS = (3|3|4) stehen: 0·3 + 4·3 + n₃·4 = 0.',
    solution: <Tex t="12+4n_3=0\ \Rightarrow\ n_3=-3,\quad \vec n\cdot\overrightarrow{AB}=0\ \checkmark" />,
  },
  {
    q: <>Koordinatenform <Tex t="E:\ 4y-3z=d" />. Welchen Wert hat <Tex t="d" />?</>,
    answer: 0,
    hint: 'Setze A(0|0|0) ein.',
    solution: <Tex t="4\cdot0-3\cdot0=0\ \Rightarrow\ E:\ 4y-3z=0" />,
  },
  {
    q: <>Punktprobe für <Tex t="D(0|6|0)" />: Welchen Wert hat <Tex t="4y-3z" />?</>,
    answer: 24,
    solution: <Tex t="4\cdot6-0=24\neq0\ \Rightarrow\ D\notin E" />,
  },
];

/* ================= Aufgabe 4: Stochastik – Glücksrad – Pfadregeln und Gegenereignis ================= */

const RAD_TEXT = <>Ein Glücksrad auf dem Weihnachtsmarkt hat vier gleich große Felder, eines davon ist ein Gewinnfeld (G). Die Drehungen sind unabhängig voneinander.</>;

const ST_A: QItem[] = [
  {
    q: <>Mit welcher Wahrscheinlichkeit landet das Rad bei einer Drehung auf <b>Gewinn</b>? (Dezimalzahl oder Bruch, z. B. 1/4)</>,
    answer: 0.25,
    solution: <Tex t="P(G)=\tfrac14=0{,}25\quad(\text{Laplace: 1 von 4 gleich großen Feldern})" />,
  },
  {
    q: <>Das Rad wird zweimal gedreht. Wahrscheinlichkeit für <b>zweimal Gewinn</b>?</>,
    answer: 1 / 16,
    hint: '1. Pfadregel: entlang des Pfades multiplizieren.',
    solution: <Tex t="P(GG)=\tfrac14\cdot\tfrac14=\tfrac1{16}=0{,}0625" />,
  },
  {
    q: <>Zweimal drehen: <b>genau einmal</b> Gewinn?</>,
    answer: 6 / 16,
    hint: 'Zwei Pfade: GN und NG. 2. Pfadregel: Pfade addieren.',
    solution: <Tex t="P(GN)+P(NG)=\tfrac14\cdot\tfrac34+\tfrac34\cdot\tfrac14=\tfrac6{16}=0{,}375" />,
  },
  {
    q: <>Zweimal drehen: <b>mindestens einmal</b> Gewinn?</>,
    answer: 7 / 16,
    hint: 'Gegenereignis: keinmal Gewinn, also NN.',
    solution: <Tex t="P=1-P(NN)=1-\left(\tfrac34\right)^2=1-\tfrac9{16}=\tfrac7{16}=0{,}4375" />,
  },
];

const ST_B: QItem[] = [
  {
    q: <>Wahrscheinlichkeit für <b>keinen</b> Gewinn bei drei Drehungen? (Bruch oder Dezimalzahl)</>,
    answer: 27 / 64,
    tol: 0.01,
    solution: <Tex t="\left(\tfrac34\right)^3=\tfrac{27}{64}\approx0{,}42" />,
  },
  {
    q: <>Wie oft muss man <b>mindestens</b> drehen, damit die Wahrscheinlichkeit für mindestens einen Gewinn größer als 50 % ist?</>,
    answer: 3,
    hint: 'Bedingung: 1 − (3/4)ⁿ > 0,5, also (3/4)ⁿ < 0,5. Probiere n = 2 und n = 3.',
    solution: <Tex t="\left(\tfrac34\right)^2=\tfrac9{16}=0{,}5625>0{,}5,\quad \left(\tfrac34\right)^3=\tfrac{27}{64}\approx0{,}42<0{,}5\ \Rightarrow\ n=3" />,
  },
];

/* ================= Aufgabe 4c: Gebrannte Mandeln – Baumdiagramm und Vierfeldertafel ================= */

const MANDEL_TEXT = (
  <>
    40 % der Besucher am Mandelstand sind Kinder (<Tex t="K" />). Von den Kindern kaufen 75 % gebrannte Mandeln (<Tex t="M" />), von den Erwachsenen 50 %.
  </>
);

const ST_C1: QItem[] = [
  {
    q: <>Welche Wahrscheinlichkeit gehört an den Ast <Tex t="K\to\overline M" />?</>,
    answer: 0.25,
    hint: 'An jeder Verzweigung ist die Summe 1.',
    solution: <Tex t="P_K(\overline M)=1-0{,}75=0{,}25" />,
  },
  {
    q: <>Wahrscheinlichkeit, dass ein Besucher ein <b>Kind ist und</b> Mandeln kauft?</>,
    answer: 0.3,
    solution: <Tex t="P(K\cap M)=0{,}4\cdot0{,}75=0{,}3" />,
  },
  {
    q: <>Wahrscheinlichkeit, dass ein Besucher Mandeln kauft?</>,
    answer: 0.6,
    hint: 'Beide Pfade, die bei M enden, addieren.',
    solution: <Tex t="P(M)=0{,}4\cdot0{,}75+0{,}6\cdot0{,}5=0{,}3+0{,}3=0{,}6" />,
  },
];

const ST_C2: QItem[] = [
  {
    q: <>Feld <Tex t="P(\overline K\cap\overline M)" /> (Erwachsen, keine Mandeln)?</>,
    answer: 0.3,
    solution: <Tex t="0{,}6\cdot0{,}5=0{,}3" />,
  },
  {
    q: <>Summe der Zeile <Tex t="\overline M" />, also <Tex t="P(\overline M)" />?</>,
    answer: 0.4,
    solution: <Tex t="P(\overline M)=0{,}1+0{,}3=0{,}4=1-P(M)" />,
  },
  {
    q: <>Jemand kauft Mandeln. Mit welcher Wahrscheinlichkeit ist es ein Kind?</>,
    answer: 0.5,
    hint: 'Bedingte Wahrscheinlichkeit: P(K ∩ M) : P(M). Achtung, nicht 0,75!',
    solution: <Tex t="P_M(K)=\dfrac{P(K\cap M)}{P(M)}=\dfrac{0{,}3}{0{,}6}=0{,}5" />,
  },
];

/* ================= Aufgabe 4d: Losbude – Zufallsgröße und Erwartungswert ================= */

const ST_D: QItem[] = [
  {
    q: <>Wahrscheinlichkeit für eine <b>Niete</b>?</>,
    answer: 0.88,
    solution: <Tex t="1-0{,}02-0{,}10=0{,}88" />,
  },
  {
    q: <>Erwartete <b>Auszahlung</b> pro Los in €?</>,
    answer: 0.6,
    unit: '€',
    hint: 'Summe aus Wert · Wahrscheinlichkeit: 20 € · 0,02 + 2 € · 0,1 + 0 € · 0,88',
    solution: <Tex t="E(A)=20\cdot0{,}02+2\cdot0{,}1+0\cdot0{,}88=0{,}40+0{,}20=0{,}60\,€" />,
  },
  {
    q: <>Zufallsgröße <Tex t="X" />: <b>Reingewinn</b> des Spielers (Auszahlung minus 1 € Lospreis). <Tex t="E(X)" /> in €?</>,
    answer: -0.4,
    unit: '€',
    solution: <Tex t="E(X)=19\cdot0{,}02+1\cdot0{,}1+(-1)\cdot0{,}88=0{,}38+0{,}10-0{,}88=-0{,}40\,€" />,
  },
  {
    q: <>Bei welchem Lospreis wäre das Spiel <b>fair</b>? (in €)</>,
    answer: 0.6,
    unit: '€',
    hint: 'Fair heißt E(X) = 0: Lospreis = erwartete Auszahlung.',
    solution: <Tex t="E(X)=0\ \Leftrightarrow\ \text{Preis}=E(A)=0{,}60\,€" />,
  },
  {
    q: <>Die Bude verkauft an einem Abend 500 Lose zu 1 €. Mit welchem Gewinn kann sie rechnen? (in €)</>,
    answer: 200,
    unit: '€',
    solution: <Tex t="500\cdot0{,}40\,€=200\,€" />,
  },
];

function LosTabelle() {
  const cell = 'px-3 py-2 border border-[var(--line)] text-center';
  return (
    <div className="flex items-center justify-center gap-4">
      <svg viewBox="0 0 70 60" style={{ width: 76 }} aria-hidden>
        <rect x="8" y="18" width="54" height="34" rx="3" fill={RED} />
        <path d="M4 20 35 4l31 16Z" fill={GREEN} />
        <rect x="18" y="28" width="16" height="10" rx="1.5" fill="#fff" transform="rotate(-8 26 33)" />
        <rect x="36" y="30" width="16" height="10" rx="1.5" fill="#fff" transform="rotate(6 44 35)" />
        <circle cx="35" cy="12" r="2.5" fill={GOLD} />
      </svg>
      <table className="text-sm border-collapse bg-white">
        <tbody>
          <tr>
            <th className={`${cell} text-left font-semibold`}>Los</th>
            <td className={cell}>Hauptgewinn</td>
            <td className={cell}>Kleingewinn</td>
            <td className={cell}>Niete</td>
          </tr>
          <tr>
            <th className={`${cell} text-left font-semibold`}>Auszahlung</th>
            <td className={cell}>20 €</td>
            <td className={cell}>2 €</td>
            <td className={cell}>0 €</td>
          </tr>
          <tr>
            <th className={`${cell} text-left font-semibold`}>Anteil</th>
            <td className={cell}>2 %</td>
            <td className={cell}>10 %</td>
            <td className={cell}>?</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/* ================= Aufgabe 4e: Binomialverteilung ================= */

const ST_E1: QItem[] = [
  {
    q: <>Stelle <Tex t="n=20" />, <Tex t="p=0{,}25" /> ein (20 Drehungen am Glücksrad). Bei welchem <Tex t="k" /> ist der Balken am höchsten?</>,
    answer: 5,
    solution: <Tex t="k=5,\ \text{das ist genau }\mu=n\cdot p=20\cdot0{,}25=5" />,
  },
  {
    q: <>Setze das Intervall auf <Tex t="3\le X\le7" />. Lies <Tex t="P(3\le X\le7)" /> ab (2 Dezimalen).</>,
    answer: 0.807,
    tol: 0.01,
    solution: <Tex t="P(3\le X\le7)\approx0{,}81\quad(\text{im Abi: aus der Tabelle oder dem Histogramm})" />,
  },
  {
    q: <>Stelle <Tex t="n=48" />, <Tex t="p=0{,}25" /> ein. Berechne die Standardabweichung <Tex t="\sigma" />.</>,
    answer: 3,
    hint: 'σ = √(n · p · (1 − p))',
    solution: <Tex t="\sigma=\sqrt{48\cdot\tfrac14\cdot\tfrac34}=\sqrt9=3" />,
  },
];

const ST_E2: QItem[] = [
  {
    q: <>Berechne ohne Taschenrechner <Tex t="\binom{5}{2}" />.</>,
    answer: 10,
    hint: '(5 · 4) : (2 · 1)',
    solution: <Tex t="\binom52=\dfrac{5\cdot4}{2\cdot1}=10" />,
  },
  {
    q: <><Tex t="X\sim B(4;\,0{,}5)" />. Berechne <Tex t="P(X=2)" />.</>,
    answer: 0.375,
    hint: 'Bernoulli-Formel: (n über k) · pᵏ · (1−p)ⁿ⁻ᵏ',
    solution: <Tex t="\binom42\cdot0{,}5^2\cdot0{,}5^2=6\cdot\tfrac1{16}=\tfrac38=0{,}375" />,
  },
  {
    q: <><Tex t="X\sim B(3;\,\tfrac14)" />. Berechne <Tex t="P(X\le1)" />.</>,
    answer: 54 / 64,
    tol: 0.01,
    hint: 'P(X = 0) + P(X = 1)',
    solution: <Tex t="\left(\tfrac34\right)^3+3\cdot\tfrac14\cdot\left(\tfrac34\right)^2=\tfrac{27}{64}+\tfrac{27}{64}=\tfrac{54}{64}\approx0{,}84" />,
  },
];

/* Baumdiagramm Mandeln */
function MandelBaum() {
  const n = (x: number, y: number, t: string) => (
    <text x={x} y={y} fontSize="13" textAnchor="middle" fill="#161719" fontStyle="italic">{t}</text>
  );
  const p = (x: number, y: number, t: string) => (
    <text x={x} y={y} fontSize="11" textAnchor="middle" fill={RED}>{t}</text>
  );
  const l = (x1: number, y1: number, x2: number, y2: number) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#161719" strokeWidth="1.2" />;
  return (
    <svg viewBox="0 0 360 170" className="w-full max-w-md mx-auto block rounded-xl bg-white border border-[var(--line)]" role="img" aria-label="Baumdiagramm">
      {l(20, 85, 140, 40)}
      {l(20, 85, 140, 130)}
      {n(152, 44, 'K')}
      {n(152, 134, 'K̄')}
      {p(70, 52, '0,4')}
      {p(70, 126, '0,6')}
      {l(166, 40, 300, 18)}
      {l(166, 40, 300, 62)}
      {l(166, 130, 300, 108)}
      {l(166, 130, 300, 152)}
      {n(314, 22, 'M')}
      {n(314, 66, 'M̄')}
      {n(314, 112, 'M')}
      {n(314, 156, 'M̄')}
      {p(232, 22, '0,75')}
      {p(232, 68, '?')}
      {p(232, 112, '0,5')}
      {p(232, 158, '0,5')}
      <Tree x={22} y={160} s={0.9} />
    </svg>
  );
}

/* Vierfeldertafel (teilweise ausgefüllt) */
function Vierfelder() {
  const c = 'px-3 py-2 border border-[var(--line)] text-center tabular-nums';
  const q = <span style={{ color: RED }} className="font-semibold">?</span>;
  return (
    <table className="mx-auto text-sm border-collapse bg-white">
      <thead>
        <tr>
          <th className={c}></th>
          <th className={c}><Tex t="K" /></th>
          <th className={c}><Tex t="\overline K" /></th>
          <th className={c}>Σ</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th className={c}><Tex t="M" /></th>
          <td className={c}>0,3</td>
          <td className={c}>0,3</td>
          <td className={c}>0,6</td>
        </tr>
        <tr>
          <th className={c}><Tex t="\overline M" /></th>
          <td className={c}>0,1</td>
          <td className={c}>{q}</td>
          <td className={c}>{q}</td>
        </tr>
        <tr>
          <th className={c}>Σ</th>
          <td className={c}>0,4</td>
          <td className={c}>0,6</td>
          <td className={c}>1</td>
        </tr>
      </tbody>
    </table>
  );
}

/* Aufgabe 3e: Lichtstrahl trifft die Zeltwand */
const GE_E: QItem[] = [
  {
    q: <>Setze <Tex t="h" /> in <Tex t="E:\ 4y-3z=0" /> ein. Für welches <Tex t="s" /> trifft der Strahl die Wand?</>,
    answer: 2,
    hint: 'x = 3, y = −4,5 + 3s, z = s einsetzen: 4(−4,5 + 3s) − 3s = 0',
    solution: <Tex t="4(-4{,}5+3s)-3s=-18+9s=0\ \Rightarrow\ s=2" />,
  },
  {
    q: <><Tex t="y" />-Koordinate des Schnittpunkts <Tex t="P" />?</>,
    answer: 1.5,
    solution: <Tex t="y=-4{,}5+3\cdot2=1{,}5" />,
  },
  {
    q: <><Tex t="z" />-Koordinate von <Tex t="P" /> (Höhe des Lichtflecks in m)?</>,
    answer: 2,
    solution: <Tex t="z=0+1\cdot2=2\ \Rightarrow\ P(3\,|\,1{,}5\,|\,2)" />,
  },
  {
    q: <><Tex t="P" /> ist der Mittelpunkt von <Tex t="\overline{MS}" />. Welche <Tex t="y" />-Koordinate hat dieser Mittelpunkt? (Kontrolle)</>,
    answer: 1.5,
    solution: <Tex t="\tfrac12\big((3|0|0)+(3|3|4)\big)=(3\,|\,1{,}5\,|\,2)=P\ \checkmark\ \text{Der Fleck liegt mitten auf der Wand.}" />,
  },
];

/* ================= Schritte ================= */

const BLOECKE: [string, string, string][] = [
  ['1', 'Single Choice', 'quer durch alle Gebiete'],
  ['2', 'Analysis', 'Schlittenhügel · a–e'],
  ['3', 'Geometrie', 'Markt-Zelt · a–e'],
  ['4', 'Stochastik', 'Weihnachtsmarkt · a–e'],
];

function Zwischen({ title, text, expression, children }: { title: string; text: React.ReactNode; expression: 'joy' | 'proud' | 'wink'; children?: React.ReactNode }) {
  return (
    <div className="text-center relative">
      <Snow />
      <XKicker>{title}</XKicker>
      <div className="flex justify-center mt-6 mb-3">
        <SantaSumi size={84} expression={expression} />
      </div>
      {children}
      <p className="text-[var(--muted)] max-w-md mx-auto">{text}</p>
    </div>
  );
}

export function buildAbiSteps(): StepDef[] {
  return [
    {
      title: 'Start',
      solution: (
        <div className="grid gap-2">
          <p>Ablauf: Aufgabe 1 Single Choice gemischt (10 Min.) · Aufgabe 2 Analysis a–e (20) · Aufgabe 3 Geometrie a–e (15) · Aufgabe 4 Stochastik a–e (15) · Finale. Bei 60 Minuten notfalls Bonus-Spielwiese und 2e weglassen.</p>
          <p>Hilfsmittelfrei wie im Teil A: kein Taschenrechner. Rechnungen an der Tafel mitschreiben lassen.</p>
        </div>
      ),
      render: () => (
        <div className="text-center relative">
          <Snow />
          <XKicker>Abi-Training · Teil A · Grundkurs · hilfsmittelfrei</XKicker>
          <div className="flex justify-center mt-8 mb-4">
            <SantaSumi size={104} expression="wink" follow />
          </div>
          <h1 className="text-4xl sm:text-5xl text-[var(--ink)] leading-tight">Abi unterm Weihnachtsbaum</h1>
          <p className="text-[var(--muted)] mt-4 text-lg max-w-xl mx-auto">
            Wir rechnen einen Teil A Schritt für Schritt durch: erst fünf Single-Choice-Aufgaben aus allen Gebieten, dann je eine Aufgabe zu Analysis, Geometrie und Stochastik mit den Teilaufgaben a bis e.
          </p>
          <div className="grid grid-cols-2 gap-2 mt-6 text-sm max-w-xl mx-auto text-left">
            {BLOECKE.map(([n, t, d]) => (
              <div key={n} className="rounded-xl border border-[var(--line)] bg-white p-3">
                <div className="text-xs font-semibold" style={{ color: RED }}>Aufgabe {n}</div>
                <div className="text-[var(--ink)] leading-snug font-medium">{t}</div>
                <div className="text-xs text-[var(--muted)]">{d}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-sm text-[var(--muted)]">ohne Taschenrechner · Punkte für richtige Antworten im ersten Versuch</div>
        </div>
      ),
    },

    /* ---------- Aufgabe 1: Single Choice, gemischt ---------- */
    xmc({
      title: '1.1 Glühwein',
      kicker: 'Aufgabe 1.1 · Analysis · Grenzwert · 1 BE',
      question: (
        <>
          Die Temperatur eines Glühweins (in °C) wird durch <Tex t="T(t)=20+60\cdot e^{-0{,}1t}" /> beschrieben (<Tex t="t" /> in Minuten). Welcher Temperatur nähert sich der Glühwein langfristig?
        </>
      ),
      options: ['0 °C', '20 °C', '60 °C', '80 °C'],
      correct: 1,
      explain: (
        <>
          Für <Tex t="t\to\infty" /> geht <Tex t="e^{-0{,}1t}\to0" />, also <Tex t="T(t)\to20" />: Raumtemperatur. Am Anfang ist <Tex t="T(0)=80" />.
        </>
      ),
    }),
    xmc({
      title: '1.2 Lichterkette',
      kicker: 'Aufgabe 1.2 · Analysis · Integral · 1 BE',
      question: (
        <>
          Welchen Wert hat <Tex t="\displaystyle\int_0^2 (3x^2+1)\,dx" />?
        </>
      ),
      options: ['6', '10', '12', '14'],
      correct: 1,
      explain: (
        <>
          <Tex t="\left[x^3+x\right]_0^2=(8+2)-0=10" />. Typischer Fehler: die <Tex t="+1" /> vergessen (dann käme 8) oder ableiten statt aufleiten.
        </>
      ),
    }),
    xmc({
      title: '1.3 Christbaumspitze',
      kicker: 'Aufgabe 1.3 · Geometrie · Abstand · 1 BE',
      question: (
        <>
          Die Christbaumspitze sitzt im Punkt <Tex t="S(2\,|\,-1\,|\,2)" />. Wie weit ist sie vom Ursprung entfernt?
        </>
      ),
      options: ['3', '√5', '5', '9'],
      correct: 0,
      explain: (
        <>
          <Tex t="|\overrightarrow{OS}|=\sqrt{2^2+(-1)^2+2^2}=\sqrt9=3" />. Bei 9 wurde die Wurzel vergessen.
        </>
      ),
    }),
    xmc({
      title: '1.4 Geschenkband',
      kicker: 'Aufgabe 1.4 · Geometrie · Skalarprodukt · 1 BE',
      question: (
        <>
          Zwei Geschenkbänder verlaufen in Richtung <Tex t="\vec u=\begin{pmatrix}1\\2\\-1\end{pmatrix}" /> und <Tex t="\vec v=\begin{pmatrix}3\\a\\1\end{pmatrix}" />. Für welches <Tex t="a" /> stehen sie senkrecht aufeinander?
        </>
      ),
      options: ['a = −1', 'a = 1', 'a = −2', 'a = 2'],
      correct: 0,
      explain: (
        <>
          Senkrecht heißt Skalarprodukt null: <Tex t="1\cdot3+2a+(-1)\cdot1=2+2a=0\ \Rightarrow\ a=-1" />.
        </>
      ),
    }),
    xmc({
      title: '1.5 Plätzchendose',
      kicker: 'Aufgabe 1.5 · Stochastik · Ziehen ohne Zurücklegen · 1 BE',
      question: (
        <>
          In einer Dose liegen 4 Zimtsterne und 6 Vanillekipferl. Du nimmst nacheinander zwei Plätzchen <b>ohne Zurücklegen</b>. Wie groß ist die Wahrscheinlichkeit für zwei Zimtsterne?
        </>
      ),
      options: ['2/15', '4/25', '1/5', '4/15'],
      correct: 0,
      explain: (
        <>
          <Tex t="\tfrac4{10}\cdot\tfrac39=\tfrac{12}{90}=\tfrac2{15}" />. Mit Zurücklegen wären es <Tex t="\tfrac4{10}\cdot\tfrac4{10}=\tfrac4{25}" />, das ist die Falle.
        </>
      ),
    }),
    {
      title: 'Zwischenstand',
      solution: <p>Kurz besprechen, welche Aufgabe am längsten gedauert hat. Im echten Abi: ca. 2 Minuten pro Single-Choice-Aufgabe.</p>,
      render: (_ctx, { score }) => (
        <Zwischen title="Aufgabe 1 geschafft" expression="joy" text="Jetzt wird es ausführlicher: Aufgabe 2 – wir fahren Schlitten, mit einer kompletten Kurvendiskussion.">
          <H>Single Choice erledigt</H>
          <div className="text-5xl text-[var(--steel-dk)] my-3">{score} / 5</div>
        </Zwischen>
      ),
    },

    /* ---------- Aufgabe 2: Analysis ---------- */
    partStep({ title: '2a Nullstellen und Ableitung', kicker: 'Aufgabe 2a · Analysis · Nullstellen, Ableitung', pic: <HuegelBild />, task: HUEGEL_TEXT, items: AN_A }),
    partStep({
      title: '2b Hochpunkt',
      kicker: 'Aufgabe 2b · Analysis · Extrempunkte',
      task: <>Bestimme den höchsten Punkt des Hügels. Weise mit der zweiten Ableitung nach, dass es ein Hochpunkt ist.</>,
      items: AN_B,
    }),
    partStep({
      title: '2c Wendepunkt und Tangente',
      kicker: 'Aufgabe 2c · Analysis · Wendepunkt, Tangente',
      pic: <HuegelBild tangent />,
      task: <>An der steilsten Stelle der Abfahrt wird eine Rampe angebaut, die tangential an den Hang anschließt.</>,
      items: AN_C,
    }),
    partStep({ title: '2d Fläche', kicker: 'Aufgabe 2d · Analysis · Stammfunktion, Integral', pic: <HuegelBild area />, task: <>Berechne den Inhalt der Fläche zwischen dem Profil und der x-Achse.</>, items: AN_D }),
    {
      title: '2e Parameter',
      scored: true,
      gate: true,
      solution: (
        <div className="grid gap-3">
          <p>
            <Tex t="f_a(x)=x(x-a)^2" />, <Tex t="f_a'(x)=(x-a)(3x-a)" />, Hochpunkt <Tex t="H\!\left(\tfrac a3\,\big|\,\tfrac4{27}a^3\right)" />.
          </p>
          <SolList items={SCHAR} />
        </div>
      ),
      render: (ctx) => (
        <div>
          <XKicker>Aufgabe 2e · Analysis · Einfluss eines Parameters</XKicker>
          <Auftrag>
            Der Hügel gehört zur Schar <Tex t="f_a(x)=x\,(x-a)^2" /> mit <Tex t="a>0" />. Schiebe <Tex t="a" /> und beobachte, wie sich Hügelende und Gipfel verändern.
          </Auftrag>
          <ScharExplorer ctx={ctx} />
          <div className="mt-5">
            <QuickSet ctx={ctx} items={SCHAR} />
          </div>
        </div>
      ),
    },
    {
      title: 'Bonus: Spielwiese',
      scored: true,
      gate: true,
      solution: (
        <div className="grid gap-3">
          <p>
            <Tex t="f(x)=a\cdot g\big(b(x-c)\big)+d" />: <Tex t="a" /> Streckung in y-Richtung (negativ: Spiegelung an der x-Achse), <Tex t="b" /> Stauchung in x-Richtung, <Tex t="c" /> Verschiebung nach rechts, <Tex t="d" /> nach oben.
          </p>
          <SolList items={SPIEL} />
        </div>
      ),
      render: (ctx) => (
        <div>
          <XKicker>Bonus · Visualisieren · Alles einstellbar</XKicker>
          <H>Wie Parameter einen Graphen verändern</H>
          <p className="text-[var(--muted)] mb-3">
            Wähle eine Grundfunktion und stelle <Tex t="a,\ b,\ c,\ d" /> in <Tex t="f(x)=a\cdot g\big(b\,(x-c)\big)+d" /> frei ein.
          </p>
          <Spielwiese ctx={ctx} />
          <div className="mt-5">
            <QuickSet ctx={ctx} items={SPIEL} />
          </div>
        </div>
      ),
    },
    {
      title: 'Zwischenstand Analysis',
      render: (_ctx, { score, total }) => (
        <Zwischen title="Aufgabe 2 geschafft" expression="proud" text="Weiter mit Aufgabe 3: Auf dem Weihnachtsmarkt steht ein Zelt in Pyramidenform – Vektoren, Geraden, Ebenen.">
          <div className="text-4xl text-[var(--steel-dk)] my-2">{score} / {total}</div>
        </Zwischen>
      ),
    },

    /* ---------- Aufgabe 3: Geometrie ---------- */
    partStep({ title: '3a Punkte und Vektoren', kicker: 'Aufgabe 3a · Geometrie · Vektoren, Längen, Mittelpunkt', pic: <ZeltBild />, task: ZELT_TEXT, items: GE_AB.slice(0, 3) }),
    partStep({ title: '3b Seitenhöhe und Skalarprodukt', kicker: 'Aufgabe 3b · Geometrie · Länge, Orthogonalität', pic: <ZeltBild />, items: GE_AB.slice(3) }),
    partStep({ title: '3c Gerade und Volumen', kicker: 'Aufgabe 3c · Geometrie · Geradengleichung, Punktprobe, Volumen', pic: <ZeltBild />, items: GE_C }),
    partStep({
      title: '3d Ebene',
      kicker: 'Aufgabe 3d · Geometrie · Normalenvektor, Koordinatenform',
      task: (
        <>
          Die vordere Zeltwand liegt in der Ebene <Tex t="E" /> durch <Tex t="A" />, <Tex t="B" /> und <Tex t="S" />. Es gilt <Tex t="\overrightarrow{AB}=\begin{pmatrix}6\\0\\0\end{pmatrix}" /> und <Tex t="\overrightarrow{AS}=\begin{pmatrix}3\\3\\4\end{pmatrix}" />.
        </>
      ),
      items: GE_D,
    }),
    partStep({
      title: '3e Schnittpunkt',
      kicker: 'Aufgabe 3e · Geometrie · Gerade schneidet Ebene',
      pic: <ZeltBild strahl />,
      task: (
        <>
          Ein Strahler am Boden leuchtet entlang <Tex t="h:\ \vec x=\begin{pmatrix}3\\-4{,}5\\0\end{pmatrix}+s\cdot\begin{pmatrix}0\\3\\1\end{pmatrix}" /> auf die Zeltwand <Tex t="E:\ 4y-3z=0" />.
        </>
      ),
      items: GE_E,
    }),
    {
      title: 'Zwischenstand Geometrie',
      render: (_ctx, { score, total }) => (
        <Zwischen title="Aufgabe 3 geschafft" expression="wink" text="Letzte Aufgabe: Stochastik auf dem Weihnachtsmarkt – Glücksrad, Mandelstand, Losbude.">
          <div className="text-4xl text-[var(--steel-dk)] my-2">{score} / {total}</div>
        </Zwischen>
      ),
    },

    /* ---------- Aufgabe 4: Stochastik ---------- */
    partStep({ title: '4a Pfadregeln', kicker: 'Aufgabe 4a · Stochastik · Baumdiagramm, Pfadregeln', pic: <Gluecksrad size={150} />, task: RAD_TEXT, items: ST_A }),
    partStep({ title: '4b Gegenereignis', kicker: 'Aufgabe 4b · Stochastik · „mindestens einmal“', task: <>Das Glücksrad aus 4a wird mehrmals gedreht.</>, items: ST_B }),
    partStep({
      title: '4c Bedingte Wahrscheinlichkeit',
      kicker: 'Aufgabe 4c · Stochastik · Baumdiagramm, Vierfeldertafel, bedingte Wahrscheinlichkeit',
      pic: (
        <div className="grid gap-3">
          <MandelBaum />
          <Vierfelder />
        </div>
      ),
      task: MANDEL_TEXT,
      items: [...ST_C1, ...ST_C2],
    }),
    partStep({
      title: '4d Erwartungswert',
      kicker: 'Aufgabe 4d · Stochastik · Zufallsgröße, Erwartungswert, faires Spiel',
      pic: <LosTabelle />,
      task: <>Ein Los kostet 1 €. 2 % der Lose sind Hauptgewinne (20 €), 10 % Kleingewinne (2 €), der Rest Nieten.</>,
      items: ST_D,
    }),
    {
      title: '4e Binomialverteilung',
      scored: true,
      gate: true,
      solution: (
        <div className="grid gap-3">
          <p>
            <Tex t="\mu=n\cdot p" />, <Tex t="\sigma=\sqrt{n\cdot p\cdot(1-p)}" />. Größeres <Tex t="n" />: Histogramm wandert nach rechts, wird breiter und flacher. <Tex t="p=0{,}5" />: symmetrisch.
          </p>
          <SolList items={[...ST_E1, ST_E2[1]]} />
        </div>
      ),
      render: (ctx) => (
        <div>
          <XKicker>Aufgabe 4e · Stochastik · Binomialverteilung</XKicker>
          <Auftrag>
            <Tex t="X" />: Anzahl der Gewinne bei <Tex t="n" /> Drehungen am Glücksrad, <Tex t="X\sim B(n;\,p)" />. Stelle <Tex t="n" />, <Tex t="p" /> und ein Intervall ein; rot markierte Balken werden aufsummiert.
          </Auftrag>
          <BinomExplorer ctx={ctx} />
          <div className="mt-5">
            <QuickSet ctx={ctx} items={[...ST_E1, ST_E2[1]]} />
          </div>
        </div>
      ),
    },

    /* ---------- Finale ---------- */
    {
      title: 'Finale',
      solution: <p>Merksätze laut vorlesen lassen. Hinweis: Die Must-know-Karten zur Stunde liegen ab jetzt in LearnSum. Frohe Weihnachten!</p>,
      render: (_ctx, { score, total }) => {
        const pct = total ? Math.round((score / total) * 100) : 0;
        return (
          <div className="text-center relative">
            <Snow />
            <XKicker>Frohe Weihnachten!</XKicker>
            <H>Teil A durchgerechnet</H>
            <div className="flex justify-center my-3">
              <SantaSumi size={92} expression="celebrate" hold />
            </div>
            <div className="text-5xl text-[var(--steel-dk)]">{score} / {total}</div>
            <div className="text-[var(--muted)] mt-1">{pct} % im ersten Versuch</div>
            <Card className="text-left mt-6 max-w-lg mx-auto">
              <div className="font-bold mb-2" style={{ color: RED }}>Das nehmen wir mit ins neue Jahr</div>
              <ul className="text-[var(--ink)] space-y-2 list-disc pl-5">
                <li>Extremum: <Tex t="f'(x)=0" /> und <Tex t="f''(x)\neq0" />. Wendepunkt: <Tex t="f''(x)=0" />. Fläche: <Tex t="F(b)-F(a)" />.</li>
                <li>Länge <Tex t="|\vec v|=\sqrt{v_1^2+v_2^2+v_3^2}" />, senkrecht ⇔ Skalarprodukt 0, Gerade in Ebene einsetzen → Schnittpunkt.</li>
                <li>„Mindestens einmal“ → Gegenereignis. Bedingt: <Tex t="P_B(A)=\tfrac{P(A\cap B)}{P(B)}" />.</li>
                <li>Binomial: <Tex t="\mu=np" />, <Tex t="\sigma=\sqrt{np(1-p)}" />.</li>
              </ul>
            </Card>
            <Explain>
              Hausaufgabe: Für welches <Tex t="a" /> hat der Hügel <Tex t="f_a" /> die Querschnittsfläche <Tex t="\tfrac{4}{3}" /> FE? (Tipp: <Tex t="\int_0^a x(x-a)^2\,dx=\tfrac{a^4}{12}" />)
            </Explain>
          </div>
        );
      },
    },
  ];
}
