import type { Karte } from './typen';

// Wiederholungskarten Integralrechnung. Bilder sind feste Skizzen aus lernpfad/SkizzenM6.tsx.
const t = String.raw;

export const KARTEN_M6: Karte[] = [
  {
    id: 'm6-b01', pfad: 'm6', station: 'stammfunktion',
    vorne: 'Wie bildest du eine Stammfunktion von $x^n$ (für $n \\neq -1$)?',
    hinten: t`Exponent um $1$ erhöhen, durch den neuen Exponenten teilen:
$F(x) = \frac{1}{n+1}\,x^{n+1}$`,
  },
  {
    id: 'm6-b02', pfad: 'm6', station: 'stammfunktion',
    vorne: 'Bilde eine Stammfunktion von $f(x) = 6x^2 + 4x$.',
    hinten: t`$F(x) = 2x^3 + 2x^2$
Probe: $F'(x) = 6x^2 + 4x$`,
  },
  {
    id: 'm6-b05', pfad: 'm6', station: 'hauptsatz',
    vorne: t`Du kennst eine Stammfunktion $F$ von $f$. Mit welcher Formel berechnest du $\int_a^b f(x)\,\mathrm dx$?`,
    hinten: t`$\int_a^b f(x)\,\mathrm dx = \big[F(x)\big]_a^b = F(b) - F(a)$
Obere Grenze minus untere Grenze.`,
    bild: [{ skizze: 'm6-flaeche-frage' }],
    bildHinten: [{ skizze: 'm6-flaeche' }],
  },
  {
    id: 'm6-b06', pfad: 'm6', station: 'hauptsatz',
    vorne: t`Berechne $\int_1^3 2x\,\mathrm dx$.`,
    hinten: t`$\big[x^2\big]_1^3 = 9 - 1 = 8$`,
  },
  {
    id: 'm6-b03', pfad: 'm6', station: 'hauptsatz',
    vorne: t`Berechne $\int_0^2 (x - 1)\,\mathrm dx$.`,
    hinten: t`$\big[\frac12 x^2 - x\big]_0^2 = 0 - 0 = 0$
Die Fläche unter der Achse zählt negativ, die darüber positiv. Hier heben sie sich auf.`,
    bild: [{ skizze: 'm6-gerade-frage' }],
    bildHinten: [{ skizze: 'm6-gerade' }],
  },
  {
    id: 'm6-b04',
    pfad: 'm6',
    station: 'hauptsatz',
    lk: true,
    vorne: t`$I_1(x) = \int_1^x 2t\,\mathrm dt$. Bestimme den Term von $I_1$ ohne Integral.`,
    hinten: t`$I_1(x) = \big[t^2\big]_1^x = x^2 - 1$
Probe: $I_1(1) = 0$`,
    bild: [{ skizze: 'm6-integralfunktion-frage' }],
    bildHinten: [{ skizze: 'm6-integralfunktion' }],
  },
  {
    id: 'm6-b07', pfad: 'm6', station: 'stammfunktion',
    vorne: t`Wann ist $F$ eine Stammfunktion von $f$?`,
    hinten: t`Wenn $F'(x) = f(x)$ gilt.`,
  },
  {
    id: 'm6-b08', pfad: 'm6', station: 'stammfunktion',
    vorne: t`Bestimme die Stammfunktion von $f(x) = 4x$ mit $F(1) = 5$.`,
    hinten: t`$F(x) = 2x^2 + C$ und $2 + C = 5$
Also $F(x) = 2x^2 + 3$`,
  },
  {
    id: 'm6-b09', pfad: 'm6', station: 'integrationsregeln',
    vorne: t`Nenne eine Stammfunktion von $f(x) = \frac{1}{x}$.`,
    hinten: t`$F(x) = \ln|x|$`,
  },
  {
    id: 'm6-b10', pfad: 'm6', station: 'integrationsregeln',
    vorne: t`Nenne eine Stammfunktion von $f(x) = \sin x$.`,
    hinten: t`$F(x) = -\cos x$
Probe: $(-\cos x)' = \sin x$`,
  },
  {
    id: 'm6-b11', pfad: 'm6', station: 'integrationsregeln',
    vorne: t`Bilde eine Stammfunktion von $f(x) = 9\sqrt{x}$.`,
    hinten: t`$9x^{\frac12}$ wird zu $9 \cdot \frac23 x^{\frac32}$
$F(x) = 6x^{\frac32}$`,
  },
  {
    id: 'm6-b12', pfad: 'm6', station: 'integrationsregeln', lk: true,
    vorne: t`Bilde eine Stammfunktion von $f(x) = e^{3x+2}$.`,
    hinten: t`$F(x) = \frac13 e^{3x+2}$`,
  },
  {
    id: 'm6-b13', pfad: 'm6', station: 'bestand-und-flache',
    vorne: t`$r(t)$ ist ein Zufluss in Litern pro Minute. Was gibt $\int_0^{10} r(t)\,\mathrm dt$ an?`,
    hinten: t`Wie viele Liter sich in den ersten $10$ Minuten insgesamt geändert haben.
Abfluss zählt negativ.`,
  },
  {
    id: 'm6-b14', pfad: 'm6', station: 'bestand-und-flache',
    vorne: t`Im Tank sind $80$ Liter, und es gilt $\int_0^5 r(t)\,\mathrm dt = -30$. Wie viel ist nach $5$ Minuten drin?`,
    hinten: t`Anfangsbestand plus Änderung:
$80 + (-30) = 50$ Liter`,
  },
  {
    id: 'm6-b15', pfad: 'm6', station: 'eigenschaften-des-integrals',
    vorne: t`Was passiert mit dem Integral, wenn du die Grenzen vertauschst?`,
    hinten: t`Das Vorzeichen dreht sich um:
$\int_b^a f(x)\,\mathrm dx = -\int_a^b f(x)\,\mathrm dx$`,
  },
  {
    id: 'm6-b16', pfad: 'm6', station: 'eigenschaften-des-integrals',
    vorne: t`$\int_0^9 f(x)\,\mathrm dx = 12$ und $\int_0^2 f(x)\,\mathrm dx = 5$. Berechne $\int_2^9 f(x)\,\mathrm dx$.`,
    hinten: t`$12 - 5 = 7$`,
  },
  {
    id: 'm6-b17', pfad: 'm6', station: 'flacheninhalte',
    vorne: t`Wie berechnest du die Fläche zwischen Graph und $x$-Achse, wenn der Graph die Achse schneidet?`,
    hinten: t`Nullstellen bestimmen, einzeln integrieren, Beträge addieren.`,
  },
  {
    id: 'm6-b18', pfad: 'm6', station: 'flacheninhalte',
    vorne: t`Wie berechnest du die Fläche zwischen zwei Graphen?`,
    hinten: t`Schnittstellen bestimmen, dann oberer minus unterer integrieren.
Wechselt der obere Graph, an der Schnittstelle teilen.`,
  },
  {
    id: 'm6-b19', pfad: 'm6', station: 'flacheninhalte',
    vorne: t`Berechne die Fläche zwischen $f(x) = 4x$ und $g(x) = x^2$.`,
    hinten: t`Schnittstellen $0$ und $4$, $f$ liegt oben.
$\big[2x^2 - \frac13x^3\big]_0^4 = 32 - \frac{64}{3} = \frac{32}{3}$`,
  },
  {
    id: 'm6-b20', pfad: 'm6', station: 'rotationskorper', lk: true,
    vorne: t`Wie lautet die Formel für das Volumen, wenn sich der Graph von $f$ um die $x$-Achse dreht?`,
    hinten: t`$V = \pi \int_a^b f(x)^2\,\mathrm dx$`,
  },
  {
    id: 'm6-b21', pfad: 'm6', station: 'rotationskorper', lk: true,
    vorne: t`$f(x) = 2x$ dreht sich zwischen $0$ und $3$ um die $x$-Achse. Berechne das Volumen.`,
    hinten: t`$V = \pi \int_0^3 4x^2\,\mathrm dx = \pi\big[\frac43 x^3\big]_0^3 = 36\pi$`,
  },
];
