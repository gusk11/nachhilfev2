'use client';

import katex from 'katex';
import { useState } from 'react';
import { MascotSay, mascot } from '@/app/components/Mascot';
import { an } from '@/lib/vorname';
import { GOLD, Graph, PETROL, ROT, type Kurve, type Linie, type Punkt } from './Graph';

// Aufgabenarten eines Lernpfads. Jede Aufgabe meldet über onFertig, ob sie im ersten Versuch richtig war.

export type GraphBild = { x?: [number, number]; y?: [number, number]; kurven?: Kurve[]; punkte?: Punkt[]; linien?: Linie[] };

export type Aufgabe =
  | { typ: 'info'; titel: string; text: string; grafik?: GraphBild }
  | { typ: 'mc'; frage: string; optionen: string[]; richtig: number; tipp: string; grafik?: GraphBild }
  | { typ: 'eingabe'; frage: string; loesung: number; toleranz?: number; tipp: string; grafik?: GraphBild }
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
          <span key={i}>{t}</span>
        ),
      )}
    </>
  );
}

const LOB = ['Genau richtig', 'Stark', 'Sitzt', 'Sauber gelöst', 'Richtig'];

function Rueckmeldung({ ok, vn, tipp, erster, onWeiter, onNochmal }: { ok: boolean; vn: string; tipp: string; erster: boolean; onWeiter: () => void; onNochmal: () => void }) {
  const lob = LOB[(tipp.length + vn.length) % LOB.length];
  return (
    <div className="lp-feedback mt-5">
      {ok ? (
        <MascotSay expression={erster ? 'joy' : 'proud'} size={52}>
          {lob}
          {an(vn)}!{erster ? '' : ' Im zweiten Anlauf geschafft.'}
        </MascotSay>
      ) : (
        <MascotSay expression="think" size={52}>
          Noch nicht ganz. <Tex text={tipp} />
        </MascotSay>
      )}
      <div className="mt-4 flex gap-2">
        {ok ? (
          <button onClick={onWeiter} className="flex-1 okto-dark py-3 rounded-xl font-medium" autoFocus>
            Weiter
          </button>
        ) : (
          <button onClick={onNochmal} className="flex-1 okto-dark py-3 rounded-xl font-medium" autoFocus>
            Nochmal versuchen
          </button>
        )}
      </div>
    </div>
  );
}

/** Eine Aufgabe als Karte. `onFertig(ersterVersuch)` geht zur nächsten. */
export function AufgabeKarte({ a, vn, onFertig }: { a: Aufgabe; vn: string; onFertig: (ersterVersuch: boolean) => void }) {
  const [versuche, setVersuche] = useState(0);
  const [ergebnis, setErgebnis] = useState<boolean | null>(null);
  const pruefe = (ok: boolean) => {
    setVersuche((v) => v + 1);
    setErgebnis(ok);
    mascot(ok ? 'joy' : 'unsure');
  };
  const nochmal = () => setErgebnis(null);
  const weiter = () => onFertig(versuche === 1);
  const fb = ergebnis !== null && (
    <Rueckmeldung ok={ergebnis} vn={vn} tipp={'tipp' in a ? a.tipp : ''} erster={versuche === 1} onWeiter={weiter} onNochmal={nochmal} />
  );

  return (
    <div className="ls-pop w-full max-w-xl bg-white border border-[var(--line)] rounded-2xl p-6 sm:p-7">
      {a.typ === 'info' && (
        <>
          <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-2">Merke</div>
          <h2 className="text-2xl mb-3" style={{ fontFamily: 'var(--f-head)' }}>
            <Tex text={a.titel} />
          </h2>
          <p className="text-[17px] leading-relaxed text-[#34363a]">
            <Tex text={a.text} />
          </p>
          {a.grafik && <Graph {...a.grafik} className="mt-4 border border-[var(--line)]" />}
          <button onClick={() => onFertig(true)} className="mt-5 w-full okto-dark py-3 rounded-xl font-medium" autoFocus>
            Verstanden
          </button>
        </>
      )}
      {a.typ === 'mc' && <Auswahl a={a} gesperrt={ergebnis !== null} versuch={versuche} onAntwort={pruefe} />}
      {a.typ === 'eingabe' && <Eingabe a={a} gesperrt={ergebnis !== null} versuch={versuche} onAntwort={pruefe} />}
      {a.typ === 'tippen' && <Tippen a={a} gesperrt={ergebnis !== null} versuch={versuche} onAntwort={pruefe} />}
      {a.typ === 'sekante' && <Sekante a={a} gesperrt={ergebnis !== null} onAntwort={pruefe} />}
      {a.typ === 'tangente' && <Tangente a={a} gesperrt={ergebnis !== null} onAntwort={pruefe} />}
      {fb}
    </div>
  );
}

const Frage = ({ text }: { text: string }) => (
  <h2 className="text-xl sm:text-2xl mb-4" style={{ fontFamily: 'var(--f-head)' }}>
    <Tex text={text} />
  </h2>
);

function Auswahl({ a, gesperrt, versuch, onAntwort }: { a: Extract<Aufgabe, { typ: 'mc' }>; gesperrt: boolean; versuch: number; onAntwort: (ok: boolean) => void }) {
  const [wahl, setWahl] = useState<number | null>(null);
  return (
    <>
      <Frage text={a.frage} />
      {a.grafik && <Graph {...a.grafik} className="mb-4 border border-[var(--line)]" />}
      <div className="grid gap-2.5" key={versuch}>
        {a.optionen.map((o, k) => {
          const zeig = gesperrt && wahl === k;
          const ok = k === a.richtig;
          return (
            <button
              key={k}
              disabled={gesperrt}
              onClick={() => {
                setWahl(k);
                onAntwort(ok);
              }}
              className={`lp-option text-left px-4 py-3 rounded-xl border text-[16px] transition-colors ${zeig ? (ok ? 'border-[#2f6e45] bg-[#e8f5ea]' : 'border-[#c44] bg-[#fbeae7]') : 'border-[var(--line)] bg-white hover:border-[var(--ink)]'}`}
            >
              <Tex text={o} />
            </button>
          );
        })}
      </div>
    </>
  );
}

function Eingabe({ a, gesperrt, versuch, onAntwort }: { a: Extract<Aufgabe, { typ: 'eingabe' }>; gesperrt: boolean; versuch: number; onAntwort: (ok: boolean) => void }) {
  const [wert, setWert] = useState('');
  const senden = () => {
    const v = Number(wert.replace(',', '.'));
    if (wert.trim() === '' || !Number.isFinite(v)) return;
    onAntwort(Math.abs(v - a.loesung) <= (a.toleranz ?? 1e-9));
  };
  return (
    <>
      <Frage text={a.frage} />
      {a.grafik && <Graph {...a.grafik} className="mb-4 border border-[var(--line)]" />}
      <form
        key={versuch}
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          senden();
        }}
      >
        <input
          inputMode="decimal"
          autoFocus
          disabled={gesperrt}
          value={wert}
          onChange={(e) => setWert(e.target.value)}
          placeholder="Deine Antwort"
          aria-label="Deine Antwort"
          className="flex-1 min-w-0 h-12 px-4 rounded-xl border border-[var(--line)] text-[17px] font-semibold focus:outline-none focus:border-[#2f6f84] focus:shadow-[0_0_0_3px_rgba(47,111,132,.18)]"
        />
        <button type="submit" disabled={gesperrt || wert.trim() === ''} className="okto-dark px-5 rounded-xl font-medium disabled:opacity-40">
          Prüfen
        </button>
      </form>
    </>
  );
}

function Tippen({ a, gesperrt, versuch, onAntwort }: { a: Extract<Aufgabe, { typ: 'tippen' }>; gesperrt: boolean; versuch: number; onAntwort: (ok: boolean) => void }) {
  const [p, setP] = useState<{ x: number; y: number } | null>(null);
  const r = a.radius ?? 0.35;
  const ok = p ? Math.hypot(p.x - a.ziel.x, p.y - a.ziel.y) <= r : false;
  return (
    <>
      <Frage text={a.frage} />
      <Graph
        key={versuch}
        {...a.grafik}
        className="border border-[var(--line)]"
        onTipp={gesperrt ? undefined : (x, y) => setP({ x, y })}
        markiert={p ? { ...p, farbe: gesperrt ? (ok ? '#2f6e45' : ROT) : GOLD, r: 7 } : null}
      />
      <p className="text-sm text-[var(--muted)] mt-2">{p ? 'Passt? Dann prüfen. Sonst einfach woanders tippen.' : 'Tippe direkt in den Graphen.'}</p>
      <button onClick={() => onAntwort(ok)} disabled={!p || gesperrt} className="mt-3 w-full okto-dark py-3 rounded-xl font-medium disabled:opacity-40">
        Prüfen
      </button>
    </>
  );
}

const rund = (v: number, n = 2) => v.toLocaleString('de-DE', { maximumFractionDigits: n, minimumFractionDigits: n });

function Sekante({ a, gesperrt, onAntwort }: { a: Extract<Aufgabe, { typ: 'sekante' }>; gesperrt: boolean; onAntwort: (ok: boolean) => void }) {
  const [h, setH] = useState(1.5);
  const x1 = a.x0 + h;
  const m = (a.f(x1) - a.f(a.x0)) / h;
  const gerade = (x: number) => a.f(a.x0) + m * (x - a.x0);
  const [wahl, setWahl] = useState<string | null>(null);
  const optionen = [a.grenzwert, a.grenzwert + 1, a.grenzwert / 2, 0].map(String);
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
        <input type="range" min={0.02} max={2} step={0.01} value={h} onChange={(e) => setH(+e.target.value)} className="w-full mt-1 accent-[#2f6f84]" aria-label="Abstand h" disabled={gesperrt} />
      </label>
      <p className="text-sm text-[var(--muted)] mt-1">{nah ? 'Q liegt jetzt fast auf P. Was passiert mit der Steigung?' : 'Schieb Q immer näher an P heran.'}</p>
      {nah && (
        <div className="mt-4">
          <p className="font-medium mb-2">Gegen welchen Wert strebt die Steigung?</p>
          <div className="grid grid-cols-4 gap-2">
            {optionen.map((o) => (
              <button
                key={o}
                disabled={gesperrt}
                onClick={() => {
                  setWahl(o);
                  onAntwort(o === String(a.grenzwert));
                }}
                className={`h-11 rounded-xl border font-semibold ${gesperrt && wahl === o ? (o === String(a.grenzwert) ? 'border-[#2f6e45] bg-[#e8f5ea]' : 'border-[#c44] bg-[#fbeae7]') : 'border-[var(--line)] bg-white'}`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Tangente({ a, gesperrt, onAntwort }: { a: Extract<Aufgabe, { typ: 'tangente' }>; gesperrt: boolean; onAntwort: (ok: boolean) => void }) {
  const [x0, setX0] = useState(a.bereich[0] + 0.3);
  const m = a.fs(x0);
  const t = (x: number) => a.f(x0) + m * (x - x0);
  const passt = Math.abs(m - a.ziel) <= 0.15;
  return (
    <>
      <Frage text={a.frage} />
      <Graph
        x={[-2.5, 2.5]}
        y={[-1, 5]}
        kurven={[{ f: a.f }]}
        linien={[{ x1: -2.5, y1: t(-2.5), x2: 2.5, y2: t(2.5), farbe: passt ? '#2f6e45' : GOLD }]}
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
        <input type="range" min={a.bereich[0]} max={a.bereich[1]} step={0.01} value={x0} onChange={(e) => setX0(+e.target.value)} className="w-full mt-1 accent-[#2f6f84]" aria-label="Stelle x0" disabled={gesperrt} />
      </label>
      <button onClick={() => onAntwort(passt)} disabled={gesperrt} className="mt-3 w-full okto-dark py-3 rounded-xl font-medium disabled:opacity-40">
        Prüfen
      </button>
    </>
  );
}
