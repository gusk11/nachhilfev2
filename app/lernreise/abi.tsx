'use client';

import { H, Tex, Explain, Card, MC } from './ui';
import type { StepDef } from './steps';
import { mcStep } from './expo';
import { QItem, QuickSet, SolList } from './expo-ui';
import { Auftrag, BinomExplorer, GOLD, GREEN, Gluecksrad, RED, SantaSumi, Snow, Tree, XKicker } from './abi-ui';

/* Stunde: Abi Teil A Stochastik (Grundkurs, hilfsmittelfrei) im Weihnachtsgewand, ca. 60 Min.
   Aufbau nach dem Muster der IQB-Pool-Aufgaben: 5 Multiple-Choice-Aufgaben, dann je eine Aufgabe
   zu den klassischen Themen (Pfadregeln, Vierfeldertafel, Zufallsgröße, Binomialverteilung),
   jeweils in kleine Schritte zerlegt. Karten dazu: content/learnsome/_pfade/abi-stochastik.json */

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

/* ================= Aufgabe 2: Glücksrad – Pfadregeln und Gegenereignis ================= */

const RAD_TEXT = <>Ein Glücksrad auf dem Weihnachtsmarkt hat vier gleich große Felder, eines davon ist ein Gewinnfeld (G). Die Drehungen sind unabhängig voneinander.</>;

const A2A: QItem[] = [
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

const A2C: QItem[] = [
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

/* ================= Aufgabe 3: Gebrannte Mandeln – Baumdiagramm und Vierfeldertafel ================= */

const MANDEL_TEXT = (
  <>
    40 % der Besucher am Mandelstand sind Kinder (<Tex t="K" />). Von den Kindern kaufen 75 % gebrannte Mandeln (<Tex t="M" />), von den Erwachsenen 50 %.
  </>
);

const A3A: QItem[] = [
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

const A3B: QItem[] = [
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

/* ================= Aufgabe 4: Losbude – Zufallsgröße und Erwartungswert ================= */

const A4: QItem[] = [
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

/* ================= Aufgabe 5: Binomialverteilung ================= */

const A5A: QItem[] = [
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

const A5C: QItem[] = [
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

/* ================= Schritte ================= */

export function buildAbiSteps(): StepDef[] {
  return [
    {
      title: 'Start',
      solution: (
        <div className="grid gap-2">
          <p>Ablauf (60 Min.): Aufgabe 1 Multiple Choice (10 Min.) · 2 Glücksrad (10) · 3 Mandeln (10) · 4 Losbude (8) · 5 Binomialverteilung mit Histogramm (15) · Finale.</p>
          <p>Hilfsmittelfrei wie im Teil A: kein Taschenrechner. Baumdiagramme an der Tafel mitzeichnen lassen. Die Must-know-Karten tauchen nach der Stunde in LearnSum auf.</p>
        </div>
      ),
      render: () => (
        <div className="text-center relative">
          <Snow />
          <XKicker>Abi-Training · Teil A · Stochastik · Grundkurs</XKicker>
          <div className="flex justify-center mt-8 mb-4">
            <SantaSumi size={104} expression="wink" follow />
          </div>
          <h1 className="text-4xl sm:text-5xl text-[var(--ink)] leading-tight">Stochastik unterm Weihnachtsbaum</h1>
          <p className="text-[var(--muted)] mt-4 text-lg max-w-xl mx-auto">
            Wir rechnen den Stochastik-Teil eines Abis Schritt für Schritt durch: erst fünf Multiple-Choice-Aufgaben, dann eine Aufgabe zu jedem wichtigen Thema.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-6 text-sm max-w-xl mx-auto text-left">
            {[
              ['1', 'Multiple Choice'],
              ['2', 'Glücksrad · Pfadregeln'],
              ['3', 'Mandeln · Vierfeldertafel'],
              ['4', 'Losbude · Erwartungswert'],
              ['5', 'Binomialverteilung'],
            ].map(([n, t]) => (
              <div key={n} className="rounded-xl border border-[var(--line)] bg-white p-3">
                <div className="text-xs font-semibold" style={{ color: RED }}>Aufgabe {n}</div>
                <div className="text-[var(--ink)] leading-snug">{t}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-sm text-[var(--muted)]">ca. 60 Minuten · ohne Taschenrechner · Punkte für richtige Antworten im ersten Versuch</div>
        </div>
      ),
    },

    /* ---------- Aufgabe 1: Multiple Choice ---------- */
    xmc({
      title: '1.1 Plätzchendose',
      kicker: 'Aufgabe 1.1 · Ziehen ohne Zurücklegen · 1 BE',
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
    xmc({
      title: '1.2 Weihnachtswürfel',
      kicker: 'Aufgabe 1.2 · Gegenereignis · 1 BE',
      question: (
        <>
          Beim Schrottwichteln wird ein Würfel zweimal geworfen. Mit welcher Wahrscheinlichkeit fällt <b>mindestens eine Sechs</b>?
        </>
      ),
      options: ['1/36', '1/3', '11/36', '10/36'],
      correct: 2,
      explain: (
        <>
          Gegenereignis „keine Sechs“: <Tex t="1-\left(\tfrac56\right)^2=1-\tfrac{25}{36}=\tfrac{11}{36}" />. <Tex t="\tfrac13=\tfrac16+\tfrac16" /> zählt den Fall „zwei Sechsen“ doppelt.
        </>
      ),
    }),
    xmc({
      title: '1.3 Erwartungswert',
      kicker: 'Aufgabe 1.3 · Zufallsgröße · 1 BE',
      question: (
        <>
          Die Anzahl <Tex t="X" /> der Geschenke, die ein Kind am Nikolaus im Stiefel findet, ist so verteilt: <Tex t="P(X=0)=0{,}5" />, <Tex t="P(X=1)=0{,}3" />, <Tex t="P(X=2)=0{,}2" />. Welchen Erwartungswert hat <Tex t="X" />?
        </>
      ),
      options: ['0,7', '1', '1,5', '0,5'],
      correct: 0,
      explain: (
        <>
          <Tex t="E(X)=0\cdot0{,}5+1\cdot0{,}3+2\cdot0{,}2=0{,}7" />. Der Erwartungswert muss kein möglicher Wert von <Tex t="X" /> sein.
        </>
      ),
    }),
    xmc({
      title: '1.4 Binomial?',
      kicker: 'Aufgabe 1.4 · Bernoulli-Kette · 1 BE',
      question: <>Welcher Vorgang lässt sich mit einer Binomialverteilung beschreiben?</>,
      options: [
        'Aus der Plätzchendose (4 Zimtsterne, 6 Kipferl) werden 3 Plätzchen ohne Zurücklegen gezogen; X = Anzahl Zimtsterne',
        'Das Glücksrad wird 10-mal gedreht; X = Anzahl der Gewinne',
        'Man dreht das Glücksrad so lange, bis zum ersten Mal Gewinn kommt; X = Anzahl der Drehungen',
        'X = Temperatur des Glühweins nach 10 Minuten',
      ],
      correct: 1,
      explain: (
        <>
          Binomial braucht: <b>feste Anzahl</b> <Tex t="n" /> von Versuchen, nur <b>Treffer/Niete</b>, <b>gleiches</b> <Tex t="p" /> bei jedem Versuch (unabhängig). Ohne Zurücklegen ändert sich <Tex t="p" />, „bis zum ersten Gewinn“ hat kein festes <Tex t="n" />.
        </>
      ),
    }),
    xmc({
      title: '1.5 Symmetrie',
      kicker: 'Aufgabe 1.5 · Binomialverteilung · 1 BE',
      question: (
        <>
          <Tex t="X\sim B(10;\,0{,}5)" />. Welche Aussage ist <b>wahr</b>?
        </>
      ),
      options: ['P(X ≤ 4) = P(X ≥ 6)', 'P(X ≤ 4) = P(X ≥ 5)', 'P(X = 5) = 0,5', 'P(X ≤ 5) = 0,5'],
      correct: 0,
      explain: (
        <>
          Bei <Tex t="p=0{,}5" /> ist das Histogramm symmetrisch zu <Tex t="\mu=5" />. Links von 5 liegen 0 bis 4, rechts 6 bis 10. <Tex t="P(X=5)=\binom{10}5\cdot0{,}5^{10}\approx0{,}25" />, also nicht 0,5.
        </>
      ),
    }),
    {
      title: 'Zwischenstand',
      solution: <p>Kurz besprechen, welche MC-Aufgabe am längsten gedauert hat. Im echten Abi: ca. 2 Minuten pro MC-Aufgabe.</p>,
      render: (_ctx, { score }) => (
        <div className="text-center relative">
          <Snow />
          <XKicker>Aufgabe 1 geschafft</XKicker>
          <div className="flex justify-center my-3">
            <SantaSumi size={84} expression="joy" />
          </div>
          <H>Multiple Choice erledigt</H>
          <div className="text-5xl text-[var(--steel-dk)] my-3">{score} / 5</div>
          <p className="text-[var(--muted)] max-w-md mx-auto">Jetzt geht es auf den Weihnachtsmarkt: Glücksrad, Mandelstand, Losbude.</p>
        </div>
      ),
    },

    /* ---------- Aufgabe 2: Glücksrad ---------- */
    partStep({
      title: '2a Pfadregeln',
      kicker: 'Aufgabe 2a · Baumdiagramm und Pfadregeln',
      pic: <Gluecksrad size={150} />,
      task: RAD_TEXT,
      items: A2A,
    }),
    xmc({
      title: '2b Mindestens einmal',
      kicker: 'Aufgabe 2b · Term aufstellen',
      question: (
        <>
          Das Rad wird <Tex t="n" />-mal gedreht. Welcher Term gibt die Wahrscheinlichkeit für <b>mindestens einen</b> Gewinn an?
        </>
      ),
      options: ['(1/4)ⁿ', '1 − (1/4)ⁿ', '1 − (3/4)ⁿ', 'n · 1/4'],
      correct: 2,
      explain: (
        <>
          Gegenereignis „kein Gewinn“ hat <Tex t="\left(\tfrac34\right)^n" />. Also <Tex t="P=1-\left(\tfrac34\right)^n" />. <Tex t="n\cdot\tfrac14" /> kann für große <Tex t="n" /> sogar über 1 liegen.
        </>
      ),
    }),
    partStep({
      title: '2c Wie oft drehen?',
      kicker: 'Aufgabe 2c · „Mindestens“-Aufgabe',
      items: A2C,
    }),

    /* ---------- Aufgabe 3: Mandeln ---------- */
    partStep({
      title: '3a Baumdiagramm',
      kicker: 'Aufgabe 3a · Baumdiagramm',
      pic: <MandelBaum />,
      task: MANDEL_TEXT,
      items: A3A,
    }),
    partStep({
      title: '3b Vierfeldertafel',
      kicker: 'Aufgabe 3b · Vierfeldertafel und bedingte Wahrscheinlichkeit',
      pic: <Vierfelder />,
      task: <>Die Angaben aus 3a als Vierfeldertafel. Fülle die fehlenden Felder und berechne die bedingte Wahrscheinlichkeit.</>,
      items: A3B,
    }),
    xmc({
      title: '3c Unabhängig?',
      kicker: 'Aufgabe 3c · Stochastische Unabhängigkeit',
      question: (
        <>
          Sind die Ereignisse <Tex t="K" /> („Kind“) und <Tex t="M" /> („kauft Mandeln“) stochastisch unabhängig?
        </>
      ),
      options: ['Ja, weil P(K ∩ M) = P(K) · P(M)', 'Nein, weil P(K ∩ M) = 0,3, aber P(K) · P(M) = 0,24', 'Ja, weil jeder Besucher frei entscheidet', 'Nein, weil P(M) größer als 0,5 ist'],
      correct: 1,
      explain: (
        <>
          <Tex t="P(K)\cdot P(M)=0{,}4\cdot0{,}6=0{,}24\neq0{,}3=P(K\cap M)" />. Kinder kaufen häufiger Mandeln als Erwachsene, also abhängig.
        </>
      ),
    }),

    /* ---------- Aufgabe 4: Losbude ---------- */
    partStep({
      title: '4 Losbude',
      kicker: 'Aufgabe 4 · Zufallsgröße, Erwartungswert, faires Spiel',
      pic: <LosTabelle />,
      task: <>Ein Los kostet 1 €. 2 % der Lose sind Hauptgewinne (20 €), 10 % Kleingewinne (2 €), der Rest Nieten.</>,
      items: A4,
    }),

    /* ---------- Aufgabe 5: Binomialverteilung ---------- */
    {
      title: '5a Histogramm',
      scored: true,
      gate: true,
      solution: (
        <div className="grid gap-3">
          <p>
            <Tex t="\mu=n\cdot p" />, <Tex t="\sigma=\sqrt{n\cdot p\cdot(1-p)}" />. Größeres <Tex t="n" />: Histogramm wandert nach rechts, wird breiter und flacher. <Tex t="p=0{,}5" />: symmetrisch. <Tex t="p<0{,}5" />: linkslastig (Maximum links).
          </p>
          <SolList items={A5A} />
        </div>
      ),
      render: (ctx) => (
        <div>
          <XKicker>Aufgabe 5a · Visualisieren · Binomialverteilung</XKicker>
          <H>Wie n und p das Histogramm verändern</H>
          <p className="text-[var(--muted)] mb-3">
            Stelle <Tex t="n" />, <Tex t="p" /> und ein Intervall frei ein. Rot markierte Balken werden aufsummiert.
          </p>
          <BinomExplorer ctx={ctx} />
          <div className="mt-5">
            <QuickSet ctx={ctx} items={A5A} />
          </div>
        </div>
      ),
    },
    xmc({
      title: '5b Einfluss von n',
      kicker: 'Aufgabe 5b · Parameter deuten',
      question: (
        <>
          <Tex t="p" /> bleibt gleich, <Tex t="n" /> wird größer. Was passiert mit dem Histogramm? (Probier es auf der vorigen Seite aus.)
        </>
      ),
      options: ['Es wird schmaler und höher', 'Es wandert nach rechts und wird breiter und flacher', 'Es bleibt gleich, nur die Achse wird länger', 'Es wird symmetrisch'],
      correct: 1,
      explain: (
        <>
          <Tex t="\mu=np" /> wächst, also wandert das Maximum nach rechts. <Tex t="\sigma=\sqrt{np(1-p)}" /> wächst auch: Die Wahrscheinlichkeit verteilt sich auf mehr Balken, jeder einzelne wird niedriger.
        </>
      ),
    }),
    partStep({
      title: '5c Bernoulli-Formel',
      kicker: 'Aufgabe 5c · Rechnen ohne Taschenrechner',
      task: (
        <>
          <Tex t="P(X=k)=\binom nk\cdot p^k\cdot(1-p)^{n-k}" />
        </>
      ),
      items: A5C,
    }),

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
            <H>Stochastik-Teil durchgerechnet</H>
            <div className="flex justify-center my-3">
              <SantaSumi size={92} expression="celebrate" hold />
            </div>
            <div className="text-5xl text-[var(--steel-dk)]">{score} / {total}</div>
            <div className="text-[var(--muted)] mt-1">{pct} % im ersten Versuch</div>
            <Card className="text-left mt-6 max-w-lg mx-auto">
              <div className="font-bold mb-2" style={{ color: RED }}>Das nehmen wir mit ins neue Jahr</div>
              <ul className="text-[var(--ink)] space-y-2 list-disc pl-5">
                <li>Pfadregeln: entlang multiplizieren, Pfade addieren. „Mindestens einmal“ → <Tex t="1-P(\text{keinmal})" />.</li>
                <li>Bedingt: <Tex t="P_B(A)=\tfrac{P(A\cap B)}{P(B)}" />. Unabhängig ⇔ <Tex t="P(A\cap B)=P(A)\cdot P(B)" />.</li>
                <li><Tex t="E(X)=\sum x_i\cdot P(X=x_i)" />, fair ⇔ <Tex t="E(\text{Gewinn})=0" />.</li>
                <li>Binomial: <Tex t="P(X=k)=\binom nk p^k(1-p)^{n-k}" />, <Tex t="\mu=np" />, <Tex t="\sigma=\sqrt{np(1-p)}" />.</li>
              </ul>
            </Card>
            <Explain>
              Hausaufgabe: Ein Glücksrad mit <Tex t="p=0{,}2" /> wird 25-mal gedreht. Berechne <Tex t="\mu" /> und <Tex t="\sigma" /> und prüfe mit dem Histogramm, wie wahrscheinlich ein Ergebnis im Bereich <Tex t="\mu\pm\sigma" /> ist.
            </Explain>
          </div>
        );
      },
    },
  ];
}
