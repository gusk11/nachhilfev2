import type { Station } from '@/lib/lernpfade/typen';
import type { Aufgabe } from '@/app/components/lernpfad/Aufgaben';
import { GOLD, PETROL, ROT } from '@/app/components/lernpfad/Graph';
import { nurWo, z } from '@/lib/lernpfade/helfer';

// Muster für Lernpfade: M6 · Integralrechnung, neu aufgebaut (Vergleich: m6-integral.ts).
// Je Station: Bild mit Frage dazu → ausprobieren → eine Idee merken → leichte Fragen → ganze Aufgabe, die die Frage beantwortet.
// Tipps geben nur einen Denkanstoß, der volle Weg steht in der Erklärung.
// Rechenwerte sind in lernwelt/pruefung/m6-muster.md nachgerechnet. lk: true nur im Leistungskurs.
const t = String.raw;

const becken = (x: number) => 12 * x - 3 * x * x;
const tunnel = (x: number) => 3 - 0.75 * x * x;

// Kurzform für die Varianten (dieselbe Frage mit anderen Zahlen, erst leichter, dann normal). Bei vm steht die richtige Antwort vorn.
type Mehr = { lk?: boolean; toleranz?: number; grafik?: Extract<Aufgabe, { typ: 'eingabe' }>['grafik'] };
const LK = { lk: true };
const vz = (frage: string, loesung: number, tipp: string, erklaerung: string, mehr: Mehr = {}): Aufgabe => ({ typ: 'eingabe', frage, loesung, tipp, erklaerung, ...mehr });
const vm = (frage: string, optionen: string[], tipp: string, erklaerung: string, mehr: { lk?: boolean } = {}): Aufgabe => ({ typ: 'mc', frage, optionen, richtig: 0, tipp, erklaerung, ...mehr });
const vo = (frage: string, optionen: string[], zeilen: [string, number][], tipp: string, erklaerung: string, mehr: { lk?: boolean } = {}): Aufgabe => ({ typ: 'zuordnung', frage, zeilen: zeilen.map(([label, richtig]) => ({ label, optionen, richtig })), tipp, erklaerung, ...mehr });
const WEGE = ['direkt: Exponent plus 1', 'erst als Potenz schreiben', 'gemerkte Stammfunktion'];
const GROESSEN = ['Weg', 'Energie', 'Ladung'];

export const M6_MUSTER: Station[] = [
  {
    id: 'stammfunktion',
    titel: 'Stammfunktion',
    kurz: 'Ableiten rückwärts',
    aufgaben: [
      {
        typ: 'mc',
        frage: 'Ein Auto fährt an der Ampel los. Welche Funktion gibt seinen Weg $s(t)$ an?',
        grafik: { skizze: 'm6-auto-spur' },
        optionen: ['$s(t) = t^2$', '$s(t) = 2$', '$s(t) = 2t^2$', '$s(t) = t$'],
        richtig: 0,
        tipp: 'Lies im Bild ab, wie weit das Auto nach $2$ und nach $3$ Sekunden ist.',
        erklaerung: "Nach $1$, $2$ und $3$ Sekunden sind es $1$, $4$ und $9$ Meter, also $s(t) = t^2$.\nDie Geschwindigkeit ist die Ableitung: $v(t) = 2t$. Kennst du nur $v$, musst du rückwärts gehen. Darum geht es jetzt.",
        varianten: [
          vm(t`Ein Fahrrad fährt immer gleich schnell: $v(t) = 5$. Welche Funktion gibt den Weg $s(t)$ seit dem Start an?`, ['$5t$', '$5$', '$5t^2$', '$t + 5$'], t`Welche Antwort ergibt abgeleitet die Geschwindigkeit?`, t`Die Ableitung von $5t$ ist $5$, das passt.`),
          vm(t`Ein Roller fährt an der Ampel los: $v(t) = 4t$. Welche Funktion gibt den Weg $s(t)$ seit der Ampel an?`, ['$2t^2$', '$4t^2$', '$4$', '$4t$'], t`Leite jede Antwort ab und vergleiche mit $v(t)$.`, t`Die Ableitung von $2t^2$ ist $4t$, das passt.`),
        ],
      },
      {
        typ: 'info',
        titel: 'Der Name dafür: Stammfunktion',
        text: "$F$ heißt Stammfunktion von $f$, wenn $F'(x) = f(x)$ gilt.\nIm Beispiel ist der Weg eine Stammfunktion der Geschwindigkeit.",
      },
      {
        typ: 'rezept',
        titel: 'Stammfunktion bilden',
        wann: 'Für Potenzen wie $x^2$ und Summen daraus.',
        schritte: ['Exponent um $1$ erhöhen.', 'Durch den neuen Exponenten teilen.', 'Probe: Ableiten. Es muss wieder $f(x)$ herauskommen.'],
        beispiel: {
          aufgabe: 'Bilde eine Stammfunktion von $f(x) = 6x^2 + 4x$.',
          loesung: ['Aus $x^2$ wird $x^3$, aus $x$ wird $x^2$.', t`$F(x) = \frac{6}{3}x^3 + \frac{4}{2}x^2 = 2x^3 + 2x^2$`, "$F'(x) = 6x^2 + 4x$, passt."],
        },
      },
      {
        typ: 'mc',
        frage: 'Welche Funktion ist eine Stammfunktion von $f(x) = 3x^2 + 2$?',
        optionen: ['$x^3 + 2x$', '$6x$', '$3x^3 + 2x$', '$x^3 + 2$'],
        richtig: 0,
        tipp: 'Mach die Probe: Welche Antwort ergibt abgeleitet wieder $f(x)$?',
        erklaerung: "Aus $3x^2$ wird $x^3$, aus $2$ wird $2x$.\nProbe: $(x^3 + 2x)' = 3x^2 + 2$.",
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = 2x + 3$?`, ['$x^2 + 3x$', '$2$', '$2x^2 + 3x$', '$x^2 + 3$'], t`Mach bei jeder Antwort die Probe.`, t`Aus $2x$ wird $x^2$, aus $3$ wird $3x$.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = 6x^2 - 4$?`, ['$2x^3 - 4x$', '$12x$', '$6x^3 - 4x$', '$2x^3 - 4$'], t`Was wird aus einer einzelnen Zahl?`, t`Aus $6x^2$ wird $2x^3$, aus $-4$ wird $-4x$.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Eine Stammfunktion von $f(x) = 8x^3$ hat die Form $F(x) = a \cdot x^4$. Wie groß ist $a$?`,
        loesung: 2,
        tipp: 'Der Exponent ist schon erhöht. Welcher Schritt aus dem Rezept fehlt noch?',
        erklaerung: t`Durch den neuen Exponenten teilen: $\frac{8}{4} = 2$, also $F(x) = 2x^4$.
Probe: $F'(x) = 8x^3$.`,
        varianten: [
          vz(t`Eine Stammfunktion von $f(x) = 12x^2$ hat die Form $a \cdot x^3$. Wie groß ist $a$?`, 4, t`Der Exponent ist schon erhöht. Was kommt danach?`, t`Durch den neuen Exponenten teilen: $12 : 3 = 4$.`),
          vz(t`Eine Stammfunktion von $f(x) = 15x^4$ hat die Form $a \cdot x^5$. Wie groß ist $a$?`, 3, t`Welche Zahl teilt hier, der alte oder der neue Exponent?`, t`Durch den neuen Exponenten teilen: $15 : 5 = 3$.`),
        ],
      },
      {
        typ: 'entdecken',
        titel: 'Gibt es nur eine Stammfunktion?',
        text: 'Verschiebe den Graphen von $F(x) = x^2 + C$ nach oben und unten. Achte auf die Tangente bei $x = 1$.',
        regler: [{ name: 'C', min: -3, max: 3, schritt: 0.5, start: 0 }],
        bild: (p) => ({
          hoehe: 170, x: [-3, 3], y: [-4, 6],
          kurven: [{ f: (x) => x * x + p.C, farbe: PETROL, label: 'F' }],
          linien: [{ x1: -0.5, y1: 1 + p.C - 3, x2: 2.5, y2: 1 + p.C + 3, farbe: GOLD }],
          punkte: [{ x: 1, y: 1 + p.C, farbe: GOLD }],
        }),
        anzeige: (p) => t`$C = ${z(p.C, 1)}$ · Steigung bei $x = 1$: $2$`,
        auftraege: [
          { text: 'Schiebe den Graphen auf $C = 2$.', pruefe: (p) => p.C === 2 },
          { text: 'Schiebe ihn auf $C = -2$.', pruefe: (p) => p.C === -2 },
        ],
        merke: 'Die Steigung bleibt gleich. Darum darf zu jeder Stammfunktion eine Zahl $C$ dazukommen.',
      },
      {
        typ: 'animation',
        titel: 'Wo ist das Auto gestartet?',
        anim: 'stammfunktion-c',
        ersatz: t`Alle Autos mit $v(t) = 2t$ sind gleich schnell, egal wo sie gestartet sind. Darum gilt $s(t) = t^2 + C$. Das $C$ ist hier der Startpunkt.`,
      },
      {
        typ: 'info',
        titel: 'Die Schreibweise',
        text: t`Alle Stammfunktionen zusammen schreibt man mit einem Integralzeichen:
$\int 2x\,\mathrm dx = x^2 + C$
Das heißt unbestimmtes Integral. $\mathrm dx$ sagt, dass $x$ die Variable ist.`,
      },
      {
        typ: 'mc',
        frage: t`Was ist $\int (4x + 1)\,\mathrm dx$?`,
        optionen: ['$2x^2 + x + C$', '$4 + C$', '$4x^2 + x + C$', '$2x^2 + C$'],
        richtig: 0,
        tipp: 'Nimm dir jeden Summanden einzeln vor, auch die $1$.',
        erklaerung: 'Aus $4x$ wird $2x^2$, aus $1$ wird $x$. Das $C$ steht für jede beliebige Zahl.',
        varianten: [
          vm(t`Was ist $\int (2x + 5)\,\mathrm dx$?`, ['$x^2 + 5x + C$', '$2 + C$', '$2x^2 + 5x + C$', '$x^2 + C$'], t`Jeder Summand bekommt seine eigene Stammfunktion.`, t`Aus $2x$ wird $x^2$, aus $5$ wird $5x$.`),
          vm(t`Was ist $\int (6x - 2)\,\mathrm dx$?`, ['$3x^2 - 2x + C$', '$6 + C$', '$6x^2 - 2x + C$', '$3x^2 - 2 + C$'], t`Leite deine Antwort zur Probe ab.`, t`Aus $6x$ wird $3x^2$, aus $-2$ wird $-2x$.`),
        ],
      },
      {
        typ: 'info',
        titel: 'Das passende C finden',
        text: `Weißt du einmal, wo das Auto ist, kannst du $C$ ausrechnen. Beispiel: $v(t) = 2t$, und nach $1$ Sekunde ist das Auto $4$ Meter hinter der Ampel.
$s(t) = t^2 + C$
$1^2 + C = 4$
$C = 3$
Das Auto ist $3$ Meter hinter der Ampel gestartet.`,
      },
      {
        typ: 'eingabe',
        frage: 'Ein Motorrad fährt mit $v(t) = 6t$. Nach $2$ Sekunden ist es $10$ Meter hinter der Ampel. Sein Ort ist $s(t) = 3t^2 + C$. Wie groß ist $C$?',
        loesung: -2,
        tipp: 'Den Ort bei $t = 2$ kennst du. Mach daraus eine Gleichung.',
        erklaerung: t`$s(2) = 10$
$3 \cdot 4 + C = 10$
$C = -2$
Das Motorrad ist also $2$ Meter vor der Ampel gestartet.`,
        varianten: [
          vz(t`Ein Roller fährt mit $v(t) = 2t$. Nach $3$ Sekunden ist er $10$ Meter hinter der Ampel. Wie groß ist $C$ in $s(t) = t^2 + C$?`, 1, t`Welchen Ort kennst du zu welcher Zeit?`, t`$s(3) = 10$
$9 + C = 10$
$C = 1$`),
          vz(t`Ein Bus fährt mit $v(t) = 4t$. Nach $3$ Sekunden ist er $12$ Meter hinter der Ampel. Wie groß ist $C$ in $s(t) = 2t^2 + C$?`, -6, t`Mach aus dem bekannten Ort eine Gleichung.`, t`$s(3) = 12$
$18 + C = 12$
$C = -6$`),
        ],
      },
      {
        typ: 'mc',
        frage: 'Welcher Ansatz passt? Bei welcher Frage brauchst du eine Stammfunktion?',
        optionen: [
          'Die Geschwindigkeit $v(t)$ ist gegeben, gesucht ist der Weg.',
          'Der Weg $s(t)$ ist gegeben, gesucht ist die Geschwindigkeit.',
          'Gesucht ist die Steigung einer Tangente an den Graphen von $f$.',
          'Gesucht ist der Hochpunkt des Graphen von $f$.',
        ],
        richtig: 0,
        tipp: 'Bei welcher Frage ist die Ableitung schon bekannt?',
        erklaerung: 'Die Geschwindigkeit ist die Ableitung des Weges. Wer von $v$ zu $s$ will, muss rückwärts gehen. Die anderen drei Fragen löst du mit der Ableitung.',
        varianten: [
          vm(t`Bei welcher Frage brauchst du eine Stammfunktion?`, ['Du weißt, wie schnell ein Baum wächst, und suchst seine Höhe.', 'Du kennst die Höhe eines Baums und suchst, wie schnell er wächst.', 'Du kennst die Höhe $h(t)$ und suchst die Höhe nach $5$ Jahren.', 'Du kennst die Höhe $h(t)$ und suchst, wann der Baum $10$ Meter hoch ist.'], t`Wo ist die Ableitung gegeben?`, t`Wie schnell er wächst, ist die Ableitung der Höhe. Zurück zur Höhe geht es mit einer Stammfunktion.`),
          vm(t`Bei welcher Frage brauchst du die Ableitung?`, ['Der Weg $s(t)$ ist gegeben, gesucht ist die Geschwindigkeit.', 'Die Geschwindigkeit $v(t)$ ist gegeben, gesucht ist der Weg.', 'Der Weg $s(t)$ ist gegeben, gesucht ist der Ort nach $3$ Sekunden.', t`Gesucht ist eine Funktion $F$ mit $F'(x) = f(x)$.`], t`Wie hängen Weg und Geschwindigkeit zusammen?`, t`Vom Weg zur Geschwindigkeit geht es mit der Ableitung, zurück mit einer Stammfunktion.`),
        ],
      },
      {
        typ: 'mc',
        frage: 'Zurück zum Auto. Jetzt fährt es mit $v(t) = 6t + 2$ ($t$ in Sekunden, $v$ in Metern pro Sekunde). Bei $t = 0$ ist es schon $5$ Meter hinter der Ampel. Welche Funktion gibt seinen Abstand zur Ampel an?',
        optionen: ['$s(t) = 3t^2 + 2t + 5$', '$s(t) = 3t^2 + 2t$', '$s(t) = 6t^2 + 2t + 5$', '$s(t) = 6t + 5$'],
        richtig: 0,
        tipp: 'Bilde erst alle Stammfunktionen. Welches $C$ passt zum Start?',
        erklaerung: '$s(t) = 3t^2 + 2t + C$\nBei $t = 0$ bleibt nur $C$ übrig, also $C = 5$.',
        varianten: [
          vm(t`Ein Auto fährt mit $v(t) = 2t + 1$. Bei $t = 0$ ist es $3$ Meter hinter der Ampel. Welche Funktion gibt seinen Abstand zur Ampel an?`, ['$t^2 + t + 3$', '$t^2 + t$', '$2t^2 + t + 3$', '$2t + 3$'], t`Was muss bei $t = 0$ herauskommen?`, t`$s(t) = t^2 + t + C$
Bei $t = 0$ bleibt $C = 3$.`),
          vm(t`Ein Auto fährt mit $v(t) = 4t + 3$. Bei $t = 0$ ist es $2$ Meter vor der Ampel. Welche Funktion $s(t)$ gibt an, wie weit es hinter der Ampel ist?`, ['$2t^2 + 3t - 2$', '$2t^2 + 3t + 2$', '$4t^2 + 3t - 2$', '$4t - 2$'], t`Welches Vorzeichen hat der Startpunkt?`, t`$s(t) = 2t^2 + 3t + C$
Vor der Ampel heißt negativ, also $C = -2$.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Dasselbe Auto: Wie viele Meter ist es nach $3$ Sekunden von der Ampel entfernt?',
        loesung: 38,
        tipp: 'Du hast $s(t)$ gerade gefunden. Was setzt du für $t$ ein?',
        erklaerung: t`$s(3) = 3 \cdot 9 + 2 \cdot 3 + 5$
$s(3) = 27 + 6 + 5 = 38$
Nach $3$ Sekunden ist das Auto $38$ Meter hinter der Ampel.`,
        varianten: [
          vz(t`Ein Auto fährt mit $v(t) = 2t + 1$ und startet $3$ Meter hinter der Ampel. Wie viele Meter ist es nach $4$ Sekunden hinter der Ampel?`, 23, t`Bestimme erst $s(t)$ mit dem richtigen $C$.`, t`$s(t) = t^2 + t + 3$
$s(4) = 16 + 4 + 3 = 23$`),
          vz(t`Ein Auto fährt mit $v(t) = 4t + 3$ und startet $6$ Meter hinter der Ampel. Wie viele Meter ist es nach $5$ Sekunden hinter der Ampel?`, 71, t`Von der Geschwindigkeit zum Ort, dann den Startpunkt beachten.`, t`$s(t) = 2t^2 + 3t + 6$
$s(5) = 50 + 15 + 6 = 71$`),
        ],
      },
    ],
  },
  {
    id: 'integrationsregeln',
    titel: 'Integrationsregeln',
    kurz: 'Wurzeln, Brüche, e-Funktion und Sinus',
    aufgaben: [
      {
        typ: 'mc',
        frage: t`Eine Sonnenblume ist $5$ cm hoch. Danach wächst sie mit der Geschwindigkeit $w(t) = 3\sqrt{t}$ ($t$ in Wochen, $w$ in cm pro Woche). Du willst ihre Höhe nach $4$ Wochen wissen. Was brauchst du?`,
        grafik: { skizze: 'm6-sonnenblume' },
        optionen: ['Eine Stammfunktion von $w$', 'Die Ableitung von $w$', 'Den Wert $w(4)$', 'Die Nullstellen von $w$'],
        richtig: 0,
        tipp: 'Denk an das Auto: Wie kamst du von der Geschwindigkeit zum Weg?',
        erklaerung: t`Von der Geschwindigkeit zur Höhe geht es rückwärts, also mit einer Stammfunktion. Eine Wurzel hattest du dabei noch nicht. Am Ende der Station kannst du die Höhe ausrechnen.`,
        varianten: [
          vm(t`Du kennst die Höhe $h(t)$ einer Pflanze. Du willst wissen, wie schnell sie wächst. Was brauchst du?`, ['Die Ableitung von $h$', 'Eine Stammfunktion von $h$', 'Den Wert $h(0)$', 'Die Nullstellen von $h$'], t`Geht es hier vorwärts oder rückwärts?`, t`Von der Höhe zur Geschwindigkeit geht es mit der Ableitung.`),
          vm(t`$w(t)$ gibt an, wie viele Liter Luft pro Sekunde in einen Ballon strömen. Du suchst eine Funktion für die Luftmenge im Ballon. Was brauchst du?`, ['Eine Stammfunktion von $w$', 'Die Ableitung von $w$', 'Den Wert $w(0)$', 'Den Hochpunkt von $w$'], t`Ist $w$ die Menge oder ihre Änderung?`, t`$w$ ist die Ableitung der Luftmenge. Zurück geht es mit einer Stammfunktion.`),
        ],
      },
      {
        typ: 'entdecken',
        titel: 'Klappt das Rezept für jeden Exponenten?',
        text: 'Bisher galt für $x^n$: Exponent um $1$ erhöhen, dann durch den neuen Exponenten teilen. Probiere auch negative Exponenten.',
        regler: [{ name: 'n', min: -4, max: 4, schritt: 1, start: 2 }],
        bild: ({ n }) => ({ hoehe: 170, x: [0, 4], y: [0, 5], kurven: [{ f: nurWo((x) => x ** n, (x) => x > 0.05), farbe: PETROL }] }),
        anzeige: ({ n }) => (n === -1 ? t`$x^{-1} = \frac1x$ · neuer Exponent $0$ · teilen durch $0$?` : t`$x^{${n}}$ · neuer Exponent $${n + 1}$ · teilen durch $${n + 1}$`),
        auftraege: [
          { text: 'Stell $n = -3$ ein.', pruefe: ({ n }) => n === -3 },
          { text: 'Finde den Exponenten, bei dem das Rezept versagt.', pruefe: ({ n }) => n === -1 },
        ],
        merke: t`Durch $0$ darf man nicht teilen. Nur für $\frac{1}{x}$ brauchst du eine eigene Regel.`,
      },
      {
        typ: 'info',
        titel: 'Vier Stammfunktionen zum Merken',
        text: t`$\int e^x\,\mathrm dx = e^x + C$
$\int \frac{1}{x}\,\mathrm dx = \ln|x| + C$
$\int \sin x\,\mathrm dx = -\cos x + C$
$\int \cos x\,\mathrm dx = \sin x + C$`,
      },
      {
        typ: 'animation',
        titel: 'Woher kommt das Minus beim Sinus?',
        anim: 'sinus-stamm',
        ersatz: t`Misst du überall die Steigung von $-\cos x$, entsteht der Graph von $\sin x$. Ohne das Minus wären alle Vorzeichen umgekehrt.`,
      },
      {
        typ: 'mc',
        frage: t`Welche Funktion ist eine Stammfunktion von $f(x) = 2e^x + \sin x$?`,
        optionen: [t`$2e^x - \cos x$`, t`$2e^x + \cos x$`, t`$2x\,e^{x-1} - \cos x$`, t`$e^{2x} - \cos x$`],
        richtig: 0,
        tipp: 'Leite die Antworten ab und achte auf die Vorzeichen.',
        erklaerung: t`$(2e^x - \cos x)' = 2e^x + \sin x$
Die $2$ ist ein Faktor und bleibt einfach stehen.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = 3e^x$?`, ['$3e^x$', '$3x e^{x-1}$', '$e^{3x}$', '$3x e^x$'], t`Was passiert mit $e^x$ beim Ableiten?`, t`$e^x$ bleibt $e^x$, und der Faktor $3$ bleibt stehen.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = 5\cos x - e^x$?`, [t`$5\sin x - e^x$`, t`$-5\sin x - e^x$`, t`$5\sin x + e^x$`, t`$5\cos x - x\,e^{x-1}$`], t`Bei welcher der beiden Winkelfunktionen kam das Minus vor?`, t`Aus $\cos x$ wird $\sin x$, ohne Minus. $e^x$ bleibt.`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Welche Funktion ist eine Stammfunktion von $f(x) = \frac{3}{x} + 4x^3$ für $x > 0$?`,
        optionen: [t`$3\ln x + x^4$`, t`$-\frac{3}{x^2} + 12x^2$`, t`$\ln x + x^4$`, t`$3\ln x + 4x^4$`],
        richtig: 0,
        tipp: 'Der erste Summand steht auf der Merkliste, nur mit einem Faktor davor.',
        erklaerung: t`Aus $\frac{3}{x}$ wird $3\ln x$, aus $4x^3$ wird $x^4$. Wer $-\frac{3}{x^2} + 12x^2$ hat, hat abgeleitet statt integriert.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = \frac{5}{x}$ für $x > 0$?`, [t`$5\ln x$`, t`$-\frac{5}{x^2}$`, t`$\ln x$`, t`$\frac{\ln x}{5}$`], t`Schau auf die Merkliste. Was macht der Faktor?`, t`Aus $\frac1x$ wird $\ln x$, die $5$ bleibt stehen.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = \frac{2}{x} + 6x^2$ für $x > 0$?`, [t`$2\ln x + 2x^3$`, t`$-\frac{2}{x^2} + 12x$`, t`$\ln x + 2x^3$`, t`$2\ln x + 6x^3$`], t`Nimm jeden Summanden einzeln. Nur einer folgt dem Rezept.`, t`Aus $\frac2x$ wird $2\ln x$, aus $6x^2$ wird $2x^3$.`),
        ],
      },
      {
        typ: 'rezept',
        titel: 'Wurzeln und Brüche integrieren',
        wann: t`Wenn $x$ unter einer Wurzel oder als Potenz im Nenner steht.`,
        schritte: [t`Als Potenz schreiben: $\sqrt{x} = x^{\frac12}$, $\frac{1}{x^3} = x^{-3}$.`, 'Exponent um $1$ erhöhen.', 'Durch den neuen Exponenten teilen.', 'Probe: Ableiten.'],
        beispiel: {
          aufgabe: t`Bilde eine Stammfunktion von $f(x) = \sqrt{x}$.`,
          loesung: [t`$f(x) = x^{\frac12}$`, t`$\frac12 + 1 = \frac32$`, t`$F(x) = x^{\frac32} : \frac32 = \frac23 x^{\frac32}$`, t`$F'(x) = \frac23 \cdot \frac32 x^{\frac12} = \sqrt{x}$, passt.`],
        },
      },
      {
        typ: 'mc',
        frage: t`Welche Funktion ist eine Stammfunktion von $f(x) = \frac{1}{x^2}$?`,
        optionen: [t`$-\frac{1}{x}$`, t`$\frac{1}{x}$`, t`$-\frac{2}{x^3}$`, t`$\ln(x^2)$`],
        richtig: 0,
        tipp: 'Schreib den Bruch zuerst als Potenz von $x$.',
        erklaerung: t`$\frac{1}{x^2} = x^{-2}$, der neue Exponent ist $-1$.
$\frac{x^{-1}}{-1} = -\frac{1}{x}$
Der Logarithmus kommt nur bei $\frac{1}{x}$ vor.`,
        varianten: [
          vm(t`Bevor du integrierst: Wie schreibst du $\frac{1}{x^4}$ als Potenz?`, ['$x^{-4}$', '$x^4$', '$-x^4$', t`$x^{\frac14}$`], t`Was bedeutet ein negativer Exponent?`, t`Ein negativer Exponent bringt die Potenz in den Nenner: $x^{-4} = \frac{1}{x^4}$.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = \frac{2}{x^3}$?`, [t`$-\frac{1}{x^2}$`, t`$\frac{1}{x^2}$`, t`$-\frac{6}{x^4}$`, t`$2\ln(x^3)$`], t`Erst umschreiben. Welcher Exponent kommt nach $-3$?`, t`$2x^{-3}$, der neue Exponent ist $-2$.
$\frac{2x^{-2}}{-2} = -\frac{1}{x^2}$`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Jonas soll $f(x) = x \cdot e^x$ integrieren. Er schreibt $F(x) = \frac12 x^2 \cdot e^x$. Was sagst du dazu?`,
        optionen: ['Falsch, ein Produkt darf man nicht Faktor für Faktor integrieren.', 'Richtig, beide Faktoren sind richtig integriert.', 'Fast richtig, es fehlt nur das $C$.', t`Falsch, aus $e^x$ wird $x\,e^{x-1}$.`],
        richtig: 0,
        tipp: 'Mach die Probe. Welche Ableitungsregel brauchst du bei einem Produkt?',
        erklaerung: t`Die Probe mit der Produktregel ergibt $x\,e^x + \frac12 x^2 e^x$. Das ist nicht $f(x)$. Summand für Summand darf man integrieren, Faktor für Faktor nicht.`,
        varianten: [
          vm(t`Jonas integriert $f(x) = x \cdot x$ und schreibt $F(x) = \frac12 x^2 \cdot \frac12 x^2$. Was sagst du dazu?`, [t`Falsch, richtig ist $\frac13 x^3$.`, 'Richtig, beide Faktoren sind integriert.', 'Fast richtig, es fehlt nur das $C$.', 'Falsch, richtig ist $2x$.'], t`Vereinfache $x \cdot x$, bevor du integrierst.`, t`$x \cdot x = x^2$, also $F(x) = \frac13 x^3$. Faktor für Faktor geht nicht.`),
          vm(t`Jonas integriert $f(x) = x \cdot \cos x$ und schreibt $F(x) = \frac12 x^2 \cdot \sin x$. Was sagst du dazu?`, ['Falsch, ein Produkt darf man nicht Faktor für Faktor integrieren.', 'Richtig, beide Faktoren sind richtig integriert.', 'Fast richtig, es fehlt nur das $C$.', t`Falsch, aus $\cos x$ wird $-\sin x$.`], t`Leite sein Ergebnis ab. Was kommt heraus?`, t`Die Produktregel ergibt $x \sin x + \frac12 x^2 \cos x$. Das ist nicht $f(x)$.`),
        ],
      },
      {
        typ: 'zuordnung',
        frage: 'Welcher Weg passt? Noch nicht rechnen.',
        zeilen: [
          { label: '$5x^2 + x$', optionen: ['direkt: Exponent plus 1', 'erst als Potenz schreiben', 'gemerkte Stammfunktion'], richtig: 0 },
          { label: t`$\frac{4}{x^3}$`, optionen: ['direkt: Exponent plus 1', 'erst als Potenz schreiben', 'gemerkte Stammfunktion'], richtig: 1 },
          { label: t`$\frac{2}{x}$`, optionen: ['direkt: Exponent plus 1', 'erst als Potenz schreiben', 'gemerkte Stammfunktion'], richtig: 2 },
          { label: t`$\sqrt[3]{x}$`, optionen: ['direkt: Exponent plus 1', 'erst als Potenz schreiben', 'gemerkte Stammfunktion'], richtig: 1 },
        ],
        tipp: t`Steht im Nenner nur $x$ oder eine höhere Potenz von $x$?`,
        erklaerung: t`$\frac{4}{x^3} = 4x^{-3}$ und $\sqrt[3]{x} = x^{\frac13}$ schreibst du erst um. Bei $\frac{2}{x}$ hilft nur der Logarithmus.`,
        varianten: [
          vo(t`Welcher Weg passt? Noch nicht rechnen.`, WEGE, [['$4x^3$', 0], [t`$\sqrt{x}$`, 1], ['$e^x$', 2]], t`Welche dieser Funktionen steht auf der Merkliste?`, t`$4x^3$ geht direkt, $\sqrt{x}$ wird zu $x^{\frac12}$, und $e^x$ hast du dir gemerkt.`),
          vo(t`Welcher Weg passt? Noch nicht rechnen.`, WEGE, [[t`$\frac{3}{x^2}$`, 1], [t`$5\cos x$`, 2], ['$x^4 - 2x$', 0], [t`$\frac{7}{x}$`, 2]], t`Zwei Brüche, zwei verschiedene Wege. Worin unterscheiden sie sich?`, t`$\frac{3}{x^2} = 3x^{-2}$ schreibst du um. Bei $\frac7x$ hilft nur der Logarithmus, $\cos x$ steht auf der Merkliste.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Zurück zur Sonnenblume mit $w(t) = 3\sqrt{t}$. Eine Stammfunktion hat die Form $a \cdot t^{\frac32}$. Wie groß ist $a$?`,
        loesung: 2,
        tipp: 'Durch einen Bruch teilst du, indem du mit dem Kehrwert malnimmst.',
        erklaerung: t`$w(t) = 3t^{\frac12}$
$3 : \frac32 = 3 \cdot \frac23 = 2$
Eine Stammfunktion ist $2t^{\frac32}$.`,
        varianten: [
          vz(t`Eine Stammfunktion von $f(x) = 6\sqrt{x}$ hat die Form $a \cdot x^{\frac32}$. Wie groß ist $a$?`, 4, t`Wie teilst du durch einen Bruch?`, t`$6 : \frac32 = 6 \cdot \frac23 = 4$`),
          vz(t`Eine Stammfunktion von $f(x) = 5x^{\frac32}$ hat die Form $a \cdot x^{\frac52}$. Wie groß ist $a$?`, 2, t`Auch hier teilst du durch den neuen Exponenten.`, t`$5 : \frac52 = 5 \cdot \frac25 = 2$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Bei $t = 0$ war die Sonnenblume $5$ cm hoch. Wie viele cm ist sie nach $4$ Wochen hoch?',
        loesung: 21,
        tipp: t`Erst $C$ aus dem Start bestimmen. Und: $t^{\frac32}$ ist $\sqrt{t}$ hoch $3$.`,
        erklaerung: t`$h(t) = 2t^{\frac32} + 5$
$4^{\frac32} = 2^3 = 8$
$h(4) = 2 \cdot 8 + 5 = 21$
Nach $4$ Wochen ist die Sonnenblume $21$ cm hoch.`,
        varianten: [
          vz(t`Eine Pflanze ist am Anfang $5$ cm hoch. Ihre Höhe ist $h(t) = 2t^{\frac32} + C$ ($t$ in Wochen). Wie viele cm ist sie nach $1$ Woche hoch?`, 7, t`Was verrät dir die Höhe am Anfang?`, t`$C = 5$
$h(1) = 2 \cdot 1 + 5 = 7$`),
          vz(t`Eine Bohne ist am Anfang $10$ cm hoch und wächst mit $w(t) = 6\sqrt{t}$ ($t$ in Wochen, $w$ in cm pro Woche). Wie viele cm ist sie nach $4$ Wochen hoch?`, 42, t`Erst eine Stammfunktion, dann das $C$ aus dem Start.`, t`$h(t) = 4t^{\frac32} + 10$
$4^{\frac32} = 8$
$h(4) = 32 + 10 = 42$`),
        ],
      },
      {
        typ: 'rezept',
        lk: true,
        titel: 'Lineare Substitution',
        wann: t`Wenn innen $mx + n$ steht, zum Beispiel $e^{2x+1}$ oder $(3x-1)^4$.`,
        schritte: ['Äußere Funktion integrieren, innen alles stehen lassen.', 'Durch $m$ teilen, die Zahl vor dem $x$.', 'Probe mit der Kettenregel.'],
        beispiel: {
          aufgabe: t`Bilde eine Stammfunktion von $f(x) = e^{2x+1}$.`,
          loesung: [t`Außen $e^{\dots}$, bleibt also $e^{2x+1}$.`, t`$F(x) = \frac12 e^{2x+1}$`, t`$F'(x) = \frac12 \cdot 2 \cdot e^{2x+1} = e^{2x+1}$, passt.`],
        },
      },
      {
        typ: 'mc',
        lk: true,
        frage: 'Welche Funktion ist eine Stammfunktion von $f(x) = (3x - 1)^4$?',
        optionen: [t`$\frac{1}{15}(3x - 1)^5$`, t`$\frac15(3x - 1)^5$`, t`$\frac35(3x - 1)^5$`, '$12(3x - 1)^3$'],
        richtig: 0,
        tipp: 'Du musst zweimal teilen. Wodurch jeweils?',
        erklaerung: t`Durch den neuen Exponenten $5$ und durch $m = 3$, zusammen durch $15$.
Probe: $\frac{1}{15} \cdot 5 \cdot (3x-1)^4 \cdot 3 = (3x-1)^4$.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = (2x + 1)^3$?`, [t`$\frac18(2x + 1)^4$`, t`$\frac14(2x + 1)^4$`, t`$\frac12(2x + 1)^4$`, '$6(2x + 1)^2$'], t`Beim Ableiten kommt die innere Ableitung dazu. Wie gleichst du das aus?`, t`Durch $4$ und durch $2$ teilen, zusammen durch $8$.`, LK),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = e^{5x - 2}$?`, [t`$\frac15 e^{5x-2}$`, '$5e^{5x-2}$', '$e^{5x-2}$', t`$\frac{1}{5x-1}e^{5x-1}$`], t`Mach die Probe mit der Kettenregel.`, t`Außen bleibt alles, dann durch $5$ teilen.`, LK),
        ],
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`Eine Stammfunktion von $f(x) = \sin(4x)$ hat die Form $F(x) = a \cdot \cos(4x)$. Wie groß ist $a$?`,
        loesung: -0.25,
        tipp: 'Denk an das Vorzeichen auf der Merkliste und an die Zahl vor dem $x$.',
        erklaerung: t`Aus $\sin$ wird $-\cos$, dann noch durch $4$ teilen.
$F(x) = -\frac14 \cos(4x)$, also $a = -0{,}25$.`,
        varianten: [
          vz(t`Eine Stammfunktion von $f(x) = \cos(2x)$ hat die Form $a \cdot \sin(2x)$. Wie groß ist $a$?`, 0.5, t`Hier gibt es kein Minus. Was macht die Zahl vor dem $x$?`, t`Aus $\cos$ wird $\sin$, dann durch $2$ teilen: $a = 0{,}5$.`, LK),
          vz(t`Eine Stammfunktion von $f(x) = 6\sin(3x)$ hat die Form $a \cdot \cos(3x)$. Wie groß ist $a$?`, -2, t`Drei Dinge zählen: der Faktor vorne, das Vorzeichen, die Zahl vor dem $x$.`, t`$6 \cdot (-1) : 3 = -2$`, LK),
        ],
      },
    ],
  },
  {
    id: 'bestand-und-flache',
    titel: 'Bestand und Fläche',
    kurz: 'Aus einer Rate wird eine Menge',
    aufgaben: [
      {
        typ: 'eingabe',
        frage: t`Im Garten steht ein leerer Wassertank. Du drehst den Hahn auf und weißt nur, wie schnell das Wasser läuft: $3$ Liter pro Minute. Wie viele Liter sind nach $4$ Minuten im Tank?`,
        grafik: { skizze: 'm6-tank-start' },
        loesung: 12,
        tipp: t`Wie viel kommt in jeder einzelnen Minute dazu?`,
        erklaerung: t`$3 \cdot 4 = 12$ Liter
Aber was ist, wenn das Wasser mal schneller und mal langsamer läuft? Wie bekommst du dann die Menge heraus? Das klärt diese Station.`,
        varianten: [
          vz(t`In einen leeren Tank laufen $5$ Liter pro Minute. Wie viele Liter sind es nach $2$ Minuten?`, 10, t`Was kommt in einer Minute dazu?`, t`$5 \cdot 2 = 10$ Liter`),
          vz(t`In einen leeren Tank laufen $4$ Liter pro Minute. Wie viele Liter sind es nach $6$ Minuten?`, 24, t`Stell dir das Rechteck unter der Rate vor.`, t`Höhe mal Breite: $4 \cdot 6 = 24$ Liter`),
        ],
      },
      {
        typ: 'entdecken',
        titel: 'Stell selbst am Hahn',
        text: 'Wähle, wie stark und wie lange das Wasser läuft. Vergleiche die Fläche mit der Menge.',
        regler: [
          { name: 'r', label: t`\text{Rate in l/min}`, min: 1, max: 6, schritt: 1, start: 2 },
          { name: 'd', label: t`\text{Dauer in min}`, min: 1, max: 6, schritt: 1, start: 1 },
        ],
        bild: ({ r, d }) => ({ hoehe: 180, x: [0, 7], y: [0, 7], linien: [{ x1: 0, y1: r, x2: d, y2: r, farbe: PETROL, breite: 3 }], flaechen: [{ f: () => r, von: 0, bis: d }], achseX: 't in min', achseY: 'l/min' }),
        anzeige: ({ r, d }) => t`$${r} \cdot ${d} = ${r * d}$ Liter`,
        auftraege: [
          { text: 'Fülle genau $10$ Liter ein.', pruefe: ({ r, d }) => r * d === 10 },
          { text: 'Fülle genau $24$ Liter ein.', pruefe: ({ r, d }) => r * d === 24 },
        ],
        merke: 'Rate mal Zeit ist Höhe mal Breite. Die Fläche unter der Rate ist die Menge.',
      },
      {
        typ: 'animation',
        titel: 'Und wenn der Hahn zugedreht wird?',
        anim: 'tank',
        ersatz: t`Zwei Minuten lang laufen $3$ Liter pro Minute, das sind $6$ Liter. Dann wird der Hahn in zwei Minuten zugedreht, das Dreieck bringt noch $3$ Liter. Zusammen sind es $9$ Liter, genau die Fläche unter der Rate.`,
      },
      {
        typ: 'eingabe',
        frage: 'Der Tank ist wieder leer. Diesmal wird der Hahn langsam zugedreht: Die Rate fällt gleichmäßig von $6$ auf $0$ Liter pro Minute. Wie viele Liter sind nach $5$ Minuten im Tank?',
        grafik: { hoehe: 190, x: [-0.5, 6], y: [-0.5, 7], linien: [{ x1: 0, y1: 6, x2: 5, y2: 0, farbe: PETROL, breite: 3 }], flaechen: [{ f: (x) => 6 - 1.2 * x, von: 0, bis: 5 }], achseX: 't in min', achseY: 'l/min' },
        loesung: 15,
        tipp: 'Welche Figur liegt unter der Linie?',
        erklaerung: t`Es ist ein Dreieck:
$\frac12 \cdot 5 \cdot 6 = 15$ Liter.`,
        varianten: [
          vz(t`Ein Hahn wird zugedreht. Die Rate fällt in $2$ Minuten gleichmäßig von $4$ auf $0$ Liter pro Minute. Wie viele Liter fließen dabei?`, 4, t`Zeichne die Rate auf. Welche Figur entsteht?`, t`Dreieck: $\frac12 \cdot 2 \cdot 4 = 4$ Liter`),
          vz(t`Ein Hahn wird aufgedreht. Die Rate steigt in $3$ Minuten gleichmäßig von $0$ auf $8$ Liter pro Minute. Wie viele Liter fließen dabei?`, 12, t`Ob die Rate steigt oder fällt: Welche Figur liegt darunter?`, t`Dreieck: $\frac12 \cdot 3 \cdot 8 = 12$ Liter`),
        ],
      },
      {
        typ: 'info',
        titel: 'Das Zeichen dafür',
        text: t`Die Fläche unter dem Graphen von $r$ zwischen $0$ und $4$ schreibt man so:
$\int_0^4 r(t)\,\mathrm dt$
Unten steht der Anfang, oben das Ende. Das heißt bestimmtes Integral.`,
        grafik: { hoehe: 190, x: [-0.5, 5], y: [-0.5, 5], kurven: [{ f: (x) => 1 + 0.9 * x - 0.15 * x * x + 0.5 * Math.sin(1.6 * x), farbe: PETROL, label: 'r', labelX: 4.5 }], flaechen: [{ f: (x) => 1 + 0.9 * x - 0.15 * x * x + 0.5 * Math.sin(1.6 * x), von: 0, bis: 4 }], achseX: 't in min', achseY: 'l/min' },
      },
      {
        typ: 'mc',
        frage: t`Rückblick auf das Auto: $v(t)$ ist seine Geschwindigkeit in Metern pro Sekunde. Was gibt $\int_0^5 v(t)\,\mathrm dt$ an?`,
        optionen: ['Den Weg in den ersten $5$ Sekunden', 'Die Geschwindigkeit nach $5$ Sekunden', 'Die Beschleunigung nach $5$ Sekunden', 'Die mittlere Geschwindigkeit in den ersten $5$ Sekunden'],
        richtig: 0,
        tipp: 'Welche Einheit entsteht, wenn du Meter pro Sekunde mit Sekunden malnimmst?',
        erklaerung: 'Geschwindigkeit mal Zeit ergibt den Weg, hier in Metern. Die Grenzen $0$ und $5$ sagen, von wann bis wann.',
        varianten: [
          vm(t`$r(t)$ gibt an, wie viele Liter pro Minute in den Tank laufen. Was gibt $\int_0^3 r(t)\,\mathrm dt$ an?`, ['Wie viele Liter in den ersten $3$ Minuten dazukommen', 'Wie schnell das Wasser nach $3$ Minuten läuft', 'Wie stark sich die Rate in $3$ Minuten ändert', 'Wie viele Liter im Mittel pro Minute dazukommen'], t`Rate mal Zeit: Was kommt dabei heraus?`, t`Die Fläche unter der Rate ist die Menge.`),
          vm(t`$v(t)$ ist die Geschwindigkeit eines Fahrrads in Metern pro Sekunde. Was gibt $\int_2^6 v(t)\,\mathrm dt$ an?`, ['Den Weg von $t = 2$ bis $t = 6$', 'Den Weg in den ersten $6$ Sekunden', 'Die Geschwindigkeit nach $6$ Sekunden', 'Die mittlere Geschwindigkeit von $t = 2$ bis $t = 6$'], t`Achte auf beide Grenzen.`, t`Geschwindigkeit mal Zeit ist Weg. Die Grenzen sagen, von wann bis wann.`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Im Tank sind schon $20$ Liter. Dann läuft Wasser mit der Rate $r(t)$ zu ($t$ in Minuten, $r$ in Litern pro Minute). Was gibt $\int_0^5 r(t)\,\mathrm dt$ an?`,
        optionen: ['Wie viele Liter in den ersten $5$ Minuten dazukommen.', 'Wie viele Liter nach $5$ Minuten im Tank sind.', 'Wie schnell das Wasser nach $5$ Minuten läuft.', 'Wie viele Liter im Mittel pro Minute dazukommen.'],
        richtig: 0,
        tipp: 'Die Fläche zeigt nur, was fließt. Weiß sie etwas von den $20$ Litern?',
        erklaerung: 'Das Integral zählt nur die Änderung. Die $20$ Liter vom Anfang kommen extra dazu.',
        varianten: [
          vm(t`Auf einem Parkplatz stehen $15$ Autos. $r(t)$ gibt an, wie viele pro Stunde dazukommen. Was gibt $\int_0^2 r(t)\,\mathrm dt$ an?`, ['Wie viele Autos in den $2$ Stunden dazukommen', 'Wie viele Autos nach $2$ Stunden dort stehen', 'Wie viele Autos nach $2$ Stunden pro Stunde kommen', 'Wie viele Autos im Mittel pro Stunde kommen'], t`Kennt das Integral die Autos vom Anfang?`, t`Das Integral zählt nur die Änderung. Die $15$ Autos kommen extra dazu.`),
          vm(t`In einem Tank sind $80$ Liter. Für die Rate $r(t)$ in Litern pro Minute gilt $\int_0^4 r(t)\,\mathrm dt = 30$. Was bedeutet das?`, ['In den ersten $4$ Minuten kommen $30$ Liter dazu.', 'Nach $4$ Minuten sind $30$ Liter im Tank.', 'Nach $4$ Minuten laufen $30$ Liter pro Minute.', 'Im Mittel laufen $30$ Liter pro Minute.'], t`Bestand, Rate oder Änderung?`, t`Das Integral der Rate ist die Änderung. Im Tank sind dann $110$ Liter.`),
        ],
      },
      {
        typ: 'animation',
        titel: 'Wasser läuft ab',
        anim: 'tank-bilanz',
        ersatz: t`Ist die Rate negativ, fließt Wasser ab. Diese Fläche liegt unter der Achse und zählt mit Minus: Erst kommen $2$ Liter dazu, dann gehen $2$ Liter weg. Die Bilanz ist $0$.`,
      },
      {
        typ: 'entdecken',
        titel: 'Wann ist die Bilanz wieder null?',
        text: 'Erst läuft Wasser zu, dann ab. Die Rate ist $r(t) = 3 - t$. Schiebe das Ende $b$ nach rechts und beobachte die Bilanz.',
        regler: [{ name: 'b', min: 0, max: 6, schritt: 1, start: 1, einheit: 'min' }],
        bild: ({ b }) => ({ hoehe: 180, x: [-0.4, 7], y: [-4, 4], linien: [{ x1: 0, y1: 3, x2: 6, y2: -3, farbe: PETROL, breite: 3 }], flaechen: [{ f: (x) => 3 - x, von: 0, bis: Math.min(b, 3) }, ...(b > 3 ? [{ f: (x: number) => 3 - x, von: 3, bis: b, farbe: ROT }] : [])], achseX: 't in min', achseY: 'l/min' }),
        anzeige: ({ b }) => t`Bilanz: $${z(3 * b - (b * b) / 2, 1)}$ Liter`,
        auftraege: [
          { text: 'Finde das Ende, bei dem am meisten Wasser dazugekommen ist.', pruefe: ({ b }) => b === 3 },
          { text: 'Finde das Ende, bei dem alles wieder abgeflossen ist.', pruefe: ({ b }) => b === 6 },
        ],
        merke: 'Fläche unter der Achse zählt negativ, denn dort fließt Wasser ab.',
      },
      {
        typ: 'eingabe',
        frage: t`Lies die Flächen ab. Wie groß ist $\int_0^3 (4 - 2t)\,\mathrm dt$?`,
        grafik: { hoehe: 190, x: [-0.5, 4], y: [-3, 5], linien: [{ x1: 0, y1: 4, x2: 3, y2: -2, farbe: PETROL, breite: 3 }], flaechen: [{ f: (x) => 4 - 2 * x, von: 0, bis: 2 }, { f: (x) => 4 - 2 * x, von: 2, bis: 3, farbe: ROT }], achseX: 't' },
        loesung: 3,
        tipp: 'Berechne beide Dreiecke einzeln. Welches zählt negativ?',
        erklaerung: t`Oben: $\frac12 \cdot 2 \cdot 4 = 4$
Unten: $\frac12 \cdot 1 \cdot 2 = 1$
Zusammen: $4 - 1 = 3$`,
        varianten: [
          vz(t`Über der Achse liegt eine Fläche von $6$, darunter eine von $2$. Wie groß ist das Integral über beide Stücke?`, 4, t`Welches Stück zählt negativ?`, t`$6 - 2 = 4$`),
          vz(t`Lies die Flächen ab. Wie groß ist $\int_0^5 (6 - 2t)\,\mathrm dt$?`, 5, t`Wo kreuzt die Gerade die Achse? Dort beginnt das zweite Dreieck.`, t`Oben: $\frac12 \cdot 3 \cdot 6 = 9$
Unten: $\frac12 \cdot 2 \cdot 4 = 4$
$9 - 4 = 5$`, { grafik: { hoehe: 190, x: [-0.5, 6], y: [-5, 7], linien: [{ x1: 0, y1: 6, x2: 5, y2: -4, farbe: PETROL, breite: 3 }], flaechen: [{ f: (x) => 6 - 2 * x, von: 0, bis: 3 }, { f: (x) => 6 - 2 * x, von: 3, bis: 5, farbe: ROT }], achseX: 't' } }),
        ],
      },
      {
        typ: 'rezept',
        titel: 'Neuen Bestand berechnen',
        wann: 'Wenn eine Rate gegeben ist und gefragt wird, wie viel am Ende da ist.',
        schritte: ['Anfangsbestand aus dem Text notieren.', 'Änderung als Integral der Rate bestimmen. Abfluss zählt negativ.', 'Beides addieren.', 'Antwortsatz mit Einheit.'],
        beispiel: {
          aufgabe: 'In einem Tank sind $100$ Liter. $8$ Minuten lang fließen $5$ Liter pro Minute ab. Wie viel ist dann noch drin?',
          loesung: ['Anfang: $100$ Liter', t`Änderung: $\int_0^8 (-5)\,\mathrm dt = -40$`, '$100 + (-40) = 60$', 'Es sind noch $60$ Liter im Tank.'],
        },
      },
      {
        typ: 'mc',
        frage: t`Welcher Ansatz passt? Um $10$ Uhr sind $200$ Personen in einem Park. $r(t)$ gibt an, wie viele Personen pro Stunde dazukommen ($t$ in Stunden nach $10$ Uhr). Wie viele sind um $13$ Uhr im Park?`,
        optionen: [t`$200 + \int_0^3 r(t)\,\mathrm dt$`, t`$\int_0^3 r(t)\,\mathrm dt$`, '$200 + r(3)$', t`$200 + \int_{10}^{13} r(t)\,\mathrm dt$`],
        richtig: 0,
        tipp: 'Wann beginnt $t$ zu zählen? Und waren schon Personen da?',
        erklaerung: 'Anfangsbestand plus Änderung. $t = 0$ ist $10$ Uhr, also ist $13$ Uhr $t = 3$. Das Integral allein wären nur die neu dazugekommenen Personen.',
        varianten: [
          vm(t`Welcher Ansatz passt? Im Tank sind $5$ Liter. $r(t)$ gibt an, wie viele Liter pro Minute dazukommen. Wie viele Liter sind nach $4$ Minuten im Tank?`, [t`$5 + \int_0^4 r(t)\,\mathrm dt$`, t`$\int_0^4 r(t)\,\mathrm dt$`, '$5 + r(4)$', t`$5 \cdot \int_0^4 r(t)\,\mathrm dt$`], t`War der Tank am Anfang leer?`, t`Anfangsbestand plus Änderung.`),
          vm(t`Welcher Ansatz passt? Um $8$ Uhr stehen $120$ Autos im Parkhaus. $r(t)$ gibt an, wie viele pro Stunde dazukommen ($t$ in Stunden nach $8$ Uhr). Wie viele stehen um $12$ Uhr dort?`, [t`$120 + \int_0^4 r(t)\,\mathrm dt$`, t`$\int_0^4 r(t)\,\mathrm dt$`, '$120 + r(4)$', t`$120 + \int_8^{12} r(t)\,\mathrm dt$`], t`Welche Uhrzeit gehört zu $t = 0$?`, t`$12$ Uhr ist $t = 4$. Zum Anfangsbestand kommt das Integral dazu.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Zurück zum Tank im Garten. $50$ Liter sind schon drin. Du drehst den Hahn auf: $10$ Minuten lang steigt der Zufluss gleichmäßig von $0$ auf $4$ Liter pro Minute, danach bleibt er $5$ Minuten gleich. Wie viele Liter kommen dazu?',
        grafik: { hoehe: 190, x: [-1, 17], y: [-0.5, 5], linien: [{ x1: 0, y1: 0, x2: 10, y2: 4, farbe: PETROL, breite: 3 }, { x1: 10, y1: 4, x2: 15, y2: 4, farbe: PETROL, breite: 3 }], flaechen: [{ f: (x) => 0.4 * x, von: 0, bis: 10 }, { f: () => 4, von: 10, bis: 15 }], achseX: 't in min', achseY: 'l/min' },
        loesung: 40,
        tipp: 'Zerlege die Fläche in zwei Figuren, die du kennst.',
        erklaerung: t`Dreieck: $\frac12 \cdot 10 \cdot 4 = 20$
Rechteck: $5 \cdot 4 = 20$
Es kommen $40$ Liter dazu.`,
        varianten: [
          vz(t`Du drehst den Hahn am Tank auf. $4$ Minuten lang steigt der Zufluss gleichmäßig von $0$ auf $3$ Liter pro Minute, dann bleibt er $2$ Minuten gleich. Wie viele Liter kommen dazu?`, 12, t`Mach eine Skizze und zerlege die Fläche.`, t`Dreieck: $\frac12 \cdot 4 \cdot 3 = 6$
Rechteck: $2 \cdot 3 = 6$
Zusammen: $12$ Liter`),
          vz(t`Du drehst den Hahn am Tank auf. $6$ Minuten lang steigt der Zufluss gleichmäßig von $0$ auf $5$ Liter pro Minute, dann bleibt er $4$ Minuten gleich. Wie viele Liter kommen dazu?`, 35, t`Wie sieht der Graph in den ersten Minuten aus, wie danach?`, t`Dreieck: $\frac12 \cdot 6 \cdot 5 = 15$
Rechteck: $4 \cdot 5 = 20$
Zusammen: $35$ Liter`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'In den Tank mit $50$ Litern sind also $40$ Liter dazugekommen. Der Zulauf ist zu, und du gießt den Garten: $20$ Minuten lang fließen $3$ Liter pro Minute aus dem Tank. Wie viele Liter sind am Ende noch drin?',
        loesung: 30,
        tipp: 'Geh das Rezept durch: Was war am Anfang da, was kam dazu, was ging weg?',
        erklaerung: t`Anfang: $50$ Liter
Zulauf: $+40$ Liter
Gießen: $20 \cdot (-3) = -60$ Liter
$50 + 40 - 60 = 30$
Es sind noch $30$ Liter im Tank.`,
        varianten: [
          vz(t`Im Tank sind $20$ Liter. Erst kommen $15$ Liter dazu. Dann fließen $5$ Minuten lang $2$ Liter pro Minute ab. Wie viele Liter sind am Ende drin?`, 25, t`Sammle erst alles, was dazukommt und was weggeht.`, t`Abfluss: $5 \cdot 2 = 10$ Liter
$20 + 15 - 10 = 25$`),
          vz(t`Im Tank sind $60$ Liter. $10$ Minuten lang steigt der Zufluss gleichmäßig von $0$ auf $6$ Liter pro Minute. Danach ist der Hahn zu, und $12$ Minuten lang fließen $4$ Liter pro Minute ab. Wie viele Liter sind am Ende drin?`, 42, t`Zufluss und Abfluss getrennt berechnen. Welche Figuren sind es?`, t`Zufluss: $\frac12 \cdot 10 \cdot 6 = 30$
Abfluss: $12 \cdot 4 = 48$
$60 + 30 - 48 = 42$`),
        ],
      },
      {
        typ: 'zuordnung',
        lk: true,
        frage: t`Das klappt nicht nur mit Wasser. Welche Größe ergibt das Integral über die Zeit?`,
        zeilen: [
          { label: '$v(t)$ in Metern pro Sekunde', optionen: ['Weg', 'Energie', 'Ladung'], richtig: 0 },
          { label: '$P(t)$ in Watt', optionen: ['Weg', 'Energie', 'Ladung'], richtig: 1 },
          { label: '$I(t)$ in Ampere', optionen: ['Weg', 'Energie', 'Ladung'], richtig: 2 },
        ],
        tipp: t`Nimm die Einheit mal Sekunden. $1\,\text{W} \cdot 1\,\text{s} = 1\,\text{J}$ und $1\,\text{A} \cdot 1\,\text{s} = 1\,\text{C}$.`,
        erklaerung: 'Geschwindigkeit mal Zeit ist Weg, Leistung mal Zeit ist Energie, Stromstärke mal Zeit ist Ladung. Die Fläche hat immer die Einheit „Hochachse mal Rechtsachse“.',
        varianten: [
          vo(t`Welche Größe ergibt das Integral über die Zeit?`, GROESSEN, [['$v(t)$ in Kilometern pro Stunde', 0], ['$P(t)$ in Kilowatt', 1]], t`Was bekommst du, wenn du mit der Zeit malnimmst?`, t`Geschwindigkeit mal Zeit ist Weg, Leistung mal Zeit ist Energie.`, LK),
          vo(t`Welche Einheit hat das Integral über die Zeit?`, ['Meter', 'Kilowattstunden', 'Coulomb'], [['Geschwindigkeit in m/s, Zeit in s', 0], ['Stromstärke in A, Zeit in s', 2], ['Leistung in kW, Zeit in h', 1]], t`Nimm beide Einheiten miteinander mal.`, t`m/s mal s ist m, A mal s ist C, kW mal h ist kWh.`, LK),
        ],
      },
    ],
  },
  {
    id: 'eigenschaften-des-integrals',
    titel: 'Eigenschaften des Integrals',
    kurz: 'Zerlegen, Faktoren herausziehen, Symmetrie nutzen',
    aufgaben: [
      {
        typ: 'eingabe',
        frage: 'Wie viel Strom liefert ein Solardach am Tag? Die Fläche unter der Leistung ist die Energie: bis zur ersten Wolke bei $t = 2$ sind es $5$ kWh, danach noch $3$ kWh. Wie viele kWh sind es von $t = 0$ bis $t = 6$?',
        grafik: { hoehe: 190, x: [-0.5, 7], y: [-0.5, 4], kurven: [{ f: (x) => 0.3 + 2.7 * Math.exp(-((x - 1.37) ** 2) / 2), farbe: PETROL, label: 'f', labelX: 2.4 }], achseX: 't in h', achseY: 'kW', flaechen: [{ f: (x) => 0.3 + 2.7 * Math.exp(-((x - 1.37) ** 2) / 2), von: 0, bis: 2 }, { f: (x) => 0.3 + 2.7 * Math.exp(-((x - 1.37) ** 2) / 2), von: 2, bis: 6, farbe: GOLD }], texte: [{ x: 1.1, y: 1.3, text: '5', groesse: 18, mitte: true }, { x: 3.1, y: 0.4, text: '3', groesse: 18, mitte: true }] },
        loesung: 8,
        tipp: 'Das Ganze besteht aus den beiden gefärbten Stücken.',
        erklaerung: t`$5 + 3 = 8$. Als Regel:
$\int_0^6 f(t)\,\mathrm dt = \int_0^2 f(t)\,\mathrm dt + \int_2^6 f(t)\,\mathrm dt$`,
        varianten: [
          vz(t`Ein Solardach liefert vormittags $4$ kWh und nachmittags $2$ kWh. Wie viele kWh sind es am ganzen Tag?`, 6, t`Beide Flächen liegen über der Achse.`, t`$4 + 2 = 6$ kWh`),
          vz(t`Es gilt $\int_0^3 f(t)\,\mathrm dt = 7$, $\int_3^5 f(t)\,\mathrm dt = 4$ und $\int_5^8 f(t)\,\mathrm dt = 6$. Wie groß ist $\int_0^8 f(t)\,\mathrm dt$?`, 17, t`Passen die Grenzen lückenlos aneinander?`, t`Ja, also addieren: $7 + 4 + 6 = 17$.`),
        ],
      },
      {
        typ: 'entdecken',
        titel: 'Wo darf man teilen?',
        text: 'Verschiebe die Stelle $b$, an der die Fläche von $0$ bis $6$ geteilt wird. Achte auf die Summe.',
        regler: [{ name: 'b', min: 0, max: 6, schritt: 1, start: 1 }],
        bild: ({ b }) => ({ hoehe: 180, x: [-0.4, 7], y: [-0.5, 5], kurven: [{ f: (x) => x / 2 + 1, farbe: PETROL, label: 'f', labelX: 6.4 }], flaechen: [{ f: (x) => x / 2 + 1, von: 0, bis: b }, { f: (x) => x / 2 + 1, von: b, bis: 6, farbe: GOLD }] }),
        anzeige: ({ b }) => t`links $${z(b * b / 4 + b)}$ · rechts $${z(15 - b * b / 4 - b)}$ · Summe $15$`,
        auftraege: [
          { text: 'Teile die Fläche bei $b = 2$.', pruefe: ({ b }) => b === 2 },
          { text: 'Teile so, dass rechts noch $7$ übrig ist.', pruefe: ({ b }) => b === 4 },
        ],
        merke: 'Du kannst ein Integral an jeder Stelle teilen.',
      },
      {
        typ: 'eingabe',
        frage: t`Am nächsten Tag ist $\int_1^7 f(t)\,\mathrm dt = 10$ und $\int_1^4 f(t)\,\mathrm dt = 4$. Wie viele kWh kommen von $t = 4$ bis $t = 7$?`,
        loesung: 6,
        tipp: 'Das zweite Stück steckt im ersten. Was fehlt noch zum Ganzen?',
        erklaerung: '$10 - 4 = 6$. Du kannst ein Integral an jeder Stelle teilen.',
        varianten: [
          vz(t`Es gilt $\int_0^5 f(x)\,\mathrm dx = 8$ und $\int_0^2 f(x)\,\mathrm dx = 3$. Wie groß ist $\int_2^5 f(x)\,\mathrm dx$?`, 5, t`Mach eine Skizze. Welches Stück fehlt zum Ganzen?`, t`$8 - 3 = 5$`),
          vz(t`Es gilt $\int_0^8 f(x)\,\mathrm dx = 12$ und $\int_5^8 f(x)\,\mathrm dx = -3$. Wie groß ist $\int_0^5 f(x)\,\mathrm dx$?`, 15, t`Das bekannte Stück ist negativ. Was heißt das beim Abziehen?`, t`$12 - (-3) = 15$`),
        ],
      },
      {
        typ: 'animation',
        titel: 'Noch ein Dach und eine Garage',
        anim: 'solar-summe',
        ersatz: t`Ein zweites, gleiches Dach verdoppelt die Leistung und damit die Energie: $2 \cdot 4 = 8$ kWh. Die Garage bringt $2$ kWh dazu, zusammen sind es $10$ kWh.`,
      },
      {
        typ: 'info',
        titel: 'Faktor nach vorn ziehen',
        text: t`Doppelte Leistung heißt doppelte Energie. Darum darf ein Faktor vor das Integral:
$\int_a^b 2f(x)\,\mathrm dx = 2\int_a^b f(x)\,\mathrm dx$`,
      },
      {
        typ: 'eingabe',
        frage: t`Ein Solardach liefert an einem Tag $20$ kWh. Mit neuen Modulen ist die Leistung immer $1{,}5$-mal so hoch. Wie viele kWh sind es dann am Tag?`,
        loesung: 30,
        tipp: t`Der Faktor gilt zu jedem Zeitpunkt. Was darfst du mit ihm machen?`,
        erklaerung: t`Der Faktor kommt nach vorn:
$1{,}5 \cdot 20 = 30$ kWh`,
        varianten: [
          vz(t`Ein Dach liefert $6$ kWh am Tag. Wie viele kWh liefert ein Dach, das immer die doppelte Leistung hat?`, 12, t`Was macht der Faktor mit der Fläche?`, t`$2 \cdot 6 = 12$ kWh`),
          vz(t`Es gilt $\int_0^4 f(x)\,\mathrm dx = 8$. Wie groß ist $\int_0^4 2{,}5 \cdot f(x)\,\mathrm dx$?`, 20, t`Wohin darf der Faktor?`, t`$2{,}5 \cdot 8 = 20$`),
        ],
      },
      {
        typ: 'info',
        titel: 'Summen einzeln integrieren',
        text: t`Jeder Summand bekommt sein eigenes Integral:
$\int_a^b \big(f(x) + g(x)\big)\,\mathrm dx$
$= \int_a^b f(x)\,\mathrm dx + \int_a^b g(x)\,\mathrm dx$`,
      },
      {
        typ: 'eingabe',
        frage: t`Ein Dach liefert $\int_0^3 f(t)\,\mathrm dt = 4$. Ein Kühlschrank verbraucht Strom, darum ist $\int_0^3 g(t)\,\mathrm dt = -1$. Berechne die Bilanz für zwei Dächer und drei Kühlschränke: $\int_0^3 \big(2f(t) + 3g(t)\big)\,\mathrm dt$.`,
        loesung: 5,
        tipp: 'Erst zerlegen, dann die Faktoren nach vorn ziehen.',
        erklaerung: '$2 \\cdot 4 + 3 \\cdot (-1) = 8 - 3 = 5$. Es bleiben $5$ kWh übrig.',
        varianten: [
          vz(t`Es gilt $\int_0^2 f(x)\,\mathrm dx = 4$ und $\int_0^2 g(x)\,\mathrm dx = 3$. Berechne $\int_0^2 \big(f(x) + g(x)\big)\,\mathrm dx$.`, 7, t`Was darfst du mit einer Summe machen?`, t`$4 + 3 = 7$`),
          vz(t`Es gilt $\int_1^4 f(x)\,\mathrm dx = 5$ und $\int_1^4 g(x)\,\mathrm dx = 3$. Berechne $\int_1^4 \big(3f(x) - 4g(x)\big)\,\mathrm dx$.`, 3, t`Erst zerlegen, dann die Faktoren. Achte auf das Minus.`, t`$3 \cdot 5 - 4 \cdot 3$
$= 15 - 12 = 3$`),
        ],
      },
      {
        typ: 'info',
        titel: 'Grenzen tauschen',
        text: t`Läuft ein Film rückwärts, wird aus Laden Entladen. Beim Integral ist es genauso: Vertauschst du die Grenzen, ändert sich das Vorzeichen.
$\int_b^a f(x)\,\mathrm dx = -\int_a^b f(x)\,\mathrm dx$
Sind beide Grenzen gleich, ist das Integral $0$, denn es vergeht keine Zeit.`,
      },
      {
        typ: 'mc',
        frage: t`Es gilt $\int_2^5 f(x)\,\mathrm dx = 7$. Wie groß ist $\int_5^2 3f(x)\,\mathrm dx$?`,
        optionen: ['$-21$', '$21$', '$-7$', '$10$'],
        richtig: 0,
        tipp: 'Hier brauchst du zwei Regeln. Schau auf den Faktor und auf die Grenzen.',
        erklaerung: t`Der Faktor kommt nach vorn, die getauschten Grenzen geben ein Minus:
$3 \cdot (-7) = -21$`,
        varianten: [
          vm(t`Es gilt $\int_1^4 f(x)\,\mathrm dx = 5$. Wie groß ist $\int_4^1 f(x)\,\mathrm dx$?`, ['$-5$', '$5$', '$0$', t`$\frac15$`], t`Was ist anders als beim ersten Integral?`, t`Die Grenzen sind getauscht, also wechselt das Vorzeichen.`),
          vm(t`Es gilt $\int_0^3 f(x)\,\mathrm dx = -4$. Wie groß ist $\int_3^0 2f(x)\,\mathrm dx$?`, ['$8$', '$-8$', '$4$', '$-2$'], t`Schau auf den Faktor, die Grenzen und das Vorzeichen.`, t`$2 \cdot \big(-(-4)\big) = 8$`),
        ],
      },
      {
        typ: 'animation',
        titel: 'Vormittag und Nachmittag',
        text: 'Leg $t = 0$ auf $12$ Uhr mittags. Dann liegt der Vormittag links und der Nachmittag rechts der $y$-Achse.',
        anim: 'integral-symmetrie',
        ersatz: t`Ist der Graph achsensymmetrisch, sind beide Hälften gleich groß: $2 \cdot 5 = 10$. Ist er punktsymmetrisch zum Ursprung, heben sie sich auf: $5 - 5 = 0$.`,
      },
      {
        typ: 'entdecken',
        titel: 'Wann heben sich die Flächen auf?',
        text: 'Hier ist $f(x) = x$. Die Fläche beginnt bei $-3$. Schiebe die obere Grenze $b$ nach rechts.',
        regler: [{ name: 'b', min: -3, max: 4, schritt: 1, start: -1 }],
        bild: ({ b }) => ({ hoehe: 180, x: [-4, 5], y: [-4, 5], kurven: [{ f: (x) => x, farbe: PETROL, label: 'f', labelX: 4.4 }], flaechen: [{ f: (x) => x, von: -3, bis: Math.min(b, 0), farbe: ROT }, ...(b > 0 ? [{ f: (x: number) => x, von: 0, bis: b }] : [])] }),
        anzeige: ({ b }) => t`Integral: $${z((b * b - 9) / 2, 1)}$`,
        auftraege: [
          { text: 'Finde die Grenze, bei der das Integral $0$ ist und trotzdem Fläche zu sehen ist.', pruefe: ({ b }) => b === 3 },
          { text: 'Mach das Integral positiv.', pruefe: ({ b }) => b === 4 },
        ],
        merke: 'Ist der Graph punktsymmetrisch zum Ursprung, heben sich links und rechts gleich breite Stücke auf.',
      },
      {
        typ: 'mc',
        frage: t`Ein Akku entlädt sich vor $12$ Uhr und lädt danach: $p(t) = t^3$. Wie groß ist die Bilanz $\int_{-2}^{2} t^3\,\mathrm dt$? Schau auf das Bild, du musst nicht rechnen.`,
        grafik: { hoehe: 190, x: [-2.6, 2.6], y: [-9, 9], kurven: [{ f: (x) => x ** 3, farbe: PETROL, label: 'p', labelX: 1.7 }], achseX: 't', achseY: 'p', flaechen: [{ f: (x) => x ** 3, von: 0, bis: 2 }, { f: (x) => x ** 3, von: -2, bis: 0, farbe: ROT }] },
        optionen: ['$0$', '$8$', '$4$', '$16$'],
        richtig: 0,
        tipp: 'Vergleiche die linke und die rechte Fläche. Welche zählt negativ?',
        erklaerung: 'Der Graph ist punktsymmetrisch zum Ursprung. Links und rechts liegen gleich große Flächen mit verschiedenem Vorzeichen, sie heben sich auf.',
        varianten: [
          vm(t`Wie groß ist $\int_{-1}^{1} x\,\mathrm dx$? Du musst nicht rechnen.`, ['$0$', '$1$', '$2$', '$0{,}5$'], t`Stell dir die Gerade links und rechts vom Ursprung vor.`, t`Links und rechts liegen gleich große Dreiecke, das linke zählt negativ.`),
          vm(t`Wie groß ist $\int_{-3}^{3} \sin x\,\mathrm dx$? Du musst nicht rechnen.`, ['$0$', '$2$', '$-2$', '$6$'], t`Welche Symmetrie hat der Graph der Sinusfunktion?`, t`Er ist punktsymmetrisch zum Ursprung. Die beiden Teile heben sich auf.`),
        ],
      },
      {
        typ: 'mc',
        frage: 'Welche dieser „Regeln“ ist falsch?',
        optionen: [
          t`$\int_a^b f(x) \cdot g(x)\,\mathrm dx = \int_a^b f(x)\,\mathrm dx \cdot \int_a^b g(x)\,\mathrm dx$`,
          t`$\int_a^b \big(f(x) - g(x)\big)\,\mathrm dx = \int_a^b f(x)\,\mathrm dx - \int_a^b g(x)\,\mathrm dx$`,
          t`$\int_a^b 5f(x)\,\mathrm dx = 5\int_a^b f(x)\,\mathrm dx$`,
          t`$\int_a^c f(x)\,\mathrm dx = \int_a^b f(x)\,\mathrm dx + \int_b^c f(x)\,\mathrm dx$`,
        ],
        richtig: 0,
        tipp: 'Probiere $f(x) = g(x) = 1$ auf dem Intervall von $0$ bis $2$.',
        erklaerung: t`Mit $f(x) = g(x) = 1$ von $0$ bis $2$ steht links $2$ und rechts $2 \cdot 2 = 4$. Produkte darf man nicht aufteilen.`,
        varianten: [
          vm(t`Es gilt $\int_0^2 f(x)\,\mathrm dx = 3$ und $\int_0^2 g(x)\,\mathrm dx = 4$. Welche Aussage stimmt sicher?`, [t`$\int_0^2 (f(x) + g(x))\,\mathrm dx = 7$`, t`$\int_0^2 f(x) \cdot g(x)\,\mathrm dx = 12$`, t`$\int_0^2 2f(x)\,\mathrm dx = 3$`, t`$\int_2^0 f(x)\,\mathrm dx = 3$`], t`Geh die Regeln der Reihe nach durch.`, t`Summen darf man einzeln integrieren. Für Produkte gibt es so eine Regel nicht.`),
          vm(t`Es gilt $\int_0^2 f(x)\,\mathrm dx = 2$ und $\int_0^2 g(x)\,\mathrm dx = 5$. Wie groß ist $\int_0^2 f(x) \cdot g(x)\,\mathrm dx$?`, ['Das kann man aus diesen Angaben nicht sagen.', '$10$', '$7$', '$2{,}5$'], t`Gibt es dafür eine Regel?`, t`Faktor für Faktor darf man nicht integrieren. Man müsste $f$ und $g$ kennen.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`An einem klaren Tag ist die Leistung des Dachs achsensymmetrisch, $t = 0$ ist $12$ Uhr. Es gilt $\int_0^4 f(t)\,\mathrm dt = 6$ und $\int_0^1 f(t)\,\mathrm dt = 2$. Wie viele kWh liefert das Dach von $8$ Uhr bis $13$ Uhr?`,
        loesung: 8,
        tipp: 'Übersetze die Uhrzeiten in Werte für $t$. Wo hilft dir die Symmetrie?',
        erklaerung: t`$\int_{-4}^{0} f(t)\,\mathrm dt = 6$ wegen der Symmetrie. Dazu kommt das Stück von $0$ bis $1$: $6 + 2 = 8$ kWh. Eine Stammfunktion hast du dafür nicht gebraucht.`,
        varianten: [
          vz(t`Der Graph von $f$ ist achsensymmetrisch zur $y$-Achse. Es gilt $\int_0^3 f(x)\,\mathrm dx = 7$. Wie groß ist $\int_{-3}^{3} f(x)\,\mathrm dx$?`, 14, t`Wie groß ist die linke Hälfte?`, t`Beide Hälften sind gleich groß: $2 \cdot 7 = 14$.`),
          vz(t`Die Leistung eines Dachs ist achsensymmetrisch, $t = 0$ ist $12$ Uhr. Es gilt $\int_0^5 f(t)\,\mathrm dt = 9$ und $\int_0^2 f(t)\,\mathrm dt = 4$ (in kWh). Wie viele kWh liefert das Dach von $10$ Uhr bis $17$ Uhr?`, 13, t`Übersetze die Uhrzeiten in Werte für $t$.`, t`Von $-2$ bis $0$: $4$ (Spiegelbild)
Von $0$ bis $5$: $9$
$4 + 9 = 13$ kWh`),
        ],
      },
    ],
  },
  {
    id: 'hauptsatz',
    titel: 'Hauptsatz',
    kurz: 'Integrale mit der Stammfunktion berechnen',
    aufgaben: [
      {
        typ: 'mc',
        frage: t`Ein Planschbecken wird gefüllt. Die Rate ist $r(t) = 0{,}3t^2 + 0{,}5$ ($t$ in Minuten, $r$ in Litern pro Minute). Wie viel Wasser kommt zwischen $t = 1$ und $t = 3$ dazu? Dreiecke passen hier nicht, also schätze erst einmal.`,
        grafik: { hoehe: 200, x: [-0.3, 3.5], y: [-0.4, 4], kurven: [{ f: (x) => (x < 0 ? NaN : 0.3 * x * x + 0.5), farbe: PETROL, label: 'r', labelX: 2.6 }], flaechen: [{ f: (x) => 0.3 * x * x + 0.5, von: 1, bis: 3 }], achseX: 't in min', achseY: 'l/min' },
        optionen: ['etwa $3{,}5$ Liter', 'etwa $1$ Liter', 'etwa $7$ Liter', 'etwa $10$ Liter'],
        richtig: 0,
        tipp: 'Die Fläche ist $2$ breit. Wie hoch ist sie ungefähr in der Mitte?',
        erklaerung: t`In der Mitte ist die Rate $r(2) = 1{,}7$. Das ergibt etwa $2 \cdot 1{,}7 = 3{,}4$ Liter. Gleich rechnest du es genau aus.`,
        varianten: [
          vm(t`Eine Fläche unter einer Kurve ist $3$ breit und in der Mitte etwa $2$ hoch. Wie groß ist sie ungefähr?`, ['etwa $6$', 'etwa $5$', 'etwa $2$', 'etwa $12$'], t`Welches Rechteck wäre ungefähr gleich groß?`, t`Breite mal mittlere Höhe: $3 \cdot 2 = 6$.`),
          vm(t`Die Rate ist $r(t) = 0{,}2t^2 + 1$ in Litern pro Minute. Wie viele Liter kommen ungefähr von $t = 0$ bis $t = 2$ dazu?`, ['etwa $2{,}5$ Liter', 'etwa $1$ Liter', 'etwa $5$ Liter', 'etwa $8$ Liter'], t`Wie hoch ist die Rate in der Mitte?`, t`In der Mitte ist $r(1) = 1{,}2$.
$2 \cdot 1{,}2 = 2{,}4$, also etwa $2{,}5$ Liter.`),
        ],
      },
      {
        typ: 'mc',
        frage: 'Rückblick: Welche Funktion ist eine Stammfunktion von $r(t) = 0{,}3t^2 + 0{,}5$?',
        optionen: ['$0{,}1t^3 + 0{,}5t$', '$0{,}6t$', '$0{,}3t^3 + 0{,}5t$', '$0{,}1t^3 + 0{,}5$'],
        richtig: 0,
        tipp: 'Mach mit deiner Antwort die Probe.',
        erklaerung: t`$0{,}3 : 3 = 0{,}1$, und aus $0{,}5$ wird $0{,}5t$.
Gleich siehst du, wozu du sie brauchst.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = 3x^2 + 1$?`, ['$x^3 + x$', '$6x$', '$3x^3 + x$', '$x^3 + 1$'], t`Mach die Probe durch Ableiten.`, t`Aus $3x^2$ wird $x^3$, aus $1$ wird $x$.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $r(t) = 0{,}6t^2 + 2$?`, ['$0{,}2t^3 + 2t$', '$1{,}2t$', '$0{,}6t^3 + 2t$', '$0{,}2t^3 + 2$'], t`Durch welche Zahl teilst du beim ersten Summanden?`, t`$0{,}6 : 3 = 0{,}2$, und aus $2$ wird $2t$.`),
        ],
      },
      {
        typ: 'animation',
        titel: 'Wie viel Wasser ist es genau?',
        text: 'Die Kurve ist die Rate von eben, hier heißt sie $f$.',
        anim: 'hauptsatz',
        ersatz: t`Bilde eine Stammfunktion $F$ von $f$. Dann ist $\int_a^b f(x)\,\mathrm dx = F(b) - F(a)$: alles bis zur oberen Grenze minus alles bis zur unteren.`,
      },
      {
        typ: 'entdecken',
        titel: 'Verschiebe die obere Grenze',
        text: t`Hier ist $f(x) = x$ und $F(x) = \frac12 x^2$. Die Fläche beginnt immer bei $1$. Wie weit geht sie nach rechts?`,
        regler: [{ name: 'b', min: 1, max: 5, schritt: 1, start: 2 }],
        bild: ({ b }) => ({ hoehe: 180, x: [-0.4, 6], y: [-0.5, 5.5], kurven: [{ f: (x) => x, farbe: PETROL, label: 'f', labelX: 5.3 }], flaechen: [{ f: (x) => x, von: 1, bis: b }] }),
        anzeige: ({ b }) => t`$F(${b}) - F(1) = ${z(b * b / 2, 1)} - 0{,}5 = ${z(b * b / 2 - 0.5, 1)}$`,
        auftraege: [
          { text: 'Mach die Fläche genau $4$ groß.', pruefe: ({ b }) => b === 3 },
          { text: 'Mach sie genau $12$ groß.', pruefe: ({ b }) => b === 5 },
        ],
        merke: 'Das Stück vor der unteren Grenze ziehst du immer ab.',
      },
      {
        typ: 'rezept',
        titel: 'Integral berechnen',
        wann: t`Für Integrale mit zwei Grenzen: $\int_a^b f(x)\,\mathrm dx$.`,
        schritte: ['Stammfunktion $F$ bilden.', 'Obere und untere Grenze einsetzen.', 'Abziehen: $F(b) - F(a)$. Negative Werte in Klammern setzen.'],
        beispiel: {
          aufgabe: t`Berechne $\int_1^3 2x\,\mathrm dx$.`,
          loesung: ['$F(x) = x^2$', '$F(3) = 9$ und $F(1) = 1$', t`$\big[x^2\big]_1^3 = 9 - 1 = 8$`],
        },
      },
      {
        typ: 'eingabe',
        frage: t`Berechne $\int_0^3 3x^2\,\mathrm dx$.`,
        loesung: 27,
        tipp: 'Welche Funktion ergibt abgeleitet $3x^2$?',
        erklaerung: '$F(x) = x^3$\n$F(3) - F(0) = 27 - 0 = 27$',
        varianten: [
          vz(t`Berechne $\int_0^4 2x\,\mathrm dx$.`, 16, t`Welche Funktion ergibt abgeleitet $2x$?`, t`$F(x) = x^2$
$F(4) - F(0) = 16 - 0 = 16$`),
          vz(t`Berechne $\int_1^2 4x^3\,\mathrm dx$.`, 15, t`Diesmal ist die untere Grenze nicht $0$. Was heißt das für das Ergebnis?`, t`$F(x) = x^4$
$F(2) - F(1) = 16 - 1 = 15$`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Berechne $\int_{-1}^{2} (3x^2 - 2x)\,\mathrm dx$.`,
        optionen: ['$6$', '$2$', '$-6$', '$18$'],
        richtig: 0,
        tipp: 'Setz die untere Grenze in Klammern ein. Was wird aus den Minuszeichen?',
        erklaerung: '$F(x) = x^3 - x^2$\n$F(2) = 8 - 4 = 4$\n$F(-1) = -1 - 1 = -2$\n$4 - (-2) = 6$',
        varianten: [
          vm(t`Berechne $\int_1^3 (2x + 1)\,\mathrm dx$.`, ['$10$', '$14$', '$12$', '$4$'], t`Beide Grenzen in die Stammfunktion einsetzen, dann abziehen.`, t`$F(x) = x^2 + x$
$F(3) = 12$ und $F(1) = 2$
$12 - 2 = 10$`),
          vm(t`Berechne $\int_{-2}^{1} (3x^2 - 4x)\,\mathrm dx$.`, ['$15$', '$-17$', '$17$', '$-15$'], t`Rechne $F(-2)$ in Ruhe mit Klammern aus.`, t`$F(x) = x^3 - 2x^2$
$F(1) = -1$
$F(-2) = -8 - 8 = -16$
$-1 - (-16) = 15$`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Jonas berechnet $\int_{-1}^{2} 3x^2\,\mathrm dx$ mit $F(x) = x^3$. Er schreibt: $8 - 1 = 7$. Wo steckt der Fehler?`,
        optionen: ['Er hat ein Minus verloren: $F(-1) = -1$. Richtig ist $8 - (-1) = 9$.', 'Die Stammfunktion ist falsch.', 'Er muss die untere minus die obere Grenze rechnen.', 'Es gibt keinen Fehler.'],
        richtig: 0,
        tipp: 'Prüfe jeden eingesetzten Wert einzeln.',
        erklaerung: '$(-1)^3 = -1$, also $8 - (-1) = 9$. Mit Klammern um negative Werte passiert dir das nicht.',
        varianten: [
          vm(t`Jonas berechnet $\int_{-2}^{1} 2x\,\mathrm dx$ mit $F(x) = x^2$. Er schreibt: $1 - (-4) = 5$. Wo steckt der Fehler?`, ['$F(-2)$ ist $4$, nicht $-4$. Richtig ist $1 - 4 = -3$.', 'Die Stammfunktion ist falsch.', 'Er muss die untere minus die obere Grenze rechnen.', 'Es gibt keinen Fehler.'], t`Setz $-2$ mit Klammern in $x^2$ ein.`, t`$(-2)^2 = 4$, also $1 - 4 = -3$.`),
          vm(t`Jonas berechnet $\int_{-2}^{1} 3x^2\,\mathrm dx$ mit $F(x) = x^3$. Er schreibt: $1 - 8 = -7$. Wo steckt der Fehler?`, ['$F(-2)$ ist $-8$. Richtig ist $1 - (-8) = 9$.', 'Die Stammfunktion ist falsch.', 'Er muss den Betrag nehmen, also $7$.', 'Es gibt keinen Fehler.'], t`Kann die Fläche unter $3x^2$ negativ zählen?`, t`$(-2)^3 = -8$, also $1 - (-8) = 9$.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Berechne $\int_{-1}^{2} (2x - 2)\,\mathrm dx$.`,
        loesung: -3,
        tipp: 'Obere Grenze minus untere Grenze. Ein Integral darf auch negativ sein.',
        erklaerung: '$F(x) = x^2 - 2x$\n$F(2) = 0$ und $F(-1) = 1 + 2 = 3$\n$0 - 3 = -3$\nHier überwiegt die Fläche unter der Achse.',
        varianten: [
          vz(t`Berechne $\int_0^2 (2x - 4)\,\mathrm dx$.`, -4, t`Auf welcher Seite der Achse liegt die Gerade hier?`, t`$F(x) = x^2 - 4x$
$F(2) - F(0) = 4 - 8 = -4$`),
          vz(t`Berechne $\int_{-2}^{1} (4x - 1)\,\mathrm dx$.`, -9, t`Setz die negative Grenze in Klammern ein.`, t`$F(x) = 2x^2 - x$
$F(1) = 1$
$F(-2) = 8 + 2 = 10$
$1 - 10 = -9$`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Das Becken hat ein Loch. $F(t)$ gibt an, wie viele Liter nach $t$ Minuten darin sind, $r$ ist die Rate. Es gilt $F(1) = 5$ und $F(4) = 3$. Wie groß ist $\int_1^4 r(t)\,\mathrm dt$?`,
        optionen: ['$-2$', '$2$', '$8$', 'Das geht nicht, weil man $C$ nicht kennt.'],
        richtig: 0,
        tipp: 'Obere Grenze minus untere Grenze. Das Ergebnis darf auch negativ sein.',
        erklaerung: '$F(4) - F(1) = 3 - 5 = -2$. Es sind $2$ Liter weniger im Becken. Das $C$ brauchst du nie, es fällt beim Abziehen weg.',
        varianten: [
          vm(t`$F$ ist eine Stammfunktion von $f$. Es gilt $F(0) = 2$ und $F(3) = 9$. Wie groß ist $\int_0^3 f(x)\,\mathrm dx$?`, ['$7$', '$11$', '$-7$', '$9$'], t`Welcher Schritt aus dem Rezept fehlt noch?`, t`$F(3) - F(0) = 9 - 2 = 7$`),
          vm(t`$F$ ist eine Stammfunktion von $f$. Es gilt $F(2) = -1$ und $F(6) = -5$. Wie groß ist $\int_2^6 f(x)\,\mathrm dx$?`, ['$-4$', '$4$', '$-6$', '$6$'], t`Setz negative Werte beim Abziehen in Klammern.`, t`$F(6) - F(2) = -5 - (-1) = -4$`),
        ],
      },
      {
        typ: 'mc',
        frage: 'Welcher Ansatz passt? $r(t)$ gibt an, wie viele Liter pro Minute ins Becken fließen. Gesucht ist, wie schnell das Wasser nach $3$ Minuten zufließt.',
        optionen: ['$r(3)$', t`$\int_0^3 r(t)\,\mathrm dt$`, "$r'(3)$", '$R(3)$ mit einer Stammfunktion $R$'],
        richtig: 0,
        tipp: 'Ist eine Menge gesucht oder die Rate selbst?',
        erklaerung: 'Die Rate ist schon gegeben, einsetzen reicht. Das Integral brauchst du erst, wenn nach der Menge gefragt ist.',
        varianten: [
          vm(t`Welcher Ansatz passt? $r(t)$ gibt an, wie viele Liter pro Minute ins Becken fließen. Gesucht ist, wie viele Liter in den ersten $5$ Minuten dazukommen.`, [t`$\int_0^5 r(t)\,\mathrm dt$`, '$r(5)$', t`$r'(5)$`, t`$5 \cdot r(5)$`], t`Menge oder Rate?`, t`Gesucht ist eine Menge, also das Integral der Rate.`),
          vm(t`Welcher Ansatz passt? $r(t)$ gibt an, wie viele Liter pro Minute ins Becken fließen. Gesucht ist, wie schnell sich diese Rate nach $3$ Minuten ändert.`, [t`$r'(3)$`, '$r(3)$', t`$\int_0^3 r(t)\,\mathrm dt$`, '$R(3)$ mit einer Stammfunktion $R$'], t`Lies genau: Gefragt ist die Änderung der Rate.`, t`Wie schnell sich etwas ändert, sagt die Ableitung.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Am nächsten Tag ist das Planschbecken leer. Du drehst den Hahn auf und wieder zu, die Rate ist $r(t) = 12t - 3t^2$ ($t$ in Minuten, $r$ in Litern pro Minute). Wie viele Liter laufen in den $4$ Minuten hinein?',
        grafik: { hoehe: 190, x: [-0.4, 5], y: [-1.5, 14], kurven: [{ f: nurWo(becken, (x) => x >= 0 && x <= 4), farbe: PETROL, label: 'r', labelX: 2.9 }], achseX: 't in min', achseY: 'l/min' },
        loesung: 32,
        tipp: 'Welche Grenzen hat das Integral? Dann das Rezept.',
        erklaerung: t`$R(t) = 6t^2 - t^3$
$R(4) = 96 - 64 = 32$ und $R(0) = 0$
Es laufen $32$ Liter hinein.`,
        varianten: [
          vz(t`Wasser fließt mit $r(t) = 10 - 2t$ in ein leeres Becken ($t$ in Minuten, $r$ in Litern pro Minute). Wie viele Liter sind es nach $5$ Minuten?`, 25, t`Aus einer Rate soll eine Menge werden.`, t`$\big[10t - t^2\big]_0^5 = 50 - 25 = 25$`),
          vz(t`Wasser fließt mit $r(t) = 18t - 6t^2$ in ein leeres Becken ($t$ in Minuten, $r$ in Litern pro Minute). Wie viele Liter sind es nach $3$ Minuten?`, 27, t`Welche Stammfunktion und welche Grenzen brauchst du?`, t`$\big[9t^2 - 2t^3\big]_0^3 = 81 - 54 = 27$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Stell dir vor, es wären vorher schon $40$ Liter im Becken gewesen, wieder mit $r(t) = 12t - 3t^2$. Wie viele Liter sind dann nach $2$ Minuten drin?',
        loesung: 56,
        tipp: 'Neuer Bestand: Was war da, was kam in dieser Zeit dazu?',
        erklaerung: t`$\big[6t^2 - t^3\big]_0^2 = 24 - 8 = 16$
$40 + 16 = 56$
Nach $2$ Minuten sind $56$ Liter im Becken.`,
        varianten: [
          vz(t`Im Becken sind $10$ Liter. Wasser fließt mit $r(t) = 4t$ dazu ($t$ in Minuten, $r$ in Litern pro Minute). Wie viele Liter sind nach $3$ Minuten drin?`, 28, t`Neuer Bestand: Welche zwei Teile gehören dazu?`, t`$\big[2t^2\big]_0^3 = 18$
$10 + 18 = 28$`),
          vz(t`Im Becken sind $100$ Liter. Durch ein Loch ändert sich der Inhalt mit $r(t) = -2t$ ($t$ in Minuten, $r$ in Litern pro Minute). Wie viele Liter sind nach $5$ Minuten drin?`, 75, t`Welches Vorzeichen hat die Änderung?`, t`$\big[-t^2\big]_0^5 = -25$
$100 - 25 = 75$`),
        ],
      },
      {
        typ: 'animation',
        lk: true,
        titel: 'Die Integralfunktion',
        text: t`Lässt du die untere Grenze $a$ fest und die obere Grenze $x$ wandern, entsteht die Integralfunktion $I_a(x) = \int_a^x f(t)\,\mathrm dt$. Es gilt $I_a(a) = 0$ und $I_a'(x) = f(x)$.`,
        anim: 'integralfunktion',
        ersatz: 'Zu jeder oberen Grenze $x$ gehört ein Flächenwert. Trägst du diese Werte auf, entsteht der Graph der Integralfunktion.',
      },
      {
        typ: 'mc',
        lk: true,
        frage: t`$I_2(x) = \int_2^x (t^2 + 1)\,\mathrm dt$. Wie groß ist $I_2'(3)$?`,
        optionen: ['$10$', t`$\frac{22}{3}$`, '$6$', '$5$'],
        richtig: 0,
        tipp: 'Du brauchst keine Stammfunktion. Was ist die Ableitung einer Integralfunktion?',
        erklaerung: t`$I_2'(x) = f(x) = x^2 + 1$
$I_2'(3) = 9 + 1 = 10$
Die untere Grenze $2$ spielt für die Ableitung keine Rolle.`,
        varianten: [
          vm(t`$I_1(x) = \int_1^x 2t\,\mathrm dt$. Wie groß ist $I_1'(4)$?`, ['$8$', '$15$', '$16$', '$2$'], t`Gefragt ist die Ableitung, nicht der Flächenwert.`, t`$I_1'(x) = 2x$, also $I_1'(4) = 8$.`, LK),
          vm(t`$I_0(x) = \int_0^x (t^3 - t)\,\mathrm dt$. Wie groß ist $I_0'(2)$?`, ['$6$', '$2$', '$11$', '$8$'], t`Welche Funktion ist die Ableitung einer Integralfunktion?`, t`$I_0'(x) = x^3 - x$
$I_0'(2) = 8 - 2 = 6$`, LK),
        ],
      },
      {
        typ: 'mc',
        lk: true,
        frage: 'Alle vier Funktionen sind Stammfunktionen von $f(x) = 2x$. Welche ist keine Integralfunktion $I_a$ von $f$, egal welches $a$ man nimmt?',
        optionen: ['$x^2 + 1$', '$x^2 - 4$', '$x^2 - 9$', '$x^2$'],
        richtig: 0,
        tipp: 'Welchen Wert hat jede Integralfunktion an ihrer unteren Grenze?',
        erklaerung: t`Es gilt $I_a(a) = 0$, eine Integralfunktion braucht also eine Nullstelle. $x^2 + 1$ wird nie $0$. Die anderen haben eine, zum Beispiel $x^2 - 4 = \int_2^x 2t\,\mathrm dt$.`,
        varianten: [
          vm(t`$I_3(x) = \int_3^x f(t)\,\mathrm dt$. Wie groß ist $I_3(3)$?`, ['$0$', '$3$', '$f(3)$', 'Das hängt von $f$ ab.'], t`Wie breit ist die Fläche von $3$ bis $3$?`, t`Die Fläche hat keine Breite, also ist der Wert $0$.`, LK),
          vm(t`Alle vier Funktionen sind Stammfunktionen von $f(x) = 4x$. Welche ist keine Integralfunktion $I_a$ von $f$, egal welches $a$ man nimmt?`, ['$2x^2 + 3$', '$2x^2 - 2$', '$2x^2 - 8$', '$2x^2$'], t`Was muss jede Integralfunktion irgendwo haben?`, t`Sie braucht eine Nullstelle, denn $I_a(a) = 0$. $2x^2 + 3$ hat keine.`, LK),
        ],
      },
    ],
  },
  {
    id: 'flacheninhalte',
    titel: 'Flächeninhalte',
    kurz: 'Flächen mit der Achse und zwischen zwei Graphen',
    aufgaben: [
      {
        typ: 'mc',
        frage: t`Im Garten soll ein Folientunnel für Tomaten stehen, $10$ Meter lang. Er hat überall denselben Querschnitt. Oben begrenzt ihn der Graph von $f(x) = 3 - \frac34 x^2$, unten die $x$-Achse. Du willst wissen, wie viel Luft hineinpasst. Was berechnest du zuerst?`,
        grafik: { hoehe: 190, x: [-3, 3], y: [-0.5, 4], kurven: [{ f: nurWo(tunnel, (x) => Math.abs(x) <= 2), farbe: PETROL }] },
        optionen: ['Den Flächeninhalt des Querschnitts', 'Die Höhe mal die Länge', 'Die Steigung am Rand', 'Die Länge des Bogens'],
        richtig: 0,
        tipp: 'Stell dir vor, du schneidest den Tunnel quer durch. Was siehst du?',
        erklaerung: 'Volumen ist Querschnitt mal Länge. Den Querschnitt bekommst du mit einem Integral. Vorher klären wir, wann Integral und Flächeninhalt wirklich gleich sind.',
        varianten: [
          vm(t`Eine Regenrinne hat überall denselben Querschnitt. Seinen Flächeninhalt $A$ kennst du schon. Wie bekommst du das Volumen?`, ['$A$ mal Länge der Rinne', '$A$ plus Länge der Rinne', '$A$ mal $A$', 'Umfang des Querschnitts mal Länge'], t`Denk an einen Quader: Grundfläche und was noch?`, t`Volumen ist Querschnitt mal Länge.`),
          vm(t`Ein Erdwall ist $50$ Meter lang. Sein Querschnitt liegt zwischen dem Graphen von $f$ und der $x$-Achse von $0$ bis $6$, $f$ ist dort positiv. Welcher Ansatz passt für sein Volumen?`, [t`$50 \cdot \int_0^6 f(x)\,\mathrm dx$`, t`$\int_0^6 f(x)\,\mathrm dx$`, t`$\int_0^{50} f(x)\,\mathrm dx$`, t`$50 \cdot f(6)$`], t`Was ist der Querschnitt, was die Länge?`, t`Das Integral ist der Querschnitt. Mal Länge ergibt das Volumen.`),
        ],
      },
      {
        typ: 'entdecken',
        titel: 'Integral oder Flächeninhalt?',
        text: t`Hier ist $f(x) = x - 2$. Schiebe die obere Grenze $b$ nach rechts und vergleiche $\int_0^b f(x)\,\mathrm dx$ mit dem Flächeninhalt.`,
        regler: [{ name: 'b', min: 0, max: 4, schritt: 1, start: 1 }],
        bild: ({ b }) => ({ hoehe: 180, x: [-0.5, 4.8], y: [-3, 3], kurven: [{ f: (x) => x - 2, farbe: PETROL, label: 'f', labelX: 4.3 }], flaechen: [{ f: (x) => x - 2, von: 0, bis: Math.min(b, 2), farbe: ROT }, ...(b > 2 ? [{ f: (x: number) => x - 2, von: 2, bis: b }] : [])] }),
        anzeige: ({ b }) => t`Integral $${z(b * b / 2 - 2 * b, 1)}$ · Flächeninhalt $${z(b <= 2 ? 2 * b - b * b / 2 : 2 + (b - 2) ** 2 / 2, 1)}$`,
        auftraege: [
          { text: 'Geh bis zur Nullstelle.', pruefe: ({ b }) => b === 2 },
          { text: 'Finde die Grenze, bei der das Integral wieder $0$ ist.', pruefe: ({ b }) => b === 4 },
        ],
        merke: 'Im Integral heben sich Flächen über und unter der Achse auf. Ein Flächeninhalt ist nie negativ.',
      },
      {
        typ: 'eingabe',
        frage: t`Eine Funktion hat im Intervall von $0$ bis $6$ nur die Nullstelle $2$. Es gilt $\int_0^2 f(x)\,\mathrm dx = -5$ und $\int_2^6 f(x)\,\mathrm dx = 8$. Wie groß ist der Inhalt der Fläche zwischen Graph und $x$-Achse?`,
        loesung: 13,
        tipp: 'Gesucht ist nicht das Integral von $0$ bis $6$. Wie zählt die Fläche unter der Achse beim Flächeninhalt?',
        erklaerung: 'Von beiden Werten den Betrag nehmen: $5 + 8 = 13$.\nWer $3$ hat, hat das Integral berechnet.',
        varianten: [
          vz(t`$f$ hat zwischen $0$ und $3$ nur die Nullstelle $1$. Es gilt $\int_0^1 f(x)\,\mathrm dx = -2$ und $\int_1^3 f(x)\,\mathrm dx = 4$. Wie groß ist der Flächeninhalt zwischen Graph und $x$-Achse?`, 6, t`Kann ein Flächeninhalt negativ sein?`, t`$2 + 4 = 6$`),
          vz(t`$f$ hat zwischen $0$ und $7$ nur die Nullstellen $2$ und $5$. Es gilt $\int_0^2 f(x)\,\mathrm dx = 6$, $\int_2^5 f(x)\,\mathrm dx = -4$ und $\int_5^7 f(x)\,\mathrm dx = 1$. Wie groß ist der Flächeninhalt zwischen Graph und $x$-Achse?`, 11, t`Welches Stück liegt unter der Achse?`, t`$6 + 4 + 1 = 11$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Rückblick: Berechne $\int_{-1}^{1} 3x^2\,\mathrm dx$.`,
        loesung: 2,
        tipp: t`Obere minus untere Grenze. Vergiss die Klammern nicht.`,
        erklaerung: t`$F(x) = x^3$
$F(1) - F(-1) = 1 - (-1) = 2$`,
        varianten: [
          vz(t`Berechne $\int_0^1 8x\,\mathrm dx$.`, 4, t`Welche Funktion ergibt abgeleitet $8x$?`, t`$F(x) = 4x^2$
$F(1) - F(0) = 4 - 0 = 4$`),
          vz(t`Berechne $\int_{-2}^{0} (2x + 1)\,\mathrm dx$.`, -2, t`Diesmal ist die obere Grenze $0$. Was bleibt vom Abziehen übrig?`, t`$F(x) = x^2 + x$
$F(0) = 0$ und $F(-2) = 4 - 2 = 2$
$0 - 2 = -2$`),
        ],
      },
      {
        typ: 'rezept',
        titel: 'Fläche zwischen Graph und x-Achse',
        wann: 'Wenn nach dem Flächeninhalt gefragt ist, nicht nach dem Integral.',
        schritte: ['Nullstellen im Intervall bestimmen.', 'Von Nullstelle zu Nullstelle einzeln integrieren.', 'Von jedem Ergebnis den Betrag nehmen und addieren.'],
        beispiel: {
          aufgabe: 'Fläche zwischen dem Graphen von $f(x) = x^2 - 1$ und der $x$-Achse von $0$ bis $2$.',
          loesung: [t`$x^2 - 1 = 0$ hat im Intervall die Lösung $x = 1$.`, t`$\int_0^1 f(x)\,\mathrm dx = -\frac23$ und $\int_1^2 f(x)\,\mathrm dx = \frac43$`, t`$A = \frac23 + \frac43 = 2$`],
        },
      },
      {
        typ: 'eingabe',
        frage: 'Berechne den Inhalt der Fläche zwischen dem Graphen von $f(x) = 3x^2 - 3$ und der $x$-Achse von $0$ bis $2$.',
        grafik: { hoehe: 190, x: [-0.5, 2.5], y: [-4, 10], kurven: [{ f: (x) => 3 * x * x - 3, farbe: PETROL, label: 'f', labelX: 1.7 }], flaechen: [{ f: (x) => 3 * x * x - 3, von: 0, bis: 1, farbe: ROT }, { f: (x) => 3 * x * x - 3, von: 1, bis: 2 }] },
        loesung: 6,
        tipp: 'An welcher Stelle musst du die Fläche teilen?',
        erklaerung: t`Nullstelle: $x = 1$, Stammfunktion: $F(x) = x^3 - 3x$
Von $0$ bis $1$: $-2$
Von $1$ bis $2$: $4$
$A = 2 + 4 = 6$`,
        varianten: [
          vz(t`Berechne den Inhalt der Fläche zwischen dem Graphen von $f(x) = 2x - 2$ und der $x$-Achse von $0$ bis $3$.`, 5, t`Suche zuerst die Nullstelle.`, t`Nullstelle: $x = 1$, $F(x) = x^2 - 2x$
Von $0$ bis $1$: $-1$
Von $1$ bis $3$: $4$
$A = 1 + 4 = 5$`),
          vz(t`Berechne den Inhalt der Fläche zwischen dem Graphen von $f(x) = 6x^2 - 6$ und der $x$-Achse von $0$ bis $2$.`, 12, t`Wechselt die Funktion im Intervall das Vorzeichen?`, t`Nullstelle: $x = 1$, $F(x) = 2x^3 - 6x$
Von $0$ bis $1$: $-4$
Von $1$ bis $2$: $4 - (-4) = 8$
$A = 4 + 8 = 12$`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Jonas sucht den Inhalt der Fläche zwischen $f(x) = x^2 - 4$ und der $x$-Achse von $0$ bis $3$. Er rechnet $\int_0^3 (x^2 - 4)\,\mathrm dx = -3$ und sagt: „Betrag nehmen, also $3$ m².“ Was sagst du dazu?`,
        grafik: { hoehe: 190, x: [-0.5, 3.6], y: [-5, 6], kurven: [{ f: (x) => x * x - 4, farbe: PETROL, label: 'f', labelX: 2.6 }], flaechen: [{ f: (x) => x * x - 4, von: 0, bis: 2, farbe: ROT }, { f: (x) => x * x - 4, von: 2, bis: 3 }] },
        optionen: ['Falsch, er muss erst an der Nullstelle $x = 2$ teilen und dann die Beträge nehmen.', 'Richtig, der Betrag macht aus dem Integral den Flächeninhalt.', 'Falsch, der Inhalt ist $-3$ m².', 'Falsch, er darf nur das Stück über der Achse nehmen.'],
        richtig: 0,
        tipp: 'Was haben sich die beiden Teile in seinem Integral schon gegenseitig weggenommen?',
        erklaerung: t`Von $0$ bis $2$ kommt $-\frac{16}{3}$ heraus, von $2$ bis $3$ kommt $\frac73$ heraus. $A = \frac{16}{3} + \frac73 = \frac{23}{3} \approx 7{,}7$ m². Der Betrag am Ende kommt zu spät.`,
        varianten: [
          vm(t`Jonas sucht den Flächeninhalt zwischen $f(x) = x - 1$ und der $x$-Achse von $0$ bis $2$. Sein Integral ist $0$, also sagt er: „Der Inhalt ist $0$.“ Was sagst du dazu?`, ['Falsch, es sind zwei Dreiecke mit je $0{,}5$, zusammen $1$.', 'Richtig, Integral und Flächeninhalt sind dasselbe.', 'Falsch, nur das Stück über der Achse zählt: $0{,}5$.', 'Falsch, der Inhalt ist $2$.'], t`Zeichne die Gerade und zähle die Flächen.`, t`Im Integral heben sich beide Dreiecke auf. Beim Flächeninhalt zählen beide positiv.`),
          vm(t`Jonas sucht den Flächeninhalt zwischen $f(x) = 2x - 4$ und der $x$-Achse von $0$ bis $3$. Er rechnet $\int_0^3 (2x - 4)\,\mathrm dx = -3$ und nimmt den Betrag: $3$. Was sagst du dazu?`, ['Falsch, er muss bei $x = 2$ teilen: $4 + 1 = 5$.', 'Richtig, der Betrag macht daraus den Flächeninhalt.', 'Falsch, der Inhalt ist $-3$.', 'Falsch, nur das Stück über der Achse zählt: $1$.'], t`Wo liegt die Nullstelle?`, t`Von $0$ bis $2$: $-4$
Von $2$ bis $3$: $1$
$A = 4 + 1 = 5$`),
        ],
      },
      {
        typ: 'animation',
        titel: 'Ein Beet zwischen zwei Wegen',
        anim: 'flaeche-zwischen',
        ersatz: t`Ein schmaler Streifen ist so hoch wie der Abstand der Graphen: oben minus unten. Das Integral zählt alle Streifen zusammen. Wo die $x$-Achse liegt, ist egal.`,
      },
      {
        typ: 'entdecken',
        titel: 'Wie hoch ist der Streifen?',
        text: 'Ein anderes Beet liegt zwischen $f(x) = 4x - x^2$ und $g(x) = x$. Schiebe den Streifen von einer Schnittstelle zur anderen.',
        regler: [{ name: 'x', min: 0, max: 3, schritt: 0.5, start: 0.5 }],
        bild: ({ x }) => ({ hoehe: 190, x: [-0.4, 4], y: [-0.5, 5], kurven: [{ f: (v) => 4 * v - v * v, farbe: PETROL, label: 'f', labelX: 1.2 }, { f: (v) => v, farbe: GOLD, label: 'g', labelX: 3.6 }], flaechen: [{ f: (v) => 4 * v - v * v, g: (v) => v, von: 0, bis: 3 }], linien: [{ x1: x, y1: x, x2: x, y2: 4 * x - x * x, farbe: ROT, breite: 5 }] }),
        anzeige: ({ x }) => t`$f(x) - g(x) = ${z(4 * x - x * x)} - ${z(x)} = ${z(3 * x - x * x)}$`,
        auftraege: [
          { text: 'Finde eine Stelle, an der der Streifen $2$ hoch ist.', pruefe: ({ x }) => x === 1 || x === 2 },
          { text: 'Finde den höchsten Streifen.', pruefe: ({ x }) => x === 1.5 },
        ],
        merke: 'An den Schnittstellen ist der Streifen $0$ hoch. Dort beginnt und endet die Fläche.',
      },
      {
        typ: 'rezept',
        titel: 'Fläche zwischen zwei Graphen',
        wann: 'Wenn zwei Graphen eine Fläche einschließen.',
        schritte: ['Schnittstellen berechnen: $f(x) = g(x)$.', 'Klären, welcher Graph dazwischen oben liegt.', 'Oberer minus unterer integrieren.', 'Prüfen: Das Ergebnis ist positiv.'],
        beispiel: {
          aufgabe: 'Fläche zwischen $f(x) = 2x$ und $g(x) = x^2$.',
          loesung: ['$2x = x^2$ gilt für $x = 0$ und $x = 2$.', 'Bei $x = 1$ ist $f(1) = 2$ und $g(1) = 1$, also liegt $f$ oben.', t`$\int_0^2 (2x - x^2)\,\mathrm dx = \Big[x^2 - \frac13 x^3\Big]_0^2$`, t`$4 - \frac83 = \frac43$, positiv, passt.`],
        },
      },
      {
        typ: 'eingabe',
        frage: 'Berechne den Inhalt der Fläche, die die Graphen von $f(x) = x + 2$ und $g(x) = x^2$ einschließen.',
        grafik: { hoehe: 190, x: [-2.2, 3], y: [-1, 6], kurven: [{ f: (x) => x + 2, farbe: PETROL, label: 'f', labelX: 0.3 }, { f: (x) => x * x, farbe: GOLD, label: 'g', labelX: -1.6 }], flaechen: [{ f: (x) => x + 2, g: (x) => x * x, von: -1, bis: 2 }] },
        loesung: 4.5,
        toleranz: 0.01,
        tipp: 'Setz die Funktionen gleich. Welcher Graph liegt dazwischen oben?',
        erklaerung: t`Schnittstellen: $-1$ und $2$, oben liegt die Gerade.
$\Big[\frac12 x^2 + 2x - \frac13 x^3\Big]_{-1}^{2}$
$= \frac{10}{3} - \left(-\frac76\right) = 4{,}5$`,
        varianten: [
          vz(t`Die Graphen von $f(x) = 6x$ und $g(x) = x^2$ schneiden sich bei $0$ und $6$. Wie groß ist die Fläche dazwischen?`, 36, t`Setz eine Stelle dazwischen ein. Wer liegt oben?`, t`$\Big[3x^2 - \frac13 x^3\Big]_0^6$
$= 108 - 72 = 36$`),
          vz(t`Welchen Inhalt hat die Fläche, die die Graphen von $f(x) = 3x + 6$ und $g(x) = 3x^2$ einschließen?`, 13.5, t`Beim Gleichsetzen kannst du durch $3$ teilen.`, t`Schnittstellen: $-1$ und $2$, oben liegt $f$.
$\Big[\frac32 x^2 + 6x - x^3\Big]_{-1}^{2}$
$= 10 - (-3{,}5) = 13{,}5$`, { toleranz: 0.01 }),
        ],
      },
      {
        typ: 'mc',
        frage: 'Welcher Ansatz passt? Die Graphen von $f$ und $g$ schneiden sich bei $x = -1$, $x = 1$ und $x = 3$. Bei $x = 1$ wechselt, welcher oben liegt. Gesucht ist der Inhalt beider Beete zusammen.',
        grafik: { hoehe: 200, x: [-1.7, 3.7], y: [-0.5, 5], kurven: [{ f: (x) => 0.5 * x + 2 + 0.4 * (x + 1) * (x - 1) * (x - 3), farbe: PETROL, label: 'f', labelX: -0.45 }, { f: (x) => 0.5 * x + 2, farbe: GOLD, label: 'g', labelX: 2.1 }], flaechen: [{ f: (x) => 0.5 * x + 2 + 0.4 * (x + 1) * (x - 1) * (x - 3), g: (x) => 0.5 * x + 2, von: -1, bis: 1 }, { f: (x) => 0.5 * x + 2 + 0.4 * (x + 1) * (x - 1) * (x - 3), g: (x) => 0.5 * x + 2, von: 1, bis: 3 }] },
        optionen: [
          t`$\left|\int_{-1}^{1} (f(x) - g(x))\,\mathrm dx\right| + \left|\int_{1}^{3} (f(x) - g(x))\,\mathrm dx\right|$`,
          t`$\int_{-1}^{3} (f(x) - g(x))\,\mathrm dx$`,
          t`$\left|\int_{-1}^{3} (f(x) - g(x))\,\mathrm dx\right|$`,
          t`$\int_{-1}^{3} (f(x) + g(x))\,\mathrm dx$`,
        ],
        richtig: 0,
        tipp: 'Was passiert mit dem Vorzeichen von $f(x) - g(x)$ bei $x = 1$?',
        erklaerung: 'Bei $x = 1$ wechselt das Vorzeichen, die Teile würden sich sonst teilweise aufheben. Ein Betrag erst am Ende kommt zu spät.',
        varianten: [
          vm(t`Welcher Ansatz passt? Die Graphen von $f$ und $g$ schneiden sich nur bei $0$ und $4$. Dazwischen liegt $f$ oben. Gesucht ist der Inhalt der eingeschlossenen Fläche.`, [t`$\int_0^4 (f(x) - g(x))\,\mathrm dx$`, t`$\int_0^4 (g(x) - f(x))\,\mathrm dx$`, t`$\int_0^4 (f(x) + g(x))\,\mathrm dx$`, t`$\int_0^4 f(x)\,\mathrm dx$`], t`Wie hoch ist ein Streifen?`, t`Oberer minus unterer Graph, von Schnittstelle zu Schnittstelle.`),
          vm(t`Welcher Ansatz passt? Die Graphen von $f$ und $g$ schneiden sich bei $-2$, $0$ und $5$. Bei $0$ wechselt, welcher oben liegt. Gesucht ist der Inhalt der gesamten Fläche.`, [t`$\left|\int_{-2}^{0} (f(x) - g(x))\,\mathrm dx\right| + \left|\int_{0}^{5} (f(x) - g(x))\,\mathrm dx\right|$`, t`$\int_{-2}^{5} (f(x) - g(x))\,\mathrm dx$`, t`$\left|\int_{-2}^{5} (f(x) - g(x))\,\mathrm dx\right|$`, t`$\int_{-2}^{5} (f(x) + g(x))\,\mathrm dx$`], t`Was würde sich ohne Teilen gegenseitig aufheben?`, t`An der mittleren Schnittstelle wechselt das Vorzeichen, also dort teilen und zweimal den Betrag nehmen.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Es sind noch $9$ m² Rollrasen übrig. Sie sollen die Fläche zwischen $f(x) = 2x$ und der $x$-Achse von $0$ bis $k$ genau bedecken. Wie groß ist $k$?`,
        loesung: 3,
        tipp: 'Rechne wie immer, nur mit $k$ als oberer Grenze. Dann hast du eine Gleichung.',
        erklaerung: '$k^2 - 0^2 = 9$, also $k = 3$. Die Lösung $-3$ fällt weg, denn die Fläche geht von $0$ aus nach rechts.',
        varianten: [
          vz(t`$12$ m² Rollrasen sollen ein Rechteck bedecken: $f(x) = 3$ von $0$ bis $k$. Wie groß ist $k$?`, 4, t`Höhe und Fläche kennst du. Was fehlt?`, t`$3k = 12$, also $k = 4$.`),
          vz(t`Die Fläche zwischen $f(x) = 6x$ und der $x$-Achse von $0$ bis $k$ soll $75$ groß sein. Wie groß ist $k$ ($k > 0$)?`, 5, t`Rechne mit $k$ wie mit einer Zahl. Welche Gleichung entsteht?`, t`$3k^2 = 75$
$k^2 = 25$, also $k = 5$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Zurück zum Folientunnel mit $f(x) = 3 - \frac34 x^2$ (Angaben in Metern). Wie groß ist der Querschnitt in m²?`,
        grafik: { hoehe: 190, x: [-3, 3], y: [-0.5, 4], kurven: [{ f: nurWo(tunnel, (x) => Math.abs(x) <= 2), farbe: PETROL }], flaechen: [{ f: tunnel, von: -2, bis: 2 }] },
        loesung: 8,
        tipp: 'Wo trifft der Bogen auf den Boden? Das sind deine Grenzen.',
        erklaerung: t`Nullstellen: $-2$ und $2$
$\Big[3x - \frac14 x^3\Big]_{-2}^{2} = 4 - (-4) = 8$
Der Querschnitt ist $8$ m² groß.`,
        varianten: [
          vz(t`Der Graph von $f(x) = 3 - 3x^2$ schließt mit der $x$-Achse eine Fläche ein. Wie groß ist sie?`, 4, t`Zwischen welchen Stellen liegt die Fläche?`, t`Nullstellen: $-1$ und $1$
$\big[3x - x^3\big]_{-1}^{1} = 2 - (-2) = 4$`),
          vz(t`Ein Tunnel hat den Querschnitt zwischen $f(x) = 6 - \frac32 x^2$ und der $x$-Achse (in Metern). Wie viele m² sind das?`, 16, t`Wo trifft der Bogen den Boden?`, t`Nullstellen: $-2$ und $2$
$\Big[6x - \frac12 x^3\Big]_{-2}^{2} = 8 - (-8) = 16$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Der Folientunnel hat einen Querschnitt von $8$ m² und ist $10$ Meter lang. Wie viele m³ Luft passen hinein?',
        loesung: 80,
        tipp: 'Wie hängen Querschnitt, Länge und Volumen zusammen?',
        erklaerung: t`Querschnitt mal Länge:
$8 \cdot 10 = 80$
In den Tunnel passen $80$ m³ Luft.`,
        varianten: [
          vz(t`Der Querschnitt eines Tunnels ist $4$ m² groß, der Tunnel ist $5$ Meter lang. Wie viele m³ Luft passen hinein?`, 20, t`Wie rechnest du bei einem Quader?`, t`$4 \cdot 5 = 20$`),
          vz(t`Ein Folientunnel hat den Querschnitt zwischen $f(x) = 6 - \frac32 x^2$ und der $x$-Achse (in Metern). Er ist $3$ Meter lang. Wie viele m³ Luft passen hinein?`, 48, t`Zuerst der Querschnitt. Welche Grenzen brauchst du dafür?`, t`Querschnitt von $-2$ bis $2$: $16$ m²
$16 \cdot 3 = 48$`),
        ],
      },
    ],
  },
  {
    id: 'rotationskorper',
    titel: 'Rotationskörper',
    kurz: 'Volumen, wenn sich eine Fläche dreht',
    lk: true,
    aufgaben: [
      {
        typ: 'mc',
        frage: 'Wie viel Wasser passt in eine Vase? Wir fangen mit der einfachsten an: Die Fläche unter $f(x) = 2$ von $0$ bis $5$ dreht sich einmal um die $x$-Achse. Welcher Körper entsteht?',
        grafik: { hoehe: 180, x: [-0.5, 6], y: [-3, 3], kurven: [{ f: () => 2, farbe: PETROL, label: 'f', labelX: 5.5 }], flaechen: [{ f: () => 2, von: 0, bis: 5 }] },
        optionen: ['Ein liegender Zylinder mit Radius $2$ und Höhe $5$', 'Ein Kegel mit Radius $2$ und Höhe $5$', 'Ein Quader mit den Seiten $2$ und $5$', 'Ein liegender Zylinder mit Radius $5$ und Höhe $2$'],
        richtig: 0,
        tipp: 'Jeder Punkt des Graphen läuft auf einem Kreis um die Achse. Wie groß ist dieser Kreis?',
        erklaerung: 'Der Graph ist überall $2$ von der Achse entfernt. Das ist der Radius, und die Länge auf der Achse ist $5$.',
        varianten: [
          vm(t`Die Fläche unter $f(x) = 3$ von $0$ bis $4$ dreht sich um die $x$-Achse. Welcher Körper entsteht?`, ['Ein Zylinder mit Radius $3$ und Höhe $4$', 'Ein Zylinder mit Radius $4$ und Höhe $3$', 'Ein Kegel mit Radius $3$ und Höhe $4$', 'Eine Kugel mit Radius $3$'], t`Wie weit ist der Graph von der Achse weg?`, t`Der Abstand ist überall $3$, das ist der Radius.`),
          vm(t`Die Fläche unter $f(x) = x$ von $0$ bis $4$ dreht sich um die $x$-Achse. Welcher Körper entsteht?`, ['Ein Kegel mit Radius $4$ und Höhe $4$', 'Ein Zylinder mit Radius $4$ und Höhe $4$', 'Eine Kugel mit Radius $4$', 'Eine Pyramide mit Höhe $4$'], t`Wie ändert sich der Abstand zur Achse von links nach rechts?`, t`Der Radius wächst gleichmäßig von $0$ auf $4$. Das ist ein Kegel.`),
        ],
      },
      {
        typ: 'animation',
        titel: 'Eine Vase mit rundem Bauch',
        anim: 'rotationskoerper',
        ersatz: t`Dreht sich die Fläche unter dem Graphen um die $x$-Achse, entsteht ein Körper. Jede dünne Scheibe ist ein Kreis mit dem Radius $f(x)$. Das Integral zählt alle Scheiben zusammen.`,
      },
      {
        typ: 'entdecken',
        titel: 'Such eine Scheibe aus',
        text: t`Der Graph von $f(x) = \sqrt{x}$ dreht sich um die $x$-Achse. Schiebe die Scheibe nach rechts und beobachte ihren Radius.`,
        regler: [{ name: 'x', min: 0, max: 9, schritt: 1, start: 3 }],
        bild: ({ x }) => ({ hoehe: 190, x: [-0.6, 10], y: [-4, 4], kurven: [{ f: nurWo(Math.sqrt, (v) => v >= 0), farbe: PETROL, label: 'f', labelX: 8.4 }, { f: nurWo((v) => -Math.sqrt(v), (v) => v >= 0), farbe: PETROL, gestrichelt: true }], rechtecke: [{ x1: x - 0.1, y1: -Math.sqrt(x), x2: x + 0.1, y2: Math.sqrt(x), farbe: GOLD }] }),
        anzeige: ({ x }) => t`Radius $${Number.isInteger(Math.sqrt(x)) ? Math.sqrt(x) : t`\sqrt{${x}}`}$ · Kreisfläche $${x === 0 ? '0' : x === 1 ? t`\pi` : t`${x}\pi`}$`,
        auftraege: [
          { text: 'Finde die Scheibe mit Radius $2$.', pruefe: ({ x }) => x === 4 },
          { text: t`Finde die Scheibe mit der Fläche $9\pi$.`, pruefe: ({ x }) => x === 9 },
        ],
        merke: 'Der Funktionswert ist der Radius der Scheibe.',
      },
      {
        typ: 'mc',
        frage: 'Der Graph von $f(x) = x^2$ dreht sich um die $x$-Achse. Wie groß ist die Schnittfläche bei $x = 3$?',
        optionen: [t`$81\pi$`, t`$9\pi$`, t`$18\pi$`, '$81$'],
        richtig: 0,
        tipp: 'Wie weit ist der Graph bei $x = 3$ von der Achse entfernt?',
        erklaerung: t`Radius: $f(3) = 9$
Kreisfläche: $\pi \cdot 9^2 = 81\pi$`,
        varianten: [
          vm(t`Der Graph von $f(x) = x + 1$ dreht sich um die $x$-Achse. Wie groß ist die Scheibe bei $x = 2$?`, [t`$9\pi$`, t`$3\pi$`, t`$6\pi$`, '$9$'], t`Bestimme erst den Radius.`, t`Radius: $f(2) = 3$
Kreisfläche: $\pi \cdot 3^2 = 9\pi$`),
          vm(t`Der Graph von $f(x) = 2x^2$ dreht sich um die $x$-Achse. Wie groß ist die Scheibe bei $x = 2$?`, [t`$64\pi$`, t`$8\pi$`, t`$16\pi$`, t`$32\pi$`], t`Welche Zahl musst du quadrieren?`, t`Radius: $f(2) = 8$
Kreisfläche: $\pi \cdot 8^2 = 64\pi$`),
        ],
      },
      {
        typ: 'info',
        titel: 'Alle Scheiben zusammen',
        text: t`Jede Scheibe ist ein Kreis mit dem Radius $f(x)$. Das Volumen ist das Integral über alle Kreisflächen:
$V = \pi \int_a^b f(x)^2\,\mathrm dx$`,
      },
      {
        typ: 'mc',
        frage: t`Jonas berechnet die gerade Vase von eben ($f(x) = 2$, von $0$ bis $5$) so: $V = \pi \int_0^5 2\,\mathrm dx = 10\pi$. Als Zylinder sind es aber $20\pi$. Was hat er vergessen?`,
        optionen: [t`Er muss $f(x)$ quadrieren: $\pi \int_0^5 2^2\,\mathrm dx = 20\pi$.`, t`Er muss auch das $\pi$ quadrieren.`, t`Die obere Grenze muss $10$ sein.`, t`Nichts, der Zylinder ist falsch gerechnet.`],
        richtig: 0,
        tipp: 'Jede Scheibe ist ein Kreis. Wie groß ist eine Kreisfläche mit Radius $2$?',
        erklaerung: t`Die Kreisfläche ist $\pi \cdot 2^2$, nicht $\pi \cdot 2$. Also erst quadrieren, dann integrieren.`,
        varianten: [
          vm(t`Die Fläche unter $f(x) = 3$ von $0$ bis $2$ dreht sich um die $x$-Achse. Welcher Ansatz passt für das Volumen?`, [t`$\pi \int_0^2 3^2\,\mathrm dx$`, t`$\pi \int_0^2 3\,\mathrm dx$`, t`$\int_0^2 3^2\,\mathrm dx$`, t`$\pi^2 \int_0^2 3^2\,\mathrm dx$`], t`Was wird im Integral addiert: Radien oder Kreisflächen?`, t`Jede Scheibe hat die Fläche $\pi \cdot 3^2$.`),
          vm(t`Jonas berechnet für $f(x) = x$ von $0$ bis $2$: $V = \pi \cdot \left(\int_0^2 x\,\mathrm dx\right)^2 = 4\pi$. Wo steckt der Fehler?`, [t`Er quadriert zu spät. Richtig: $\pi \int_0^2 x^2\,\mathrm dx = \frac83\pi$.`, t`Er muss auch $\pi$ quadrieren.`, t`Er darf gar nicht quadrieren.`, t`Es gibt keinen Fehler.`], t`Vergleiche die Reihenfolge seiner Schritte mit der Formel.`, t`Erst quadrieren, dann integrieren: $\Big[\frac13 x^3\Big]_0^2 = \frac83$.`),
        ],
      },
      {
        typ: 'rezept',
        titel: 'Volumen eines Rotationskörpers',
        wann: t`Wenn sich eine Fläche um die $x$-Achse dreht: $V = \pi \int_a^b f(x)^2\,\mathrm dx$.`,
        schritte: ['$f(x)$ quadrieren und vereinfachen.', 'Integrieren und die Grenzen einsetzen.', t`Mal $\pi$ nehmen.`],
        beispiel: {
          aufgabe: 'Ein Trichter: $f(x) = x$ dreht sich zwischen $0$ und $3$ um die $x$-Achse.',
          loesung: ['$f(x)^2 = x^2$', t`$\int_0^3 x^2\,\mathrm dx = \Big[\frac13 x^3\Big]_0^3 = 9$`, t`$V = 9\pi$`],
        },
      },
      {
        typ: 'eingabe',
        frage: t`Eine Schale: Der Graph von $f(x) = \sqrt{x}$ dreht sich zwischen $0$ und $4$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`,
        loesung: 8,
        tipp: 'Was bleibt übrig, wenn du eine Wurzel quadrierst?',
        erklaerung: t`$\int_0^4 x\,\mathrm dx = \Big[\frac12 x^2\Big]_0^4 = 8$, also $V = 8\pi$.`,
        varianten: [
          vz(t`Der Graph von $f(x) = \sqrt{x}$ dreht sich zwischen $0$ und $2$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 2, t`Was passiert mit der Wurzel beim Quadrieren?`, t`$\Big[\frac12 x^2\Big]_0^2 = 2$`),
          vz(t`Der Graph von $f(x) = \sqrt{6x}$ dreht sich zwischen $0$ und $3$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 27, t`Welcher Term steht nach dem ersten Schritt im Integral?`, t`$f(x)^2 = 6x$
$\big[3x^2\big]_0^3 = 27$`),
        ],
      },
      {
        typ: 'mc',
        frage: 'Zur Erinnerung: Welche Funktion ist eine Stammfunktion von $9x^4$?',
        optionen: [t`$\frac95 x^5$`, '$36x^3$', '$9x^5$', t`$\frac94 x^5$`],
        richtig: 0,
        tipp: 'Exponent erhöhen, dann teilen. Durch welchen Exponenten?',
        erklaerung: t`Durch den neuen Exponenten $5$ teilen: $\frac95 x^5$.
Probe: $\frac95 \cdot 5x^4 = 9x^4$.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $x^4$?`, [t`$\frac15 x^5$`, '$4x^3$', '$x^5$', t`$\frac14 x^5$`], t`Erhöhen, dann teilen.`, t`Der neue Exponent ist $5$, durch ihn wird geteilt.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $16x^2$?`, [t`$\frac{16}{3} x^3$`, '$32x$', '$16x^3$', '$8x^3$'], t`Durch den alten oder den neuen Exponenten?`, t`Durch den neuen Exponenten $3$ teilen.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Der Graph von $f(x) = 3x^2$ dreht sich zwischen $0$ und $1$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`,
        loesung: 1.8,
        toleranz: 0.001,
        tipp: 'Quadriere den ganzen Term, nicht nur einen Teil davon.',
        erklaerung: t`$(3x^2)^2 = 9x^4$
$\Big[\frac95 x^5\Big]_0^1 = 1{,}8$
Wer $0{,}6$ hat, hat die $3$ nicht quadriert.`,
        varianten: [
          vz(t`Der Graph von $f(x) = 3x$ dreht sich zwischen $0$ und $1$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 3, t`Was ist $(3x)^2$?`, t`$(3x)^2 = 9x^2$
$\big[3x^3\big]_0^1 = 3$`),
          vz(t`Der Graph von $f(x) = 2x^2$ dreht sich zwischen $0$ und $1$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 0.8, t`Beide Faktoren werden quadriert.`, t`$(2x^2)^2 = 4x^4$
$\Big[\frac45 x^5\Big]_0^1 = 0{,}8$`, { toleranz: 0.001 }),
        ],
      },
      {
        typ: 'mc',
        frage: t`Welcher Ansatz passt? Der Graph von $f(x) = x^2 + 1$ dreht sich zwischen $0$ und $1$ um die $x$-Achse.`,
        optionen: [
          t`$\pi \int_0^1 (x^4 + 2x^2 + 1)\,\mathrm dx$`,
          t`$\pi \int_0^1 (x^4 + 1)\,\mathrm dx$`,
          t`$\pi \int_0^1 (x^2 + 1)\,\mathrm dx$`,
          t`$\pi \left(\int_0^1 (x^2 + 1)\,\mathrm dx\right)^2$`,
        ],
        richtig: 0,
        tipp: 'Denk beim Quadrieren an die binomische Formel.',
        erklaerung: t`$(x^2 + 1)^2 = x^4 + 2x^2 + 1$
Quadriert wird vor dem Integrieren, nicht danach.`,
        varianten: [
          vm(t`Welcher Ansatz passt? Der Graph von $f(x) = x + 1$ dreht sich zwischen $0$ und $2$ um die $x$-Achse.`, [t`$\pi \int_0^2 (x^2 + 2x + 1)\,\mathrm dx$`, t`$\pi \int_0^2 (x^2 + 1)\,\mathrm dx$`, t`$\pi \int_0^2 (x + 1)\,\mathrm dx$`, t`$\pi \left(\int_0^2 (x + 1)\,\mathrm dx\right)^2$`], t`Schreib das Quadrat als Produkt zweier Klammern.`, t`$(x + 1)^2 = x^2 + 2x + 1$`),
          vm(t`Welcher Ansatz passt? Der Graph von $f(x) = x^2 - 2$ dreht sich zwischen $0$ und $1$ um die $x$-Achse.`, [t`$\pi \int_0^1 (x^4 - 4x^2 + 4)\,\mathrm dx$`, t`$\pi \int_0^1 (x^4 - 4)\,\mathrm dx$`, t`$\pi \int_0^1 (x^4 + 4)\,\mathrm dx$`, t`$\pi \int_0^1 (x^4 - 4x^2 - 4)\,\mathrm dx$`], t`Zweite binomische Formel. Welches Vorzeichen hat das letzte Glied?`, t`$(x^2 - 2)^2 = x^4 - 4x^2 + 4$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Jetzt die Vase: Der Graph von $f(x) = \sqrt{2x + 1}$ dreht sich zwischen $0$ und $6$ um die $x$-Achse (Angaben in Zentimetern). Ihr Volumen ist $a \cdot \pi$. Wie groß ist $a$?`,
        grafik: { hoehe: 190, x: [-0.5, 7], y: [-5, 5], kurven: [{ f: nurWo((x) => Math.sqrt(2 * x + 1), (x) => x >= 0 && x <= 6), farbe: PETROL }, { f: nurWo((x) => -Math.sqrt(2 * x + 1), (x) => x >= 0 && x <= 6), farbe: PETROL }], linien: [{ x1: 0, y1: -1, x2: 0, y2: 1, farbe: PETROL, breite: 3 }] },
        loesung: 42,
        tipp: 'Was bleibt übrig, wenn du eine Wurzel quadrierst?',
        erklaerung: t`$f(x)^2 = 2x + 1$
$\big[x^2 + x\big]_0^6 = 36 + 6 = 42$
$V = 42\pi$`,
        varianten: [
          vz(t`Der Graph von $f(x) = \sqrt{x + 1}$ dreht sich zwischen $0$ und $4$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 12, t`Was steht nach dem Quadrieren noch da?`, t`$f(x)^2 = x + 1$
$\Big[\frac12 x^2 + x\Big]_0^4 = 8 + 4 = 12$`),
          vz(t`Der Graph von $f(x) = \sqrt{4x + 2}$ dreht sich zwischen $0$ und $5$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 60, t`Erst quadrieren, dann integrieren.`, t`$f(x)^2 = 4x + 2$
$\big[2x^2 + 2x\big]_0^5 = 50 + 10 = 60$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Die Vase hat also das Volumen $42\\pi$ cm³. Wie viele cm³ Wasser passen hinein? Runde auf ganze cm³. Die Dicke der Wand zählt nicht.',
        loesung: 132,
        toleranz: 0.5,
        tipp: t`Nimm dein Ergebnis und rechne $\pi$ als Zahl.`,
        erklaerung: t`$42\pi \approx 131{,}9$
In die Vase passen etwa $132$ cm³ Wasser.`,
        varianten: [
          vz(t`Ein Becher hat das Volumen $10\pi$ cm³. Wie viele cm³ sind das? Runde auf ganze cm³.`, 31, t`Welche Zahl ist $\pi$ ungefähr?`, t`$10\pi \approx 31{,}4$, also etwa $31$ cm³.`, { toleranz: 0.5 }),
          vz(t`Eine Vase entsteht, wenn sich der Graph von $f(x) = \sqrt{3x + 1}$ zwischen $0$ und $4$ um die $x$-Achse dreht (in Zentimetern). Wie viele cm³ passen hinein? Runde auf ganze cm³.`, 88, t`Geh das Rezept Schritt für Schritt durch und runde erst am Ende.`, t`$\Big[\frac32 x^2 + x\Big]_0^4 = 24 + 4 = 28$
$28\pi \approx 87{,}96$
Es passen etwa $88$ cm³ hinein.`, { toleranz: 0.5 }),
        ],
      },
    ],
  },
  {
    id: 'abschluss',
    titel: 'Gemischte Runde',
    kurz: 'Alles einmal durcheinander',
    aufgaben: [
      {
        typ: 'mc',
        frage: t`Um $9$ Uhr sind $30$ Personen im Museum. $r(t)$ gibt an, wie viele Personen pro Stunde dazukommen ($t$ in Stunden nach $9$ Uhr). Wie viele sind um $11$ Uhr da?`,
        grafik: { skizze: 'm6-museum' },
        optionen: [t`$30 + \int_0^2 r(t)\,\mathrm dt$`, t`$\int_0^2 r(t)\,\mathrm dt$`, '$30 + r(2)$', t`$30 + \int_9^{11} r(t)\,\mathrm dt$`],
        richtig: 0,
        tipp: 'Was war am Anfang da? Und wie lange läuft die Zeit?',
        erklaerung: 'Anfangsbestand plus Änderung. $11$ Uhr ist $t = 2$, weil $t$ ab $9$ Uhr zählt.',
        varianten: [
          vm(t`Ein Akku ist zu $20$ Prozent voll. $r(t)$ gibt an, wie viele Prozentpunkte pro Stunde dazukommen. Wie voll ist er nach $3$ Stunden?`, [t`$20 + \int_0^3 r(t)\,\mathrm dt$`, t`$\int_0^3 r(t)\,\mathrm dt$`, '$20 + r(3)$', t`$20 \cdot \int_0^3 r(t)\,\mathrm dt$`], t`Anfang und Änderung, wie gehören sie zusammen?`, t`Anfangsbestand plus Integral der Rate.`),
          vm(t`Um $14$ Uhr sind $500$ Liter im Tank. $r(t)$ ist die Änderungsrate in Litern pro Stunde ($t$ in Stunden nach $14$ Uhr). Weil Wasser abfließt, ist sie negativ. Wie viele Liter sind um $18$ Uhr drin?`, [t`$500 + \int_0^4 r(t)\,\mathrm dt$`, t`$500 - \int_0^4 r(t)\,\mathrm dt$`, t`$500 + \int_{14}^{18} r(t)\,\mathrm dt$`, t`$\int_0^4 r(t)\,\mathrm dt$`], t`Welches Vorzeichen hat das Integral hier schon von selbst?`, t`$18$ Uhr ist $t = 4$. Das Integral ist negativ, also wird es beim Addieren von selbst weniger.`),
        ],
      },
      {
        typ: 'mc',
        frage: t`Welche Funktion ist eine Stammfunktion von $f(x) = 4e^x - \frac{2}{x}$ für $x > 0$?`,
        optionen: [t`$4e^x - 2\ln x$`, t`$4e^x + \frac{2}{x^2}$`, t`$4x\,e^{x-1} - 2\ln x$`, t`$4e^x - \ln x$`],
        richtig: 0,
        tipp: 'Beide Summanden stehen auf der Merkliste. Die Faktoren bleiben.',
        erklaerung: t`Aus $4e^x$ wird $4e^x$, aus $\frac{2}{x}$ wird $2\ln x$.
Probe: $(4e^x - 2\ln x)' = 4e^x - \frac{2}{x}$.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = e^x + \frac{3}{x}$ für $x > 0$?`, [t`$e^x + 3\ln x$`, t`$e^x - \frac{3}{x^2}$`, t`$x\,e^{x-1} + 3\ln x$`, t`$e^x + \ln x$`], t`Denk an die Merkliste.`, t`$e^x$ bleibt, aus $\frac3x$ wird $3\ln x$.`),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = 6\sin x - \frac{1}{x^2}$?`, [t`$-6\cos x + \frac1x$`, t`$6\cos x + \frac1x$`, t`$-6\cos x - \frac1x$`, t`$-6\cos x - \ln(x^2)$`], t`Achte bei beiden Summanden auf das Vorzeichen.`, t`Aus $\sin x$ wird $-\cos x$.
Aus $-x^{-2}$ wird $x^{-1} = \frac1x$.`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Berechne $\int_{-2}^{1} (6x^2 + 2x)\,\mathrm dx$.`,
        loesung: 15,
        tipp: 'Setz die untere Grenze in Klammern ein und achte beim Abziehen auf das Minus.',
        erklaerung: '$F(x) = 2x^3 + x^2$\n$F(1) = 3$\n$F(-2) = -16 + 4 = -12$\n$3 - (-12) = 15$',
        varianten: [
          vz(t`Berechne $\int_0^2 (3x^2 + 1)\,\mathrm dx$.`, 10, t`Welche drei Schritte hat das Rezept?`, t`$F(x) = x^3 + x$
$F(2) - F(0) = 10 - 0 = 10$`),
          vz(t`Berechne $\int_{-1}^{3} (3x^2 - 4x)\,\mathrm dx$.`, 12, t`Rechne beide Grenzen getrennt aus, die untere mit Klammern.`, t`$F(x) = x^3 - 2x^2$
$F(3) = 27 - 18 = 9$
$F(-1) = -1 - 2 = -3$
$9 - (-3) = 12$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Es gilt $\int_1^5 f(x)\,\mathrm dx = 9$ und $\int_3^5 f(x)\,\mathrm dx = 4$. Berechne $\int_1^3 2f(x)\,\mathrm dx$.`,
        loesung: 10,
        tipp: 'Bestimme erst das fehlende Stück ohne den Faktor.',
        erklaerung: t`$\int_1^3 f(x)\,\mathrm dx = 9 - 4 = 5$
$2 \cdot 5 = 10$`,
        varianten: [
          vz(t`Es gilt $\int_0^6 f(x)\,\mathrm dx = 11$ und $\int_0^2 f(x)\,\mathrm dx = 5$. Berechne $\int_2^6 f(x)\,\mathrm dx$.`, 6, t`Welches Stück fehlt zum Ganzen?`, t`$11 - 5 = 6$`),
          vz(t`Es gilt $\int_0^8 f(x)\,\mathrm dx = 6$ und $\int_0^3 f(x)\,\mathrm dx = -2$. Berechne $\int_3^8 3f(x)\,\mathrm dx$.`, 24, t`Erst das fehlende Stück, dann der Faktor.`, t`$6 - (-2) = 8$
$3 \cdot 8 = 24$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Ein Akku ist zu $10$ Prozent voll. Er lädt mit der Rate $r(t) = 20 - 4t$ ($t$ in Stunden, $r$ in Prozentpunkten pro Stunde). Wie viel Prozent sind es nach $3$ Stunden?',
        loesung: 52,
        tipp: 'Die Rate ist gegeben, der neue Bestand gesucht.',
        erklaerung: t`$\big[20t - 2t^2\big]_0^3 = 60 - 18 = 42$
$10 + 42 = 52$
Nach $3$ Stunden ist der Akku zu $52$ Prozent voll.`,
        varianten: [
          vz(t`Ein Akku ist zu $30$ Prozent voll. $5$ Stunden lang kommen $8$ Prozentpunkte pro Stunde dazu. Wie viel Prozent sind es dann?`, 70, t`Die Rate ist konstant. Welche Fläche liegt darunter?`, t`$5 \cdot 8 = 40$
$30 + 40 = 70$`),
          vz(t`Ein Akku ist zu $5$ Prozent voll. Er lädt mit $r(t) = 30 - 6t$ ($t$ in Stunden, $r$ in Prozentpunkten pro Stunde). Wie viel Prozent sind es nach $4$ Stunden?`, 77, t`Gesucht ist der neue Bestand, nicht nur die Änderung.`, t`$\big[30t - 3t^2\big]_0^4 = 120 - 48 = 72$
$5 + 72 = 77$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Berechne den Inhalt der Fläche zwischen dem Graphen von $f(x) = 3x^2 - 12$ und der $x$-Achse von $0$ bis $3$.',
        loesung: 23,
        tipp: 'Liegt eine Nullstelle zwischen den Grenzen?',
        erklaerung: t`Nullstelle: $x = 2$, Stammfunktion: $F(x) = x^3 - 12x$
Von $0$ bis $2$: $-16$
Von $2$ bis $3$: $-9 - (-16) = 7$
$A = 16 + 7 = 23$`,
        varianten: [
          vz(t`Berechne den Inhalt der Fläche zwischen dem Graphen von $f(x) = 2x - 6$ und der $x$-Achse von $0$ bis $4$.`, 10, t`Wechselt die Gerade im Intervall die Seite?`, t`Nullstelle: $x = 3$, $F(x) = x^2 - 6x$
Von $0$ bis $3$: $-9$
Von $3$ bis $4$: $-8 - (-9) = 1$
$A = 9 + 1 = 10$`),
          vz(t`Berechne den Inhalt der Fläche zwischen dem Graphen von $f(x) = 3x^2 - 27$ und der $x$-Achse von $0$ bis $4$.`, 64, t`Integral oder Flächeninhalt? Was heißt das für den ersten Schritt?`, t`Nullstelle: $x = 3$, $F(x) = x^3 - 27x$
Von $0$ bis $3$: $-54$
Von $3$ bis $4$: $-44 - (-54) = 10$
$A = 54 + 10 = 64$`),
        ],
      },
      {
        typ: 'eingabe',
        frage: 'Welchen Inhalt hat die Fläche, die die Graphen von $f(x) = 6x$ und $g(x) = 3x^2$ einschließen?',
        loesung: 4,
        tipp: 'Zuerst brauchst du die Stellen, an denen sich die Graphen treffen.',
        erklaerung: t`Schnittstellen: $0$ und $2$, dazwischen liegt $f$ oben.
$\int_0^2 (6x - 3x^2)\,\mathrm dx = \big[3x^2 - x^3\big]_0^2$
$= 12 - 8 = 4$`,
        varianten: [
          vz(t`Die Graphen von $f(x) = 12x$ und $g(x) = 6x^2$ schneiden sich bei $0$ und $2$. Wie groß ist die Fläche dazwischen?`, 8, t`Wer liegt zwischen den Schnittstellen oben?`, t`$\int_0^2 (12x - 6x^2)\,\mathrm dx = \big[6x^2 - 2x^3\big]_0^2$
$= 24 - 16 = 8$`),
          vz(t`Welchen Inhalt hat die Fläche, die die Graphen von $f(x) = 9x$ und $g(x) = 3x^2$ einschließen?`, 13.5, t`Wo haben beide Funktionen denselben Wert?`, t`Schnittstellen: $0$ und $3$, oben liegt $f$.
$\Big[\frac92 x^2 - x^3\Big]_0^3$
$= 40{,}5 - 27 = 13{,}5$`, { toleranz: 0.01 }),
        ],
      },
      {
        typ: 'eingabe',
        frage: t`Für welches $k > 0$ gilt $\int_0^k 4x\,\mathrm dx = 50$?`,
        loesung: 5,
        tipp: 'Rechne wie immer, nur mit $k$ als oberer Grenze. Dann hast du eine Gleichung.',
        erklaerung: t`$\big[2x^2\big]_0^k = 2k^2$
$2k^2 = 50$, also $k^2 = 25$
$k = 5$, denn $k$ soll positiv sein.`,
        varianten: [
          vz(t`Für welches $k > 0$ gilt $\int_0^k 2x\,\mathrm dx = 16$?`, 4, t`Setz $k$ in die Stammfunktion ein.`, t`$k^2 = 16$, also $k = 4$.`),
          vz(t`Für welches $k$ gilt $\int_0^k 3x^2\,\mathrm dx = 8$?`, 2, t`Welche Zahl musst du dreimal mit sich malnehmen?`, t`$k^3 = 8$, also $k = 2$.`),
        ],
      },
      {
        typ: 'mc',
        lk: true,
        frage: 'Welche Funktion ist eine Stammfunktion von $f(x) = e^{3x - 2}$?',
        optionen: [t`$\frac13 e^{3x-2}$`, '$3e^{3x-2}$', '$e^{3x-2}$', t`$\frac{1}{3x-1}e^{3x-1}$`],
        richtig: 0,
        tipp: 'Mach die Probe mit der Kettenregel.',
        erklaerung: t`Die äußere Funktion bleibt, dann durch $3$ teilen.
Probe: $\frac13 \cdot 3 \cdot e^{3x-2} = e^{3x-2}$.`,
        varianten: [
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = e^{2x}$?`, [t`$\frac12 e^{2x}$`, '$2e^{2x}$', '$e^{2x}$', t`$\frac{1}{2x+1}e^{2x+1}$`], t`Was kommt beim Ableiten von $e^{2x}$ dazu?`, t`Durch $2$ teilen. Probe: $\frac12 \cdot 2 \cdot e^{2x} = e^{2x}$.`, LK),
          vm(t`Welche Funktion ist eine Stammfunktion von $f(x) = (4x + 3)^2$?`, [t`$\frac{1}{12}(4x + 3)^3$`, t`$\frac13(4x + 3)^3$`, t`$\frac43(4x + 3)^3$`, '$8(4x + 3)$'], t`Zwei Zahlen teilen hier. Welche?`, t`Durch den neuen Exponenten $3$ und durch $4$ teilen, zusammen durch $12$.`, LK),
        ],
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`Der Graph von $f(x) = 2x$ dreht sich zwischen $0$ und $3$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`,
        loesung: 36,
        tipp: 'Erst quadrieren, dann integrieren.',
        erklaerung: t`$(2x)^2 = 4x^2$
$\Big[\frac43 x^3\Big]_0^3 = 36$
$V = 36\pi$`,
        varianten: [
          vz(t`Die Fläche unter $f(x) = 3$ von $0$ bis $2$ dreht sich um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 18, t`Du kannst es auch als Zylinder prüfen.`, t`$3^2 \cdot 2 = 18$`, LK),
          vz(t`Der Graph von $f(x) = \sqrt{6x}$ dreht sich zwischen $0$ und $2$ um die $x$-Achse. Das Volumen ist $a \cdot \pi$. Wie groß ist $a$?`, 12, t`Was steht nach dem Quadrieren im Integral?`, t`$\big[3x^2\big]_0^2 = 12$`, LK),
        ],
      },
    ],
  },
];
