'use client';

import katex from 'katex';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Mascot, mascot, type Expression } from '@/app/components/Mascot';
import { AnimFertig } from '@/app/components/animation/Zeit';
import { an } from '@/lib/vorname';
import { Ablauf, lesezeit } from './Ablauf';
import { Raum, type Szene } from './Raum';
import { Saeulen, Skizze, type Saeule, type SkizzeId } from './Skizzen';
import { Becher, Ionen, PhStreifen, Protolyse, type BecherProps, type IonenProps, type ProtolyseProps } from './Chemie';
import { GOLD, Graph, PETROL, ROT, type Flaeche, type Kurve, type Linie, type Punkt, type Rechteck, type Text } from './Graph';

const Animation = dynamic(() => import('@/app/components/animation/register').then((m) => {
  const Szene = ({ id, ersatz, bild, onFehlt }: { id: string; ersatz?: string; bild?: Bild; onFehlt: () => void }) => {
    const da = id in m.ANIMATIONEN;
    useEffect(() => {
      if (!da) onFehlt();
    }, [da, onFehlt]);
    return da ? (
      <m.Animation id={id} />
    ) : (
      <>
        <p className="text-[17px] leading-relaxed text-[#34363a]"><Tex text={ersatz ?? 'Diese Animation wird gerade gebaut.'} /></p>
        {bild && <Bilder bild={bild} className="mt-5" />}
      </>
    );
  };
  return Szene;
}), { ssr: false, loading: () => <div className="h-64 rounded-2xl bg-[#f4f6f7] animate-pulse" /> });

// Aufgabenarten eines Lernpfads. Jede Aufgabe meldet über onFertig, ob sie im ersten Versuch richtig war.

export type GraphBild = {
  x?: [number, number];
  y?: [number, number];
  kurven?: Kurve[];
  punkte?: Punkt[];
  linien?: Linie[];
  flaechen?: Flaeche[];
  rechtecke?: Rechteck[];
  texte?: Text[];
  schritt?: [number, number];
  hoehe?: number;
  titel?: string;
  achseX?: string;
  achseY?: string;
};
/** Ein Regler: name ist der Schlüssel in den Werten, label wird als Formel gezeigt */
export type Regler = { name: string; label?: string; min: number; max: number; schritt: number; start: number; einheit?: string };
export type Werte = Record<string, number>;
/** ein 2D-Graph oder eine 3D-Szene */
export type Darstellung = GraphBild | { raum: Szene } | { becher: BecherProps } | { protolyse: ProtolyseProps } | { skala: { ph: number; text: string }[]; stumm?: boolean } | { skizze: SkizzeId } | { saeulen: Saeule[] } | { ionen: IonenProps };
export type Bild = Darstellung | Darstellung[];

/** lk: nur im Leistungskurs · erklaerung: Mini-Erklärung nach der Lösung (sonst erscheint der Tipp) */
/** varianten: dieselbe Frage mit anderen Zahlen, von leicht nach normal. Kommen, wenn die Frage nicht auf Anhieb klappte. */
export type Aufgabe = AufgabeArt & { lk?: boolean; erklaerung?: string; varianten?: Aufgabe[] };
type AufgabeArt =
  | { typ: 'info'; titel: string; text: string; grafik?: Bild }
  /** eine Animation aus animation/register.tsx. ersatz und ersatzBild: solange es die Szene noch nicht gibt */
  | { typ: 'animation'; titel: string; text?: string; anim: string; ersatz?: string; ersatzBild?: Bild }
  /** Rezept: Vorgehen in Schritten, dann ein Beispiel, das Schritt für Schritt aufgedeckt wird */
  | { typ: 'rezept'; titel: string; wann: string; schritte: string[]; beispiel?: { aufgabe: string; loesung: string[] } }
  /** Erklären mit Reglern: nicht gewertet. Weiter geht es erst, wenn alle Aufträge erledigt sind (sonst: jeden Regler einmal ganz durchschieben) */
  | { typ: 'entdecken'; titel: string; text: string; regler: Regler[]; bild: (p: Werte) => Bild; anzeige?: (p: Werte) => string; merke?: string; auftraege?: { text: string; pruefe: (p: Werte) => boolean }[] }
  /** Regler so einstellen, dass pruefe(p) stimmt */
  | { typ: 'anpassen'; frage: string; regler: Regler[]; bild: (p: Werte) => Bild; anzeige?: (p: Werte) => string; pruefe: (p: Werte) => boolean; tipp: string }
  /** Welcher Graph passt? */
  | { typ: 'graphwahl'; frage: string; grafik?: Bild; optionen: Darstellung[]; richtig: number; tipp: string }
  /** Mehrere Zeilen mit je einer Auswahl (z. B. Vorzeichentabelle) */
  | { typ: 'zuordnung'; frage: string; grafik?: Bild; zeilen: { label: string; optionen: string[]; richtig: number }[]; tipp: string }
  /** nachher: Bild, das die Grafik nach der Antwort ersetzt (z. B. der Indikator färbt sich) */
  | { typ: 'mc'; frage: string; optionen: string[]; richtig: number; tipp: string; grafik?: Bild; nachher?: Bild }
  | { typ: 'eingabe'; frage: string; loesung: number; toleranz?: number; tipp: string; grafik?: Bild }
  | { typ: 'tippen'; frage: string; grafik: GraphBild; ziel: { x: number; y: number }; radius?: number; tipp: string }
  | { typ: 'sekante'; frage: string; f: (x: number) => number; x0: number; grenzwert: number; tipp: string }
  | { typ: 'tangente'; frage: string; f: (x: number) => number; fs: (x: number) => number; ziel: number; bereich: [number, number]; tipp: string };

/** Text mit $…$ als Formel */
export function Tex({ text }: { text: string }) {
  const teile = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {teile.map((t, i) =>
        t.startsWith('$') && t.endsWith('$') && t.length > 2 ? (
          <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(t.slice(1, -1), { throwOnError: false }) }} />
        ) : (
          <span key={i} className="whitespace-pre-line">{t}</span>
        ),
      )}
    </>
  );
}

/** Mehrere Bechergläser stehen nebeneinander (zum Vergleichen), Graphen untereinander (gleiche x-Achse) */
export function Bilder({ bild, className = '' }: { bild: Bild; className?: string }) {
  const liste = Array.isArray(bild) ? bild : [bild];
  if (liste.length > 1 && liste.every((g) => 'becher' in g && !g.becher.buerette))
    return (
      <div className={`grid gap-2 ${className}`} style={{ gridTemplateColumns: `repeat(${liste.length}, minmax(0, 1fr))` }}>
        {liste.map((g, i) => 'becher' in g && <Becher key={i} {...g.becher} schmal />)}
      </div>
    );
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {liste.map((g, i) =>
        'raum' in g ? (
          <Raum key={i} {...g.raum} />
        ) : 'becher' in g ? (
          <Becher key={i} {...g.becher} />
        ) : 'protolyse' in g ? (
          <Protolyse key={i} {...g.protolyse} />
        ) : 'skala' in g ? (
          <PhStreifen key={i} marken={g.skala} stumm={g.stumm} />
        ) : 'skizze' in g ? (
          <Skizze key={i} id={g.skizze} />
        ) : 'saeulen' in g ? (
          <Saeulen key={i} saeulen={g.saeulen} />
        ) : 'ionen' in g ? (
          <Ionen key={i} {...g.ionen} />
        ) : (
          <Graph key={i} {...g} className="border border-[var(--line)]" />
        ),
      )}
    </div>
  );
}

const t = String.raw;
const fmt = (v: number, schritt: number) => {
  const st = Math.max(0, Math.min(3, Math.ceil(-Math.log10(schritt) - 1e-9)));
  return v.toLocaleString('de-DE', { minimumFractionDigits: st, maximumFractionDigits: st });
};

function ReglerFeld({ regler, werte, setWert, gesperrt }: { regler: Regler[]; werte: Werte; setWert: (n: string, v: number) => void; gesperrt?: boolean }) {
  return (
    <div className="mt-4 grid gap-3">
      {regler.map((r) => (
        <label key={r.name} className="block">
          <span className="flex justify-between items-baseline text-[15px]">
            <Tex text={`$${r.label ?? r.name}$`} />
            <b className="tabular-nums text-[#2f6f84]">
              {fmt(werte[r.name], r.schritt)}
              {r.einheit ? ` ${r.einheit}` : ''}
            </b>
          </span>
          <input
            type="range"
            min={r.min}
            max={r.max}
            step={r.schritt}
            value={werte[r.name]}
            disabled={gesperrt}
            onChange={(e) => setWert(r.name, +e.target.value)}
            className="w-full mt-1 accent-[#2f6f84]"
            aria-label={r.label ?? r.name}
          />
        </label>
      ))}
    </div>
  );
}

function useWerte(regler: Regler[]) {
  const [werte, setWerte] = useState<Werte>(() => Object.fromEntries(regler.map((r) => [r.name, r.start])));
  return [werte, (n: string, v: number) => setWerte((w) => ({ ...w, [n]: v }))] as const;
}

const Anzeige = ({ text }: { text?: string }) =>
  text ? (
    <div className="mt-3 rounded-xl bg-[#f3f7f8] border border-[#dce9ed] px-4 py-2.5 text-[16px] text-center overflow-x-auto">
      <Tex text={text} />
    </div>
  ) : null;

const LOB = ['Genau richtig', 'Stark', 'Sitzt', 'Sauber gelöst', 'Richtig'];
const GRUEN = 'border-[#2f6e45] bg-[#e8f5ea]';
const ORANGE = 'border-[#d9822b] bg-[#fdf0e1]';
const NEUTRAL = 'border-[var(--line)] bg-white';

/** Zufällige Reihenfolge der Antworten, einmal je Aufgabe. „alle vier“, „keine davon“ bleiben hinten. */
function useMix(optionen: unknown[]) {
  return useState(() => {
    const hinten = (i: number) => typeof optionen[i] === 'string' && /^(alle|keine?[rs]?) (\S+)$/i.test(optionen[i] as string);
    const idx = optionen.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return [...idx.filter((i) => !hinten(i)), ...idx.filter(hinten)];
  })[0];
}

/** offen → falsch (Tipp, gleich weiter probieren) → richtig oder geloest (Lösung wird gezeigt) */
type Stand = 'offen' | 'falsch' | 'richtig' | 'geloest';
const VERSUCHE = 2; // danach zeigt Sumi die Lösung
type Antwort = { stand: Stand; onAntwort: (ok: boolean) => void; onNeu: () => void };
const zu = (s: Stand) => s === 'richtig' || s === 'geloest';

const TON = { offen: 'bg-white border-[var(--line)]', gut: 'bg-[#e8f5ea] border-[#2f6e45]', falsch: 'bg-[#fdf0e1] border-[#d9822b]' };

/** Sumis Rückmeldung direkt unter der Aufgabe, Farbe zeigt richtig oder falsch. Sie wächst nur nach unten, die Aufgabe springt nicht. */
function Fuss({ ziel, mimik = 'curious', ton = 'offen', titel, text, knopf, onKnopf, aktiv = true, autoNach }: { ziel: HTMLElement | null; mimik?: Expression; ton?: keyof typeof TON; titel?: string; text?: React.ReactNode; knopf: string; onKnopf: () => void; aktiv?: boolean; /** Sekunden, nach denen es von selbst weitergeht */ autoNach?: number }) {
  if (!ziel) return null;
  // Nur ein Hinweis, nichts zu drücken: steht einfach unter der Aufgabe. Sonst bleibt die Leiste unten sichtbar (data-fest).
  const hinweis = ton === 'offen' && !aktiv;
  return createPortal(
    <div className={`rounded-2xl border transition-colors duration-300 shadow-[0_-8px_24px_-12px_rgba(20,40,60,.18)] ${hinweis ? 'px-4 py-2' : 'p-3 sm:p-5'} ${TON[ton]}`} data-ton={ton} data-fest={hinweis ? undefined : ''}>
      <div className={`flex items-center ${hinweis ? 'gap-3' : 'gap-3 sm:gap-4 sm:min-h-[72px]'}`} aria-live="polite">
        {/* am Handy klein, damit die Leiste wenig verdeckt */}
        <span className={hinweis ? '' : 'sm:hidden'}><Mascot size={36} expression={mimik} /></span>
        {!hinweis && <span className="hidden sm:block"><Mascot size={64} expression={mimik} /></span>}
        <div className="flex-1 min-w-0 max-h-[26dvh] overflow-y-auto">
          {titel && <div className={`text-lg sm:text-xl font-semibold ${ton === 'gut' ? 'text-[#2f6e45]' : ton === 'falsch' ? 'text-[#a85a10]' : ''}`}>{titel}</div>}
          {text && <div className="text-[16px] leading-snug">{text}</div>}
        </div>
      </div>
      {/* Der Knopf kommt erst, wenn es weitergeht. So bleibt die Leiste schmal und verdeckt nichts. */}
      {aktiv && (
        <button onClick={onKnopf} autoFocus className="okto-dark relative overflow-hidden mt-2 sm:mt-3 w-full h-12 sm:h-14 rounded-xl text-lg font-semibold">
          {knopf}
          {autoNach && <Ablauf onEnde={onKnopf} sekunden={autoNach} />}
        </button>
      )}
    </div>,
    ziel,
  );
}

/** Eine Aufgabe als Karte. `fuss`: Element der Station für Sumi und den Weiter-Knopf. `onFertig(ersterVersuch)` geht zur nächsten. */
export function AufgabeKarte({ a, vn, fuss, onFertig }: { a: Aufgabe; vn: string; fuss: HTMLElement | null; onFertig: (ersterVersuch: boolean) => void }) {
  const [fehler, setFehler] = useState(0);
  const [stand, setStand] = useState<Stand>('offen');
  const onAntwort = (ok: boolean) => {
    if (!ok) setFehler(fehler + 1);
    setStand(ok ? 'richtig' : fehler + 1 >= VERSUCHE ? 'geloest' : 'falsch');
    mascot(ok ? 'joy' : 'unsure');
  };
  const antwort: Antwort = { stand, onAntwort, onNeu: () => stand === 'falsch' && setStand('offen') };
  const erklaeren = ['info', 'animation', 'rezept', 'entdecken'].includes(a.typ);
  const tipp = 'tipp' in a ? a.tipp : '';
  const lob = LOB[(tipp.length + vn.length) % LOB.length];

  return (
    <div className="ls-pop w-full bg-white border border-[var(--line)] rounded-2xl p-5 sm:p-7">
      {a.typ === 'info' && (
        <>
          <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-2">Merke</div>
          <h2 className="text-2xl mb-3" style={{ fontFamily: 'var(--f-head)' }}>
            <Tex text={a.titel} />
          </h2>
          <p className="text-[17px] leading-relaxed text-[#34363a]">
            <Tex text={a.text} />
          </p>
          {a.grafik && <Bilder bild={a.grafik} className="mt-4" />}
          <Fuss ziel={fuss} knopf="Verstanden" onKnopf={() => onFertig(true)} />
        </>
      )}
      {a.typ === 'animation' && <Anschauen a={a} fuss={fuss} onFertig={() => onFertig(true)} />}
      {a.typ === 'rezept' && <Rezept a={a} fuss={fuss} onFertig={() => onFertig(true)} />}
      {a.typ === 'entdecken' && <Entdecken a={a} fuss={fuss} onFertig={() => onFertig(true)} />}
      {a.typ === 'anpassen' && <Anpassen a={a} {...antwort} />}
      {a.typ === 'graphwahl' && <GraphWahl a={a} {...antwort} />}
      {a.typ === 'zuordnung' && <Zuordnung a={a} {...antwort} />}
      {a.typ === 'mc' && <Auswahl a={a} {...antwort} />}
      {a.typ === 'eingabe' && <Eingabe a={a} {...antwort} />}
      {a.typ === 'tippen' && <Tippen a={a} {...antwort} />}
      {a.typ === 'sekante' && <Sekante a={a} {...antwort} />}
      {a.typ === 'tangente' && <Tangente a={a} {...antwort} />}
      {!erklaeren && (
        <Fuss
          ziel={fuss}
          mimik={stand === 'richtig' ? (fehler ? 'proud' : 'joy') : stand === 'geloest' ? 'idea' : fehler ? 'think' : 'curious'}
          ton={stand === 'richtig' ? 'gut' : stand === 'offen' ? 'offen' : 'falsch'}
          titel={
            stand === 'richtig'
              ? `${lob}${an(vn)}!`
              : stand === 'geloest'
                ? a.typ === 'eingabe'
                  ? `Richtig ist ${a.loesung.toLocaleString('de-DE', { maximumFractionDigits: 3 })}.`
                  : 'So ist es richtig.'
                : fehler
                  ? 'Noch nicht ganz.'
                  : undefined
          }
          text={zu(stand) ? <Tex text={a.erklaerung ?? (stand === 'geloest' ? tipp : '')} /> : fehler ? <Tex text={tipp} /> : <span className="text-[var(--muted)]">Du hast zwei Versuche.</span>}
          knopf="Weiter"
          aktiv={zu(stand)}
          autoNach={stand === 'richtig' ? lesezeit(a.erklaerung) : undefined}
          onKnopf={() => onFertig(fehler === 0)}
        />
      )}
    </div>
  );
}

/** Animation: weiter geht es erst, wenn alle Schritte angesehen sind */
function Anschauen({ a, fuss, onFertig }: { a: Extract<Aufgabe, { typ: 'animation' }>; fuss: HTMLElement | null; onFertig: () => void }) {
  const [gesehen, setGesehen] = useState(false);
  const [fehlt, setFehlt] = useState(false);
  const fertig = useCallback(() => setGesehen(true), []);
  const fehltNoch = useCallback(() => {
    setFehlt(true);
    setGesehen(true);
  }, []);
  return (
    <>
      <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-2">Anschauen</div>
      <h2 className="text-2xl mb-3" style={{ fontFamily: 'var(--f-head)' }}>
        <Tex text={a.titel} />
      </h2>
      {a.text && <p className="text-[16px] leading-relaxed text-[#34363a] mb-3"><Tex text={a.text} /></p>}
      <AnimFertig.Provider value={fertig}>
        <Animation id={a.anim} ersatz={a.ersatz} bild={a.ersatzBild} onFehlt={fehltNoch} />
      </AnimFertig.Provider>
      <Fuss ziel={fuss} mimik={gesehen ? 'idea' : 'curious'} text={fehlt ? 'Lies es in Ruhe durch, dann prüfen wir das kurz.' : gesehen ? 'Alles klar? Dann prüfen wir das kurz.' : 'Klick dich in Ruhe durch die Schritte.'} knopf="Verstanden" aktiv={gesehen} onKnopf={onFertig} />
    </>
  );
}

/** Rezept: erst das Vorgehen, dann ein Beispiel zum Aufdecken */
function Rezept({ a, fuss, onFertig }: { a: Extract<Aufgabe, { typ: 'rezept' }>; fuss: HTMLElement | null; onFertig: () => void }) {
  const [offen, setOffen] = useState(0);
  const loesung = a.beispiel?.loesung ?? [];
  const fertig = offen >= loesung.length;
  return (
    <>
      <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-2">Rezept</div>
      <h2 className="text-2xl mb-1" style={{ fontFamily: 'var(--f-head)' }}>
        <Tex text={a.titel} />
      </h2>
      <p className="text-[15px] text-[#55595f] mb-3"><Tex text={a.wann} /></p>
      <ol className="flex flex-col gap-2 mb-4">
        {a.schritte.map((s, i) => (
          <li key={i} className="flex gap-3 items-start text-[16px] leading-snug">
            <span className="shrink-0 w-6 h-6 rounded-full bg-[#1F9CC0] text-[#fff] text-[12px] font-bold grid place-items-center mt-0.5">{i + 1}</span>
            <span><Tex text={s} /></span>
          </li>
        ))}
      </ol>
      {a.beispiel && (
        <div className="rounded-xl bg-[#f6f8f9] border border-[var(--line)] p-4">
          <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-1">Beispiel</div>
          <p className="text-[16px] mb-2"><Tex text={a.beispiel.aufgabe} /></p>
          {loesung.slice(0, offen).map((l, i) => (
            <p key={i} className="ls-pop text-[16px] leading-snug mt-1.5 flex gap-2">
              <span className="text-[#1F9CC0] font-bold">{i + 1}.</span>
              <span><Tex text={l} /></span>
            </p>
          ))}
        </div>
      )}
      <Fuss
        ziel={fuss}
        text={fertig ? 'Jetzt du: Gleich wendest du das Rezept an.' : 'Überleg erst selbst, dann deck den Schritt auf.'}
        knopf={fertig ? 'Verstanden' : offen === 0 ? 'Beispiel lösen' : 'Nächster Schritt'}
        onKnopf={fertig ? onFertig : () => setOffen(offen + 1)}
      />
    </>
  );
}

const Frage = ({ text }: { text: string }) => (
  <h2 className="text-xl sm:text-2xl mb-4" style={{ fontFamily: 'var(--f-head)' }}>
    <Tex text={text} />
  </h2>
);

function Auswahl({ a, stand, onAntwort }: { a: Extract<Aufgabe, { typ: 'mc' }> } & Antwort) {
  const mix = useMix(a.optionen);
  const [falsch, setFalsch] = useState<number[]>([]);
  const bild = zu(stand) && a.nachher ? a.nachher : a.grafik;
  return (
    <>
      <Frage text={a.frage} />
      {bild && <Bilder bild={bild} className="mb-4" />}
      <div className="grid gap-2.5">
        {mix.map((k) => (
          <button
            key={k}
            disabled={zu(stand) || falsch.includes(k)}
            onClick={() => {
              if (k !== a.richtig) setFalsch([...falsch, k]);
              onAntwort(k === a.richtig);
            }}
            className={`lp-option text-left px-4 py-3 rounded-xl border text-[16px] transition-colors ${zu(stand) && k === a.richtig ? GRUEN : falsch.includes(k) ? ORANGE : `${NEUTRAL} enabled:hover:border-[var(--ink)]`}`}
          >
            <Tex text={a.optionen[k]} />
          </button>
        ))}
      </div>
    </>
  );
}

function Eingabe({ a, stand, onAntwort, onNeu }: { a: Extract<Aufgabe, { typ: 'eingabe' }> } & Antwort) {
  const [wert, setWert] = useState('');
  const roh = wert.trim().replace('−', '-').replace(',', '.');
  const gueltig = /^[+-]?\d+(\.\d+)?$/.test(roh);
  const falscheForm = roh !== '' && !gueltig && !/^[+-]?\d*\.?$/.test(roh); // halb getippt ist noch kein Fehler
  return (
    <>
      <Frage text={a.frage} />
      {a.grafik && <Bilder bild={a.grafik} className="mb-4" />}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (gueltig && stand === 'offen') onAntwort(Math.abs(Number(roh) - a.loesung) <= (a.toleranz ?? 1e-9));
        }}
      >
        <input
          // Die Zifferntastatur auf dem iPhone hat kein Minus
          inputMode={a.loesung < 0 ? 'text' : 'decimal'}
          autoFocus
          autoComplete="off"
          disabled={zu(stand)}
          value={wert}
          onChange={(e) => {
            setWert(e.target.value);
            onNeu();
          }}
          placeholder="Zahl, z. B. 12 oder 2,5"
          aria-label="Deine Antwort als Zahl"
          aria-describedby="lp-form"
          className={`flex-1 min-w-0 h-12 px-4 rounded-xl border text-[17px] font-semibold focus:outline-none focus:shadow-[0_0_0_3px_rgba(47,111,132,.18)] ${stand === 'richtig' ? 'border-[#2f6e45]! bg-[#e8f5ea]!' : stand === 'falsch' || stand === 'geloest' ? 'border-[#d9822b]! bg-[#fdf0e1]!' : 'border-[var(--line)] focus:border-[#2f6f84]'}`}
        />
        <button type="submit" disabled={!gueltig || stand !== 'offen'} className={`px-5 rounded-xl font-medium text-[#fff] transition-colors ${gueltig && stand === 'offen' ? 'bg-[#2f6e45]' : 'bg-[#a3a3a1]'}`}>
          Prüfen
        </button>
      </form>
      <p id="lp-form" className={`text-sm mt-2 ${falscheForm ? 'text-[#a85a10] font-medium' : 'text-[var(--muted)]'}`}>
        {falscheForm ? 'Bitte nur eine Zahl eingeben, ohne Einheit und ohne Rechenweg.' : 'Nur die Zahl, ohne Einheit. Dezimalzahlen mit Komma.'}
      </p>
    </>
  );
}

function Tippen({ a, stand, onAntwort, onNeu }: { a: Extract<Aufgabe, { typ: 'tippen' }> } & Antwort) {
  const [p, setP] = useState<{ x: number; y: number } | null>(null);
  const r = a.radius ?? 0.35;
  const ok = p ? Math.hypot(p.x - a.ziel.x, p.y - a.ziel.y) <= r : false;
  return (
    <>
      <Frage text={a.frage} />
      <Graph
        {...a.grafik}
        className="border border-[var(--line)]"
        onTipp={
          zu(stand)
            ? undefined
            : (x, y) => {
                setP({ x, y });
                onNeu();
              }
        }
        markiert={stand === 'geloest' ? { ...a.ziel, farbe: '#2f6e45', r: 7 } : p ? { ...p, farbe: stand === 'richtig' ? '#2f6e45' : stand === 'falsch' ? ROT : GOLD, r: 7 } : null}
      />
      <p className="text-sm text-[var(--muted)] mt-2">{p ? 'Passt? Dann prüfen. Sonst einfach woanders tippen.' : 'Tippe direkt in den Graphen.'}</p>
      <button onClick={() => onAntwort(ok)} disabled={!p || stand !== 'offen'} className="mt-3 w-full okto-dark py-3 rounded-xl font-medium disabled:opacity-40">
        Prüfen
      </button>
    </>
  );
}

const rund = (v: number, n = 2) => v.toLocaleString('de-DE', { maximumFractionDigits: n, minimumFractionDigits: n });

function Sekante({ a, stand, onAntwort }: { a: Extract<Aufgabe, { typ: 'sekante' }> } & Antwort) {
  const [h, setH] = useState(1.5);
  const x1 = a.x0 + h;
  const m = (a.f(x1) - a.f(a.x0)) / h;
  const gerade = (x: number) => a.f(a.x0) + m * (x - a.x0);
  const optionen = [a.grenzwert, a.grenzwert + 1, a.grenzwert / 2, 0].map(String);
  const mix = useMix(optionen);
  const [falsch, setFalsch] = useState<number[]>([]);
  const nah = h < 0.25;
  return (
    <>
      <Frage text={a.frage} />
      <Graph
        x={[-1, 3.2]}
        y={[-1, 6]}
        kurven={[{ f: a.f }]}
        linien={[{ x1: -1, y1: gerade(-1), x2: 3.2, y2: gerade(3.2), farbe: GOLD }]}
        punkte={[
          { x: a.x0, y: a.f(a.x0), label: 'P' },
          { x: x1, y: a.f(x1), farbe: GOLD, label: h > 0.35 ? 'Q' : undefined },
        ]}
        className="border border-[var(--line)]"
      />
      <label className="block mt-4">
        <span className="flex justify-between text-sm">
          <span>
            Abstand <Tex text="$h$" /> = {rund(h)}
          </span>
          <b className="text-[#2f6f84]">
            Steigung <Tex text={`$m = ${rund(m).replace(',', '{,}')}$`} />
          </b>
        </span>
        <input type="range" min={0.02} max={2} step={0.01} value={h} onChange={(e) => setH(+e.target.value)} className="w-full mt-1 accent-[#2f6f84]" aria-label="Abstand h" disabled={zu(stand)} />
      </label>
      <p className="text-sm text-[var(--muted)] mt-1">{nah ? 'Q liegt jetzt fast auf P. Was passiert mit der Steigung?' : 'Schieb Q immer näher an P heran.'}</p>
      {nah && (
        <div className="mt-4">
          <p className="font-medium mb-2">Gegen welchen Wert strebt die Steigung?</p>
          <div className="grid grid-cols-4 gap-2">
            {mix.map((k) => (
              <button
                key={k}
                disabled={zu(stand) || falsch.includes(k)}
                onClick={() => {
                  if (k !== 0) setFalsch([...falsch, k]);
                  onAntwort(k === 0);
                }}
                className={`h-11 rounded-xl border font-semibold ${zu(stand) && k === 0 ? GRUEN : falsch.includes(k) ? ORANGE : NEUTRAL}`}
              >
                {optionen[k]}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Tangente({ a, stand, onAntwort, onNeu }: { a: Extract<Aufgabe, { typ: 'tangente' }> } & Antwort) {
  const [x, setX0] = useState(a.bereich[0] + 0.3);
  const [von, bis] = a.bereich;
  const beste = () => Array.from({ length: 401 }, (_, i) => von + ((bis - von) * i) / 400).reduce((p, q) => (Math.abs(a.fs(q) - a.ziel) < Math.abs(a.fs(p) - a.ziel) ? q : p));
  const x0 = stand === 'geloest' ? beste() : x;
  const m = a.fs(x0);
  const tang = (x: number) => a.f(x0) + m * (x - x0);
  const passt = Math.abs(m - a.ziel) <= 0.15;
  return (
    <>
      <Frage text={a.frage} />
      <Graph
        x={[-2.5, 2.5]}
        y={[-1, 5]}
        kurven={[{ f: a.f }]}
        linien={[{ x1: -2.5, y1: tang(-2.5), x2: 2.5, y2: tang(2.5), farbe: passt ? '#2f6e45' : GOLD }]}
        punkte={[{ x: x0, y: a.f(x0), farbe: passt ? '#2f6e45' : GOLD, r: 7 }]}
        className="border border-[var(--line)]"
      />
      <label className="block mt-4">
        <span className="flex justify-between text-sm">
          <span>
            Stelle <Tex text="$x_0$" /> = {rund(x0)}
          </span>
          <b style={{ color: passt ? '#2f6e45' : PETROL }}>
            Tangentensteigung {rund(m)}
          </b>
        </span>
        <input type="range" min={a.bereich[0]} max={a.bereich[1]} step={0.01} value={x0} onChange={(e) => {
            setX0(+e.target.value);
            onNeu();
          }}
          className="w-full mt-1 accent-[#2f6f84]"
          aria-label="Stelle x0"
          disabled={zu(stand)}
        />
      </label>
      <button onClick={() => onAntwort(passt)} disabled={stand !== 'offen'} className="mt-3 w-full okto-dark py-3 rounded-xl font-medium disabled:opacity-40">
        Prüfen
      </button>
    </>
  );
}

function Entdecken({ a, fuss, onFertig }: { a: Extract<Aufgabe, { typ: 'entdecken' }>; fuss: HTMLElement | null; onFertig: () => void }) {
  const [werte, setWert] = useWerte(a.regler);
  const auftraege =
    a.auftraege ??
    a.regler.flatMap((r) => [
      { text: t`Schieb $${r.label ?? r.name}$ ganz nach links.`, pruefe: (p: Werte) => p[r.name] <= r.min + r.schritt / 2 },
      { text: t`Schieb $${r.label ?? r.name}$ ganz nach rechts.`, pruefe: (p: Werte) => p[r.name] >= r.max - r.schritt / 2 },
    ]);
  const [erledigt, setErledigt] = useState<boolean[]>(() => auftraege.map(() => false));
  const stelle = (n: string, v: number) => {
    setWert(n, v);
    const p = { ...werte, [n]: v };
    setErledigt((e) => e.map((x, i) => x || auftraege[i].pruefe(p)));
  };
  const alle = erledigt.every(Boolean);
  return (
    <>
      <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-2">Entdecken</div>
      <h2 className="text-2xl mb-2" style={{ fontFamily: 'var(--f-head)' }}>
        <Tex text={a.titel} />
      </h2>
      <p className="text-[16px] leading-relaxed text-[#34363a] mb-4">
        <Tex text={a.text} />
      </p>
      <Bilder bild={a.bild(werte)} />
      <Anzeige text={a.anzeige?.(werte)} />
      <ReglerFeld regler={a.regler} werte={werte} setWert={stelle} />
      <ul className="mt-4 grid gap-1.5 text-[15px]">
        {auftraege.map((x, i) => (
          <li key={i} className={`flex items-center gap-2.5 ${erledigt[i] ? 'text-[#2f6e45]' : ''}`}>
            <span className={`w-5 h-5 shrink-0 rounded-md border grid place-items-center text-xs font-bold ${erledigt[i] ? 'bg-[#2f6e45] border-[#2f6e45] text-[#fff]' : 'border-[#b9bab6]'}`}>{erledigt[i] ? '✓' : ''}</span>
            <span><Tex text={x.text} /></span>
          </li>
        ))}
      </ul>
      {a.merke && alle && (
        <div className="ls-pop mt-4 rounded-xl bg-[#fdf6e7] border border-[#f1dfb5] px-4 py-3 text-[15px] leading-relaxed">
          <b>Merke: </b>
          <Tex text={a.merke} />
        </div>
      )}
      <Fuss ziel={fuss} mimik={alle ? 'idea' : 'curious'} text={alle ? 'Alles entdeckt!' : 'Erledige die Aufträge mit dem Regler.'} knopf="Verstanden" aktiv={alle} onKnopf={onFertig} />
    </>
  );
}

/** Eine passende Reglerstellung suchen (die mittlere von allen, damit sie nicht am Rand der Toleranz liegt) */
function loesungSuchen(regler: Regler[], pruefe: (p: Werte) => boolean): Werte | null {
  let alle: Werte[] = [{}];
  for (const r of regler) {
    const n = Math.round((r.max - r.min) / r.schritt);
    alle = alle.flatMap((w) => Array.from({ length: n + 1 }, (_, i) => ({ ...w, [r.name]: +(r.min + i * r.schritt).toFixed(6) })));
  }
  const gut = alle.filter(pruefe);
  return gut[Math.floor(gut.length / 2)] ?? null;
}

function Anpassen({ a, stand, onAntwort, onNeu }: { a: Extract<Aufgabe, { typ: 'anpassen' }> } & Antwort) {
  const [eigene, setWert] = useWerte(a.regler);
  const [loesung, setLoesung] = useState<Werte | null>(null);
  const werte = (stand === 'geloest' && loesung) || eigene;
  return (
    <>
      <Frage text={a.frage} />
      <Bilder bild={a.bild(werte)} />
      <Anzeige text={a.anzeige?.(werte)} />
      <ReglerFeld
        regler={a.regler}
        werte={werte}
        setWert={(n, v) => {
          setWert(n, v);
          onNeu();
        }}
        gesperrt={zu(stand)}
      />
      <button
        onClick={() => {
          const ok = a.pruefe(werte);
          if (!ok) setLoesung(loesungSuchen(a.regler, a.pruefe));
          onAntwort(ok);
        }}
        disabled={stand !== 'offen'}
        className="mt-4 w-full okto-dark py-3 rounded-xl font-medium disabled:opacity-40"
      >
        Prüfen
      </button>
    </>
  );
}

function GraphWahl({ a, stand, onAntwort }: { a: Extract<Aufgabe, { typ: 'graphwahl' }> } & Antwort) {
  const mix = useMix(a.optionen);
  const [falsch, setFalsch] = useState<number[]>([]);
  return (
    <>
      <Frage text={a.frage} />
      {a.grafik && <Bilder bild={a.grafik} className="mb-4" />}
      <div className="grid grid-cols-2 gap-2.5">
        {mix.map((k, platz) => {
          const g = a.optionen[k];
          const buchstabe = String.fromCharCode(65 + platz);
          return (
            <button
              key={k}
              disabled={zu(stand) || falsch.includes(k)}
              onClick={() => {
                if (k !== a.richtig) setFalsch([...falsch, k]);
                onAntwort(k === a.richtig);
              }}
              className={`relative p-1.5 rounded-xl border-2 transition-colors ${zu(stand) && k === a.richtig ? GRUEN : falsch.includes(k) ? ORANGE : `${NEUTRAL} enabled:hover:border-[var(--ink)]`}`}
              aria-label={`Graph ${buchstabe}`}
            >
              {'raum' in g ? <Raum {...g.raum} hoehe={g.raum.hoehe ?? 240} /> : 'becher' in g || 'protolyse' in g || 'skala' in g || 'ionen' in g || 'skizze' in g || 'saeulen' in g ? <Bilder bild={g} /> : <Graph {...g} hoehe={g.hoehe ?? 220} />}
              <span className="absolute top-2 right-2.5 text-sm font-bold text-[var(--ink)] bg-white/90 rounded-md px-1.5">{buchstabe}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

function Zuordnung({ a, stand, onAntwort, onNeu }: { a: Extract<Aufgabe, { typ: 'zuordnung' }> } & Antwort) {
  const [wahl, setWahl] = useState<(number | null)[]>(() => a.zeilen.map(() => null));
  // gleiche Reihenfolge in allen Zeilen, sonst wird es unübersichtlich
  const mix = useMix(a.zeilen.reduce((l, z) => (z.optionen.length > l.length ? z.optionen : l), [] as string[]));
  const alle = wahl.every((w) => w !== null);
  return (
    <>
      <Frage text={a.frage} />
      {a.grafik && <Bilder bild={a.grafik} className="mb-4" />}
      <div className="grid gap-2.5">
        {a.zeilen.map((z, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2.5">
            <div className="flex-1 min-w-[120px] text-[15px]">
              <Tex text={z.label} />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {mix.filter((k) => k < z.optionen.length).map((k) => {
                const an = wahl[i] === k;
                const farbe = stand === 'offen' ? (an ? 'border-[#2f6f84] bg-[#eef6f8] text-[#2f6f84]' : NEUTRAL) : an ? (k === z.richtig ? GRUEN : ORANGE) : stand === 'geloest' && k === z.richtig ? GRUEN : NEUTRAL;
                return (
                  <button
                    key={k}
                    disabled={zu(stand)}
                    onClick={() => {
                      setWahl((w) => w.map((v, j) => (j === i ? k : v)));
                      onNeu();
                    }}
                    className={`px-3 h-9 rounded-lg border text-[14px] font-medium ${farbe}`}
                    aria-pressed={an}
                  >
                    <Tex text={z.optionen[k]} />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => onAntwort(a.zeilen.every((z, i) => wahl[i] === z.richtig))}
        disabled={stand !== 'offen' || !alle}
        className="mt-4 w-full okto-dark py-3 rounded-xl font-medium disabled:opacity-40"
      >
        Prüfen
      </button>
    </>
  );
}
