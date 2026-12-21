'use client';

import { H, Kicker, MC, Tex, Explain, Card } from './ui';
import type { StepDef } from './steps';
import { FitGame, ParamExplorer, QItem, QuickSet, RuleCards, SolList, SparPlot, fmt, tn } from './expo-ui';
import { Mascot } from '@/app/components/Mascot';

/* Stunde: Exponentialfunktionen – vom Reel zum Zinseszins (60 Min.)
   Sachkontext: Ein Reel geht viral (Teil 1) und das Geld, das es einbringt, wächst auf dem Konto (Teil 2). */

const Q = ({ children }: { children: React.ReactNode }) => <p className="text-[var(--ink)] text-lg leading-snug">{children}</p>;
const S = ({ children }: { children: React.ReactNode }) => <div className="grid gap-1">{children}</div>;

/** MC-Schritt mit Lösung fürs Lehrerfenster */
export function mcStep(o: {
  title: string;
  kicker: string;
  question: React.ReactNode;
  options: string[];
  correct: number;
  explain: React.ReactNode;
  scored?: boolean;
}): StepDef {
  return {
    title: o.title,
    scored: o.scored ?? true,
    gate: true,
    solution: (
      <div>
        <p className="mb-2">
          <b>Richtig:</b> {o.options[o.correct]}
        </p>
        {o.explain}
      </div>
    ),
    render: (ctx) => (
      <div>
        <Kicker>{o.kicker}</Kicker>
        <MC ctx={ctx} question={o.question} options={o.options} correct={o.correct} explain={o.explain} />
      </div>
    ),
  };
}

/** Rechenschritt mit Lösungswegen */
export function calcStep(o: { title: string; kicker: string; intro?: React.ReactNode; items: QItem[]; scored?: boolean }): StepDef {
  return {
    title: o.title,
    scored: o.scored ?? true,
    gate: true,
    solution: <SolList items={o.items} />,
    render: (ctx) => (
      <div>
        <Kicker>{o.kicker}</Kicker>
        {o.intro && <div className="mb-4">{o.intro}</div>}
        <QuickSet ctx={ctx} items={o.items} />
      </div>
    ),
  };
}

/* ---------- Aufgaben ---------- */

const RULES = [
  { name: 'Gleiche Basis multiplizieren', tex: 'a^m\\cdot a^n=a^{m+n}', example: '2^3\\cdot 2^4=2^7' },
  { name: 'Gleiche Basis dividieren', tex: '\\dfrac{a^m}{a^n}=a^{m-n}', example: '\\dfrac{3^5}{3^3}=3^2' },
  { name: 'Potenz einer Potenz', tex: '(a^m)^n=a^{m\\cdot n}', example: '(2^3)^2=2^6' },
  { name: 'Hoch null', tex: 'a^0=1', example: '5^0=1' },
  { name: 'Negativer Exponent', tex: 'a^{-n}=\\dfrac{1}{a^n}', example: '2^{-3}=\\dfrac18' },
  { name: 'Wurzel als Exponent', tex: 'a^{\\frac1n}=\\sqrt[n]{a}', example: '9^{\\frac12}=\\sqrt9=3' },
];

const REGELN: QItem[] = [
  { q: <Tex t="2^3\cdot 2^4=\ ?" />, answer: 128, hint: 'Gleiche Basis: Exponenten addieren.', solution: <Tex t={`2^3\\cdot 2^4=2^{3+4}=2^7=128`} /> },
  { q: <Tex t="\dfrac{3^5}{3^3}=\ ?" />, answer: 9, hint: 'Gleiche Basis: Exponenten subtrahieren.', solution: <Tex t="\dfrac{3^5}{3^3}=3^{5-3}=3^2=9" /> },
  { q: <Tex t="(2^3)^2=\ ?" />, answer: 64, hint: 'Exponenten multiplizieren.', solution: <Tex t="(2^3)^2=2^{3\cdot 2}=2^6=64" /> },
  { q: <Tex t="5^0=\ ?" />, answer: 1, solution: <Tex t="5^0=1\quad(\text{jede Zahl}\neq 0\text{ hoch }0)" /> },
  { q: <Tex t="2^{-3}=\ ?\ (\text{als Dezimalzahl})" />, answer: 0.125, hint: 'Negativer Exponent: Kehrwert bilden.', solution: <Tex t="2^{-3}=\dfrac{1}{2^3}=\dfrac18=0{,}125" /> },
  { q: <Tex t="9^{\frac12}=\ ?" />, answer: 3, hint: 'Hoch ein halb ist die Quadratwurzel.', solution: <Tex t="9^{\frac12}=\sqrt9=3" /> },
];

const REEL_TAGE: QItem[] = [
  { q: <>Tag 1: Wie viele Views hat das Reel?</>, answer: 2, solution: <Tex t="2^1=2" /> },
  { q: <>Tag 4: Wie viele Views?</>, answer: 16, solution: <Tex t="2^4=2\cdot2\cdot2\cdot2=16" /> },
  { q: <>Tag 10: Wie viele Views?</>, answer: 1024, solution: <Tex t="2^{10}=1\,024" /> },
  { q: <>Ab welchem Tag sind es mehr als 1 000 Views?</>, answer: 10, hint: 'Probiere Tag 9 und Tag 10.', solution: <Tex t="2^9=512<1\,000<2^{10}=1\,024\ \Rightarrow\ \text{Tag }10" /> },
];

const LIN_EXP: QItem[] = [
  { q: <>Reel A startet bei 100 Views und bekommt <b>jeden Tag 100 dazu</b>. Views nach 10 Tagen?</>, answer: 1100, solution: <Tex t="100+10\cdot100=1\,100" /> },
  { q: <>Reel B startet bei 100 Views und <b>verdoppelt sich jeden Tag</b>. Views nach 10 Tagen?</>, answer: 102400, solution: <Tex t="100\cdot2^{10}=100\cdot1\,024=102\,400" /> },
];

const ABLESEN: QItem[] = [
  { q: <>Gegeben: <Tex t="f(x)=250\cdot1{,}4^{x}" />. Wie groß ist der Startwert <Tex t="a" />?</>, answer: 250, solution: <Tex t="a=250\quad(\text{Zahl vor der Potenz})" /> },
  { q: <>Und der Wachstumsfaktor <Tex t="b" />?</>, answer: 1.4, solution: <Tex t="b=1{,}4\quad(\text{Basis der Potenz})" /> },
  { q: <>Wie viele Views sind es am Tag 2?</>, answer: 250 * 1.4 ** 2, solution: <Tex t={`f(2)=250\\cdot1{,}4^2=250\\cdot1{,}96=${tn(250 * 1.96)}`} /> },
];

const A_PARAM: QItem[] = [
  { q: <><Tex t="f(x)=3\cdot2^x" />: Bei welchem <Tex t="y" />-Wert schneidet der Graph die y-Achse? (<Tex t="f(0)" />)</>, answer: 3, hint: 'Setze x = 0 ein. Was ist 2⁰?', solution: <Tex t="f(0)=3\cdot2^0=3\cdot1=3" /> },
  { q: <><Tex t="f(1)=\ ?" /></>, answer: 6, solution: <Tex t="f(1)=3\cdot2^1=6" /> },
  { q: <><Tex t="f(2)=\ ?" /></>, answer: 12, solution: <Tex t="f(2)=3\cdot2^2=3\cdot4=12" /> },
];

const AUS_WERTEN: QItem[] = [
  { q: <>Ein Reel hat am Tag 0 genau 400 Views, am Tag 1 genau 520. Wachstumsfaktor <Tex t="b" />?</>, answer: 1.3, hint: 'Teile den neuen Wert durch den alten.', solution: <Tex t="b=\dfrac{520}{400}=1{,}3" /> },
  { q: <>Views am Tag 2?</>, answer: 676, solution: <Tex t="520\cdot1{,}3=676" /> },
  { q: <>Views am Tag 3? (auf ganze Views gerundet)</>, answer: 878.8, tol: 0.002, solution: <Tex t="676\cdot1{,}3=878{,}8\approx879" /> },
  { q: <>Um wie viel Prozent wächst das Reel pro Tag?</>, answer: 30, unit: '%', hint: '1,3 = 1 + ?', solution: <Tex t="b=1{,}3=1+0{,}30\ \Rightarrow\ 30\,\%" /> },
];

const ZERFALL: QItem[] = [
  { q: <>Ein Reel hat 1 000 Views und <b>verliert täglich 20 %</b>. Welcher Faktor gehört dazu?</>, answer: 0.8, hint: '100 % − 20 % = ?', solution: <Tex t="100\%-20\%=80\%\ \Rightarrow\ b=0{,}8" /> },
  { q: <>Views nach Tag 1?</>, answer: 800, solution: <Tex t="1\,000\cdot0{,}8=800" /> },
  { q: <>Views nach Tag 3?</>, answer: 512, solution: <Tex t="1\,000\cdot0{,}8^3=1\,000\cdot0{,}512=512" /> },
  { q: <>Ab welchem Tag sind es weniger als 400?</>, answer: 5, hint: 'Rechne Tag 4 und Tag 5 aus.', solution: <Tex t="0{,}8^4\cdot1000=409{,}6\ge400,\ \ 0{,}8^5\cdot1000=327{,}7<400\ \Rightarrow\ \text{Tag }5" /> },
];

const FAKTOREN: QItem[] = [
  { q: <>Zinssatz 3 % → Wachstumsfaktor <Tex t="q" />?</>, answer: 1.03, hint: '1 + 3/100', solution: <Tex t="q=1+\dfrac{3}{100}=1{,}03" /> },
  { q: <>Zinssatz 7,5 % → <Tex t="q" />?</>, answer: 1.075, solution: <Tex t="q=1+0{,}075=1{,}075" /> },
  { q: <>Zinssatz 0,5 % → <Tex t="q" />?</>, answer: 1.005, solution: <Tex t="q=1+0{,}005=1{,}005" /> },
  { q: <>Zinssatz 12 % → <Tex t="q" />?</>, answer: 1.12, solution: <Tex t="q=1+0{,}12=1{,}12" /> },
  { q: <>Kapital sinkt um 4 % pro Jahr → <Tex t="q" />?</>, answer: 0.96, hint: 'Hier wird abgezogen: 1 − 0,04.', solution: <Tex t="q=1-0{,}04=0{,}96" /> },
  { q: <>Rückwärts: <Tex t="q=1{,}045" />. Welcher Zinssatz in Prozent?</>, answer: 4.5, unit: '%', solution: <Tex t="p=(1{,}045-1)\cdot100=4{,}5\,\%" /> },
];

const K0 = 2000;
const EIN_JAHR: QItem[] = [
  { q: <>Du legst 2 000 € zu 4 % an. Faktor <Tex t="q" />?</>, answer: 1.04, solution: <Tex t="q=1+0{,}04=1{,}04" /> },
  { q: <>Kapital nach 1 Jahr?</>, answer: K0 * 1.04, unit: '€', solution: <Tex t={`K_1=2000\\cdot1{,}04=${tn(K0 * 1.04)}`} /> },
  { q: <>Kapital nach 2 Jahren?</>, answer: K0 * 1.04 ** 2, unit: '€', hint: 'Das Kapital vom ersten Jahr verzinst sich wieder.', solution: <Tex t={`K_2=${tn(K0 * 1.04)}\\cdot1{,}04=${tn(K0 * 1.04 ** 2)}`} /> },
  { q: <>Kapital nach 3 Jahren?</>, answer: K0 * 1.04 ** 3, unit: '€', solution: <Tex t={`K_3=${tn(K0 * 1.04 ** 2)}\\cdot1{,}04=${tn(K0 * 1.04 ** 3)}`} /> },
];

const FORMEL: QItem[] = [
  { q: <><Tex t="1\,500\,€" />, 3 %, 10 Jahre: Kapital am Ende?</>, answer: 1500 * 1.03 ** 10, unit: '€', hint: 'K = K₀ · qⁿ mit q = 1,03 und n = 10.', solution: <Tex t={`K_{10}=1500\\cdot1{,}03^{10}=1500\\cdot${tn(1.03 ** 10, 4)}=${tn(1500 * 1.03 ** 10)}`} /> },
  { q: <><Tex t="800\,€" />, 2,5 %, 20 Jahre: Kapital am Ende?</>, answer: 800 * 1.025 ** 20, unit: '€', solution: <Tex t={`K_{20}=800\\cdot1{,}025^{20}=800\\cdot${tn(1.025 ** 20, 4)}=${tn(800 * 1.025 ** 20)}`} /> },
  { q: <>Sinkflug: <Tex t="3\,000\,€" /> verlieren 2 % pro Jahr an Wert. Wert nach 5 Jahren?</>, answer: 3000 * 0.98 ** 5, unit: '€', hint: 'q = 0,98', solution: <Tex t={`3000\\cdot0{,}98^{5}=3000\\cdot${tn(0.98 ** 5, 4)}=${tn(3000 * 0.98 ** 5)}`} /> },
];

const VERGLEICH: QItem[] = [
  { q: <><Tex t="1\,000\,€" />, 5 %, 20 Jahre mit Zinseszins: Kapital?</>, answer: 1000 * 1.05 ** 20, unit: '€', solution: <Tex t={`1000\\cdot1{,}05^{20}=${tn(1000 * 1.05 ** 20)}`} /> },
  { q: <>Gleiche Anlage, aber nur einfache Zinsen (jedes Jahr 50 € dazu): Kapital?</>, answer: 2000, unit: '€', hint: '5 % von 1 000 € sind 50 €.', solution: <Tex t="1000+20\cdot50=2\,000" /> },
  { q: <>Wie viel mehr bringt der Zinseszins?</>, answer: 1000 * 1.05 ** 20 - 2000, unit: '€', solution: <Tex t={`${tn(1000 * 1.05 ** 20)}-2000=${tn(1000 * 1.05 ** 20 - 2000)}`} /> },
];

const RUECKWAERTS: QItem[] = [
  { q: <>Du willst in 10 Jahren <b>5 000 €</b> haben (4 % Zinsen). Wie groß ist <Tex t="1{,}04^{10}" />?</>, answer: 1.04 ** 10, tol: 0.002, hint: 'Taschenrechner: 1,04 ^ 10', solution: <Tex t={`1{,}04^{10}=${tn(1.04 ** 10, 4)}`} /> },
  { q: <>Wie viel musst du heute anlegen (<Tex t="K_0" />)?</>, answer: 5000 / 1.04 ** 10, unit: '€', hint: 'Löse K = K₀ · q¹⁰ nach K₀ auf: durch q¹⁰ teilen.', solution: <Tex t={`K_0=\\dfrac{5000}{1{,}04^{10}}=\\dfrac{5000}{${tn(1.04 ** 10, 4)}}=${tn(5000 / 1.04 ** 10)}`} /> },
];

const DAUER: QItem[] = [
  { q: <><Tex t="1\,000\,€" /> bei 6 %: Wie viel sind es nach 10 Jahren?</>, answer: 1000 * 1.06 ** 10, unit: '€', solution: <Tex t={`1000\\cdot1{,}06^{10}=${tn(1000 * 1.06 ** 10)}`} /> },
  { q: <>Nach wie vielen Jahren hat sich das Kapital verdoppelt (≥ 2 000 €)? Probiere 11 und 12.</>, answer: 12, hint: 'Rechne 1,06¹¹ und 1,06¹².', solution: <Tex t={`1{,}06^{11}=${tn(1.06 ** 11, 3)}<2,\\quad 1{,}06^{12}=${tn(1.06 ** 12, 3)}\\ge2\\ \\Rightarrow\\ 12\\text{ Jahre}`} /> },
  { q: <>Faustregel „72 : Zinssatz“. Was ergibt 72 : 6?</>, answer: 12, solution: <Tex t="72:6=12\quad\text{(passt!)}" /> },
];

/* ---------- Schritte ---------- */

export function buildExpoSteps(): StepDef[] {
  return [
    {
      title: 'Start',
      solution: <p>Einstieg: Kurz fragen, wer schon mal ein viral gegangenes Video gesehen hat. Dann Ablauf nennen: Potenzen → Funktion → Parameter → Zinseszins.</p>,
      render: () => (
        <div className="text-center">
          <Kicker>Mathe · Exponentialfunktionen</Kicker>
          <div className="flex justify-center my-4">
            <Mascot size={96} expression="curious" follow />
          </div>
          <h1 className="text-4xl sm:text-5xl text-[var(--ink)] leading-tight">Dein Reel geht viral</h1>
          <p className="text-[var(--muted)] mt-4 text-lg max-w-xl mx-auto">
            Ein Video wird jeden Tag öfter angesehen. Daran lernen wir, wie Exponentialfunktionen funktionieren – und am Ende, warum Geld auf dem Konto genauso wächst.
          </p>
          <div className="mt-6 text-sm text-[var(--muted)]">ca. 60 Minuten · viele kleine Aufgaben · Punkte für richtige Antworten im ersten Versuch</div>
        </div>
      ),
    },
    mcStep({
      title: 'Schätzfrage',
      kicker: 'Warm-up',
      question: (
        <>
          Dein Reel hat am Tag 0 genau <b>1 View</b>. Jeden Tag <b>verdoppelt</b> sich die Zahl. Wie viele Views sind es nach 30 Tagen?
        </>
      ),
      options: ['ca. 60', 'ca. 1 000', 'ca. 1 Million', 'ca. 1 Milliarde'],
      correct: 3,
      explain: (
        <>
          <Tex t="2^{30}=1\,073\,741\,824" />, also über eine Milliarde. Jede Verdopplung wirkt auf das, was schon da ist – das macht exponentielles Wachstum so schnell.
        </>
      ),
    }),
    {
      title: 'Potenzregeln',
      solution: (
        <S>
          {RULES.map((r) => (
            <div key={r.name}>
              <Tex t={r.tex} /> <span className="text-[var(--muted)]">·</span> <Tex t={r.example} />
            </div>
          ))}
        </S>
      ),
      render: (ctx) => (
        <div>
          <Kicker>Wiederholung · Exponenten</Kicker>
          <H>Die 6 Regeln, die wir gleich brauchen</H>
          <p className="text-[var(--muted)] mb-4">Tippe jede Karte an und lies das Beispiel. Danach üben wir sie.</p>
          <RuleCards ctx={ctx} rules={RULES} />
        </div>
      ),
    },
    calcStep({ title: 'Regeln üben', kicker: 'Aufgabe · Potenzen', intro: <Q>Rechne ohne Taschenrechner. Unter jeder Antwort siehst du den Lösungsweg.</Q>, items: REGELN }),
    mcStep({
      title: 'Regel anwenden',
      kicker: 'Verständnis',
      question: (
        <>
          Welcher Term ist gleich <Tex t="2^{x+3}" />?
        </>
      ),
      options: ['2^x + 8', '8 · 2^x', '2^x + 3', '6^x'],
      correct: 1,
      explain: (
        <>
          <Tex t="2^{x+3}=2^x\cdot2^3=8\cdot2^x" />. Eine Summe im Exponenten wird zum Produkt. Das ist die erste Regel von eben, rückwärts gelesen.
        </>
      ),
    }),
    calcStep({ title: 'Reel Tag für Tag', kicker: 'Aufgabe · Reel verdoppelt sich', intro: <Q>Start: 1 View. Jeden Tag verdoppelt sich die Zahl.</Q>, items: REEL_TAGE }),
    mcStep({
      title: 'Die Funktion dazu',
      kicker: 'Von der Tabelle zur Funktion',
      question: (
        <>
          Welche Gleichung gibt die Views <Tex t="y" /> am Tag <Tex t="x" /> an (Start 1, Verdopplung)?
        </>
      ),
      options: ['y = 2x', 'y = x²', 'y = 2^x', 'y = x + 2'],
      correct: 2,
      explain: (
        <>
          <Tex t="y=2^x" />: Die <b>Variable steht im Exponenten</b>. Bei <Tex t="2x" /> käme nur 2 pro Tag dazu, bei <Tex t="x^2" /> würde die Basis wachsen. Wächst eine Größe um einen <b>festen Faktor</b>, steckt <Tex t="x" /> im Exponenten.
        </>
      ),
    }),
    calcStep({ title: 'Linear gegen exponentiell', kicker: 'Aufgabe · Zwei Reels im Vergleich', items: LIN_EXP }),
    {
      title: 'Die Funktion f(x) = a · b^x',
      solution: (
        <p>
          <Tex t="f(x)=a\cdot b^x" />: <Tex t="a" /> Startwert (Schnittpunkt mit der y-Achse bei <Tex t="x=0" />), <Tex t="b" /> Wachstumsfaktor. Am Reel: <Tex t="a=1,\ b=2" />.
        </p>
      ),
      render: () => (
        <div>
          <Kicker>Merksatz</Kicker>
          <H>Exponentialfunktion</H>
          <div className="text-center text-2xl my-4">
            <Tex block t="f(x)=a\cdot b^{x}" />
          </div>
          <div className="grid gap-2">
            <div className="rounded-xl border border-[var(--line)] p-3"><Tex t="a" /> = <b>Startwert</b> (Views am Tag 0)</div>
            <div className="rounded-xl border border-[var(--line)] p-3"><Tex t="b" /> = <b>Wachstumsfaktor</b> (mal wie viel pro Tag?)</div>
            <div className="rounded-xl border border-[var(--line)] p-3"><Tex t="x" /> = Zeit (Tage)</div>
          </div>
          <Explain>
            Unser Reel: <Tex t="a=1" />, <Tex t="b=2" />, also <Tex t="f(x)=1\cdot2^x" />.
          </Explain>
        </div>
      ),
    },
    calcStep({ title: 'a und b ablesen', kicker: 'Aufgabe · Parameter erkennen', items: ABLESEN }),
    {
      title: 'Entdecke: der Faktor b',
      solution: (
        <p>
          <b>b &gt; 1:</b> Wachstum (steigt). <b>b = 1:</b> konstant (waagerechte Gerade). <b>0 &lt; b &lt; 1:</b> Zerfall (fällt, nähert sich der x-Achse). Alle Graphen gehen durch <Tex t="(0\,|\,a)" />.
        </p>
      ),
      render: (ctx) => (
        <div>
          <Kicker>Ausprobieren</Kicker>
          <H>Was macht b?</H>
          <p className="text-[var(--muted)] mb-3">Schiebe <Tex t="b" /> und beobachte den Graphen. Teste unter 1, genau 1 und über 1. Wie ändert sich die Tabelle?</p>
          <ParamExplorer ctx={ctx} vary="b" a0={1} b0={2} id="eb" />
        </div>
      ),
    },
    mcStep({
      title: 'b = 1',
      kicker: 'Beobachtung',
      question: <>Wie sieht der Graph von <Tex t="f(x)=3\cdot1^x" /> aus?</>,
      options: ['Er steigt steil an', 'Er fällt ab', 'Waagerechte Gerade bei y = 3', 'Eine Parabel'],
      correct: 2,
      explain: <><Tex t="1^x=1" /> für jedes <Tex t="x" />, also <Tex t="f(x)=3\cdot1=3" />. Kein Wachstum, kein Zerfall.</>,
    }),
    mcStep({
      title: 'Zerfall',
      kicker: 'Beobachtung',
      question: <>Das Reel verliert jeden Tag Views. Welche Aussage über <Tex t="b" /> stimmt?</>,
      options: ['b > 1', 'b = 0', '0 < b < 1', 'b < 0'],
      correct: 2,
      explain: <>Jeden Tag bleibt nur ein Anteil übrig, z. B. <Tex t="b=0{,}8" /> (80 % bleiben). Der Graph fällt und nähert sich der x-Achse, erreicht sie aber nie. <Tex t="b<0" /> gibt es bei Exponentialfunktionen nicht.</>,
    }),
    {
      title: 'Entdecke: der Startwert a',
      scored: true,
      gate: true,
      solution: <SolList items={A_PARAM} />,
      render: (ctx) => (
        <div>
          <Kicker>Ausprobieren · Aufgabe</Kicker>
          <H>Was macht a?</H>
          <p className="text-[var(--muted)] mb-3">Schiebe <Tex t="a" />. Was bleibt gleich, was ändert sich?</p>
          <ParamExplorer ctx={ctx} vary="a" a0={1} b0={1.5} id="ea" />
          <div className="mt-5">
            <QuickSet ctx={ctx} items={A_PARAM} />
          </div>
        </div>
      ),
    },
    {
      title: 'Finde die Funktion 1',
      scored: true,
      gate: true,
      solution: (
        <p>
          Punkte <Tex t="(0|2),\,(1|6),\,(2|18)" />: <Tex t="a=f(0)=2" />, <Tex t="b=6:2=3" />. Also <Tex t="f(x)=2\cdot3^x" />.
        </p>
      ),
      render: (ctx) => (
        <div>
          <Kicker>Spiel · Wachstum</Kicker>
          <H>Lege den Graphen durch die Punkte</H>
          <p className="text-[var(--muted)] mb-3">Stelle <Tex t="a" /> und <Tex t="b" /> so ein, dass der Graph durch alle roten Punkte läuft. Tipp: Beginne mit dem Punkt auf der y-Achse.</p>
          <FitGame ctx={ctx} a={2} b={3} id="f1" />
        </div>
      ),
    },
    {
      title: 'Finde die Funktion 2',
      scored: true,
      gate: true,
      solution: (
        <p>
          Punkte <Tex t="(0|8),\,(1|4),\,(2|2)" />: <Tex t="a=8" />, <Tex t="b=4:8=0{,}5" />. Also <Tex t="f(x)=8\cdot0{,}5^x" /> (Zerfall).
        </p>
      ),
      render: (ctx) => (
        <div>
          <Kicker>Spiel · Zerfall</Kicker>
          <H>Und jetzt fallend</H>
          <p className="text-[var(--muted)] mb-3">Diesmal sinken die Werte. Was muss dann für <Tex t="b" /> gelten?</p>
          <FitGame ctx={ctx} a={8} b={0.5} id="f2" />
        </div>
      ),
    },
    calcStep({ title: 'b aus zwei Werten', kicker: 'Aufgabe · Faktor berechnen', intro: <Q>So findest du <Tex t="b" /> ohne Raten: neuer Wert geteilt durch alter Wert.</Q>, items: AUS_WERTEN }),
    calcStep({ title: 'Zerfall rechnen', kicker: 'Aufgabe · Das Reel verliert Views', items: ZERFALL }),
    {
      title: 'Kurze Pause',
      solution: <p>Bei Bedarf hier eine Mini-Pause von 2 Minuten. Mit dem Pause-Knopf oben kann die Stunde für alle angehalten werden.</p>,
      render: (_ctx, { score, total }) => (
        <div className="text-center">
          <Kicker>Zwischenstand</Kicker>
          <H>Halbzeit</H>
          <div className="text-5xl text-[var(--steel-dk)] my-3">{score} / {total}</div>
          <p className="text-[var(--muted)] max-w-md mx-auto">
            Das Reel-Wissen sitzt. Gleich nehmen wir dasselbe für Geld: Das Reel hat 2 000 € Werbeeinnahmen gebracht, die aufs Konto kommen.
          </p>
        </div>
      ),
    },
    mcStep({
      title: 'Die Falle mit der 1',
      kicker: 'Finanzen · Zinsen',
      question: (
        <>
          Dein Reel hat <b>2 000 €</b> eingebracht. Die Bank gibt <b>5 % Zinsen pro Jahr</b>. Mit welchem Faktor <Tex t="q" /> multiplizierst du das Kapital pro Jahr?
        </>
      ),
      options: ['0,05', '1,05', '5', '1,5'],
      correct: 1,
      explain: (
        <>
          Du behältst das Kapital (100 %) <b>und</b> bekommst 5 % dazu: <Tex t="100\%+5\%=105\%=1{,}05" />. Mit 0,05 würdest du nur die Zinsen ausrechnen, nicht das neue Kapital.
        </>
      ),
    }),
    calcStep({ title: 'Faktor-Training', kicker: 'Aufgabe · Prozent ↔ Faktor', intro: <Q><Tex t="q=1+\dfrac{p}{100}" /> bei Zinsen, <Tex t="q=1-\dfrac{p}{100}" /> bei Verlust.</Q>, items: FAKTOREN }),
    calcStep({ title: 'Jahr für Jahr', kicker: 'Aufgabe · Kapital wächst', items: EIN_JAHR }),
    mcStep({
      title: 'Die Formel',
      kicker: 'Verallgemeinern',
      question: <>Welche Formel gibt das Kapital nach <Tex t="n" /> Jahren an (Startkapital <Tex t="K_0" />, Zinsfaktor <Tex t="q" />)?</>,
      options: ['K₀ + n · q', 'K₀ · n · q', 'K₀ · qⁿ', 'K₀ · (1 + n)'],
      correct: 2,
      explain: (
        <>
          Jedes Jahr kommt ein Faktor <Tex t="q" /> dazu: <Tex t="K_n=K_0\cdot q^{n}" />. Das ist unsere Funktion <Tex t="f(x)=a\cdot b^x" /> mit <Tex t="a=K_0" />, <Tex t="b=q" />, <Tex t="x=n" />.
        </>
      ),
    }),
    calcStep({ title: 'Mit der Formel rechnen', kicker: 'Aufgabe · Taschenrechner', intro: <Q><Tex t="K_n=K_0\cdot q^n" /></Q>, items: FORMEL }),
    {
      title: 'Zinseszins im Vergleich',
      scored: true,
      gate: true,
      solution: <SolList items={VERGLEICH} />,
      render: (ctx) => (
        <div>
          <Kicker>Ausprobieren · Aufgabe</Kicker>
          <H>Zinseszins gegen einfache Zinsen</H>
          <p className="text-[var(--muted)] mb-3">Spiele mit Startkapital, Zinssatz und Laufzeit. Wann wird der Unterschied groß?</p>
          <SparPlot ctx={ctx} id="v" />
          <div className="mt-5">
            <QuickSet ctx={ctx} items={VERGLEICH} />
          </div>
        </div>
      ),
    },
    mcStep({
      title: 'Startkapital verändern',
      kicker: 'Parameter im Sachkontext',
      question: <>Du legst <b>doppelt so viel</b> an (<Tex t="K_0" /> verdoppelt), der Zinssatz bleibt gleich. Was passiert mit dem Graphen?</>,
      options: ['Er wird steiler UND startet höher', 'Alle Werte sind doppelt so groß, der Faktor q bleibt', 'Er verschiebt sich nach rechts', 'Er wird zur Geraden'],
      correct: 1,
      explain: (
        <>
          <Tex t="2K_0\cdot q^n=2\cdot(K_0q^n)" />: Jeder Funktionswert verdoppelt sich, der Startpunkt liegt bei <Tex t="2K_0" />, das Wachstum <b>pro Jahr in Prozent</b> bleibt gleich.
        </>
      ),
    }),
    mcStep({
      title: 'Zinssatz verändern',
      kicker: 'Parameter im Sachkontext',
      question: <>Gleiches Startkapital, aber ein <b>höherer Zinssatz</b>. Was ändert sich am Graphen?</>,
      options: ['Der Startpunkt liegt höher', 'Der Startpunkt bleibt, der Graph wird steiler', 'Der Graph wird flacher', 'Nichts'],
      correct: 1,
      explain: <>Der Startpunkt <Tex t="(0\,|\,K_0)" /> hängt nur von <Tex t="K_0" /> ab. Ein größeres <Tex t="q" /> macht den Graphen steiler.</>,
    }),
    calcStep({ title: 'Wie viel muss ich anlegen?', kicker: 'Aufgabe · Rückwärts rechnen', intro: <Q>Gesucht ist jetzt das Startkapital <Tex t="K_0" />.</Q>, items: RUECKWAERTS }),
    calcStep({ title: 'Wann verdoppelt sich das Geld?', kicker: 'Aufgabe · Probieren', items: DAUER }),
    mcStep({
      title: 'Transfer',
      kicker: 'Abschlussfrage',
      question: <>Ein Konto hat 3 000 € und verliert durch Inflation 2 % Kaufkraft pro Jahr. Welche Funktion beschreibt die Kaufkraft nach <Tex t="x" /> Jahren?</>,
      options: ['3000 · 1,02^x', '3000 · 0,98^x', '3000 − 0,98x', '3000 · 0,02^x'],
      correct: 1,
      explain: <>Verlust von 2 % heißt: 98 % bleiben, <Tex t="b=0{,}98" />. Also <Tex t="f(x)=3000\cdot0{,}98^x" /> – ein Zerfall, wie bei unserem Reel.</>,
    }),
    {
      title: 'Finale',
      solution: <p>Zusammenfassung vorlesen lassen, Hausaufgabe nennen.</p>,
      render: (_ctx, { score, total }) => {
        const pct = total ? Math.round((score / total) * 100) : 0;
        return (
          <div className="text-center">
            <Kicker>Geschafft!</Kicker>
            <H>Vom Reel zum Zinseszins</H>
            <div className="flex justify-center my-3">
              <Mascot size={92} expression="celebrate" hold />
            </div>
            <div className="text-5xl text-[var(--steel-dk)]">{score} / {total}</div>
            <div className="text-[var(--muted)] mt-1">{pct} % im ersten Versuch</div>
            <Card className="text-left mt-6 max-w-lg mx-auto">
              <div className="text-[var(--steel-dk)] font-bold mb-2">Das nehmen wir mit</div>
              <ul className="text-[var(--ink)] space-y-2 list-disc pl-5">
                <li><Tex t="f(x)=a\cdot b^x" />: <Tex t="a" /> Startwert, <Tex t="b" /> Faktor pro Schritt.</li>
                <li><Tex t="b>1" /> Wachstum, <Tex t="0<b<1" /> Zerfall, <Tex t="b=1" /> konstant.</li>
                <li>Prozent in Faktor: <Tex t="q=1\pm\dfrac{p}{100}" /> – nie nur 0,05!</li>
                <li>Kapital: <Tex t="K_n=K_0\cdot q^n" />, rückwärts: <Tex t="K_0=K_n:q^n" />.</li>
              </ul>
            </Card>
            <p className="text-[var(--muted)] mt-6">Hausaufgabe: {fmt(1200)} € zu 3,5 % für 8 Jahre. Wie viel Kapital ist es am Ende?</p>
          </div>
        );
      },
    },
  ];
}
