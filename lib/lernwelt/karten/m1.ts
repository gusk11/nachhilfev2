import type { Karte } from './typen';

// Karteikarten Differentialrechnung. Eine Karte wird freigeschaltet, sobald ihre Station geschafft ist.
const t = String.raw;

const k = (id: string, station: string, vorne: string, hinten: string, lk?: boolean): Karte => ({ id: `m1-k${id}`, pfad: 'm1', station, vorne, hinten, ...(lk ? { lk } : {}) });

export const KARTEN_M1: Karte[] = [
  k('01', 'grenzwerte', t`$\lim\limits_{x \to \infty} \frac{1}{x} = \;?$`, t`$0$`),
  k('02', 'grenzwerte-brueche', t`Grenzwert für $x \to \infty$ bei gebrochenrationalen Funktionen mit gleichem Zählergrad und Nennergrad?`, 'Quotient der Leitkoeffizienten, z. B. $\\frac{3x^2 - 1}{x^2 + 2} \\to 3$'),
  k('03', 'grenzwerte', t`Was entscheidet über das Verhalten einer ganzrationalen Funktion für $x \to \pm\infty$?`, 'der Summand mit dem höchsten Exponenten (Grad und Vorzeichen des Leitkoeffizienten)'),
  k('04', 'stetigkeit', t`Wann ist $f$ an der Stelle $x_0$ stetig?`, t`Beide einseitigen Grenzwerte existieren und stimmen mit $f(x_0)$ überein.`),
  k('05', 'stetigkeit', t`Ist $f(x) = |x|$ bei $0$ differenzierbar?`, 'Nein. Stetig, aber mit Knick: Links ist die Steigung −1, rechts +1.', true),
  k('06', 'aenderungsraten', 'Mittlere Änderungsrate von f auf [a; b]?', t`$\frac{f(b) - f(a)}{b - a}$, die Steigung der Sekante`),
  k('07', 'aenderungsraten', t`Definition der Ableitung $f'(x_0)$?`, t`$f'(x_0) = \lim\limits_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$, die Steigung der Tangente`),
  k('08', 'aenderungsraten', 'Gleichung der Tangente an f an der Stelle x₀?', t`$t(x) = f'(x_0)\,(x - x_0) + f(x_0)$`),
  k('09', 'aenderungsraten', t`$s(t)$ ist der Weg. Was ist $s'(t)$?`, 'die momentane Geschwindigkeit'),
  k('10', 'ableitung-definition', t`h-Methode für $x^2$: Was ergibt $\frac{(x+h)^2 - x^2}{h}$?`, t`$2x + h \to 2x$ für $h \to 0$`),
  k('11', 'ableitung-definition', t`$(a^x)' = \;?$`, t`$\ln a \cdot a^x$`, true),
  k('12', 'ableitungsregeln', t`$(x^n)' = \;?$`, t`$n \cdot x^{n-1}$ (auch für rationale $n$)`),
  k('13', 'ableitungsregeln', t`$(\sqrt{x})' = \;?$`, t`$\frac{1}{2\sqrt{x}}$`),
  k('14', 'ableitungsregeln', t`$(e^x)' = \;?$ und $(\ln x)' = \;?$`, t`$e^x$ und $\frac{1}{x}$`),
  k('15', 'ableitungsregeln', t`$(\sin x)' = \;?$ und $(\cos x)' = \;?$`, t`$\cos x$ und $-\sin x$`),
  k('16', 'ableitungsregeln', 'Produktregel?', t`$(u \cdot v)' = u'v + uv'$`),
  k('17', 'ableitungsregeln', 'Kettenregel?', t`$\big(u(v(x))\big)' = u'(v(x)) \cdot v'(x)$: äußere mal innere Ableitung`),
  k('18', 'ableitungsregeln', t`$\big(e^{3x}\big)' = \;?$`, t`$3e^{3x}$`),
  k('19', 'ableitungsregeln', t`$\big(x \cdot e^x\big)' = \;?$`, t`$(1 + x)\,e^x$`),
  k('20', 'ableitung-rueckwaerts', t`Welche Funktionen haben die Ableitung $x^4$?`, t`$\frac{1}{5}x^5 + c$`),
  k('21', 'funktionsuntersuchung', 'Notwendige Bedingung für eine Extremstelle?', t`$f'(x_0) = 0$`),
  k('22', 'funktionsuntersuchung', 'Hinreichende Bedingung für einen Hochpunkt?', t`$f'(x_0) = 0$ und $f''(x_0) < 0$ (oder Vorzeichenwechsel von $f'$ von $+$ nach $-$)`),
  k('23', 'funktionsuntersuchung', 'Bedingungen für einen Wendepunkt?', t`$f''(x_0) = 0$ und Vorzeichenwechsel von $f''$ (oder $f'''(x_0) \neq 0$)`),
  k('24', 'funktionsuntersuchung', 'Wann ist ein Graph punktsymmetrisch zum Ursprung?', t`$f(-x) = -f(x)$, bei ganzrationalen Funktionen: nur ungerade Exponenten`),
  k('25', 'funktionsuntersuchung', t`Polstelle von $f(x) = \frac{2x - 1}{x + 3}$?`, t`$x = -3$ (Nenner null, Zähler nicht)`),
  k('26', 'f-und-fstrich', t`$f$ ist monoton steigend. Was gilt für $f'$?`, t`$f'(x) \geq 0$. Umgekehrt: Aus $f'(x) > 0$ folgt, dass $f$ streng monoton steigt ($x^3$ steigt streng, obwohl $f'(0) = 0$).`),
  k('27', 'f-und-fstrich', t`Was ist eine Wendestelle von $f$ für $f'$?`, t`eine Extremstelle von $f'$`),
  k('28', 'f-und-fstrich', t`$f'$ wechselt bei $x_0$ von $-$ nach $+$. Was hat $f$ dort?`, 'einen Tiefpunkt'),
  k('29', 'steckbrief', t`Übersetze: „Der Graph hat bei $x = 3$ einen Extrempunkt.“`, t`$f'(3) = 0$`),
  k('30', 'steckbrief', 'Wie viele Bedingungen braucht eine ganzrationale Funktion 3. Grades?', t`vier, für $a, b, c, d$ in $ax^3 + bx^2 + cx + d$`),
  k('31', 'extremwert', 'Die vier Schritte bei Extremwertproblemen?', 'Zielfunktion aufstellen, Nebenbedingung einsetzen, Definitionsbereich festlegen, ableiten und Extremum prüfen (Ränder nicht vergessen)'),
  k('32', 'regression', 'Gleicher Wachstumsfaktor pro Zeitschritt: welches Modell?', 'exponentiell'),
];
