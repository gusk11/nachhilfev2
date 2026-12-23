'use client';

import { useEffect, useState } from 'react';
import { Mascot, MascotSay, mascot } from '@/app/components/Mascot';
import { AufgabeKarte, Tex } from '@/app/components/lernpfad/Aufgaben';
import { Ablauf } from '@/app/components/lernpfad/Ablauf';
import { SchreibTafel } from '@/app/components/lernpfad/SchreibTafel';
import type { Station } from '@/lib/lernpfade/typen';
import { an } from '@/lib/vorname';

/** Merkt sich für diesen Besuch, ob die Tafel offen ist (auch in der nächsten Station) */
let tafelOffen = true;
/** Wiederholungen je Frage und insgesamt je Station */
const MAX_NOCHMAL = 2;
const MAX_GESAMT = 5;

/** Eine Station: Aufgaben nacheinander als Karten, oben Fortschritt, am Ende Auswertung. */
export function StationAnsicht({
  st,
  nr,
  vn,
  onZu,
  onFertig,
  onNaechste,
  extra,
  wiederholen = false,
}: {
  st: Station;
  nr: number;
  vn: string;
  onZu: () => void;
  onFertig: (prozent: number) => void;
  /** nächste Station: läuft nach dem Abschluss von selbst weiter, wenn man nicht abbricht */
  onNaechste?: () => void;
  /** zusätzlicher Inhalt im Abschluss (z. B. gewonnene Sums) */
  extra?: React.ReactNode;
  /** Fragen, die nicht auf Anhieb klappten, kommen am Ende der Station noch einmal: erst die leichtere Variante, dann die zweite */
  wiederholen?: boolean;
}) {
  const [i, setI] = useState(0);
  const [tafel, setTafelRoh] = useState(tafelOffen);
  const setTafel = (an: boolean) => {
    tafelOffen = an;
    setTafelRoh(an);
  };
  const [fuss, setFuss] = useState<HTMLElement | null>(null);
  const [richtig, setRichtig] = useState<boolean[]>([]);
  /** Nummern der Aufgaben, die nach der letzten Karte noch einmal drankommen */
  const [nochmal, setNochmal] = useState<number[]>([]);
  const zaehlt = (a: Station["aufgaben"][number]) => !["info", "entdecken", "animation", "rezept"].includes(a.typ);
  const gewertet = st.aufgaben.filter(zaehlt).length;
  const anzahl = st.aufgaben.length;
  const ende = i >= anzahl + nochmal.length;
  const durch = i >= anzahl; // alle Karten einmal gesehen
  const nr0 = i < anzahl ? i : nochmal[i - anzahl];
  const rueckblick = durch;
  // wievielte Wiederholung dieser Frage: 0 = leichte Variante, 1 = zweite. Ohne Varianten kommt die Frage selbst.
  const runde = rueckblick ? nochmal.slice(0, i - anzahl).filter((n) => n === nr0).length : 0;
  const aufgabe = rueckblick ? (st.aufgaben[nr0]?.varianten?.[runde] ?? st.aufgaben[nr0]) : st.aufgaben[nr0];
  const weiter = (erster: boolean) => {
    if (zaehlt(st.aufgaben[nr0])) {
      if (!rueckblick) setRichtig((r) => [...r, erster]);
      // begrenzt, damit niemand festhängt
      if (wiederholen && !erster && nochmal.length < MAX_GESAMT && nochmal.filter((n) => n === nr0).length < MAX_NOCHMAL) setNochmal([...nochmal, nr0]);
    }
    setI(i + 1);
  };
  const prozent = gewertet
    ? Math.round((richtig.filter(Boolean).length / gewertet) * 100)
    : 100;

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onZu();
    addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [onZu]);
  useEffect(() => {
    // schon vor den Wiederholungen melden: Wer dort abbricht, behält die Station
    if (durch) onFertig(prozent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durch]);
  useEffect(() => {
    if (ende) mascot("celebrate");
  }, [ende]);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col lp-station"
      role="dialog"
      aria-modal="true"
      aria-label={`Station ${nr}: ${st.titel}`}
    >
      <div className="shrink-0 bg-white/90 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <button
            onClick={onZu}
            className="w-10 h-10 grid place-items-center rounded-full hover:bg-[var(--soft)]"
            aria-label="Station schließen"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-[var(--muted)] truncate">
              Station {nr} · {st.titel}
            </div>
            <div className="mt-1 flex gap-1">
              {st.aufgaben.map((_, k) => (
                <i
                  key={k}
                  className="h-1.5 flex-1 rounded-full transition-colors"
                  style={{
                    background:
                      k < i ? "#2f6f84" : k === i ? "#9ccbd8" : "#ebeae6",
                  }}
                />
              ))}
              {nochmal.map((_, k) => (
                <i key={`n${k}`} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: anzahl + k < i ? '#c98a24' : anzahl + k === i ? '#f0c877' : '#f6ead2' }} />
              ))}
            </div>
          </div>
          {!ende && !tafel && (
            <button onClick={() => setTafel(true)} className="hidden md:flex items-center gap-2 h-9 px-3 rounded-lg border border-[var(--line)] bg-white text-sm font-medium">
              Tafel einblenden
            </button>
          )}
        </div>
      </div>
      {!ende ? (
        <div className={`flex-1 min-h-0 w-full mx-auto md:px-6 ${tafel ? 'max-w-6xl md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-5' : 'max-w-2xl'}`}>
          {/* key: jede Aufgabe beginnt oben */}
          <div key={i} className="h-full overflow-y-auto p-3 md:px-0 md:py-5">
            {rueckblick && (
              <div className="mb-3 rounded-xl bg-[#fdf3dc] px-4 py-2.5 text-[15px] font-medium text-[#8a5a12]">{aufgabe === st.aufgaben[nr0] ? 'Noch einmal: Diese Frage hat vorhin nicht auf Anhieb geklappt.' : 'Das üben wir noch einmal, mit anderen Zahlen.'}</div>
            )}
            <AufgabeKarte
              a={aufgabe}
              vn={vn}
              fuss={fuss}
              onFertig={weiter}
            />
            {/* Direkt unter der Aufgabe. Rückmeldung und Knopf bleiben unten sichtbar, reine Hinweise verdecken nichts */}
            <div ref={setFuss} className="mt-3 z-10 has-[[data-fest]]:sticky has-[[data-fest]]:bottom-0" />
          </div>
          {/* Tafel nur, wo Platz daneben ist. Ausgeblendet bleibt sie im Speicher, damit nichts Gezeichnetes verschwindet. */}
          <div className={`hidden py-5 min-h-0 ${tafel ? 'md:block' : ''}`}>
            <SchreibTafel voll onZu={() => setTafel(false)} />
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
            <div className="ls-pop w-full max-w-xl bg-white border border-[var(--line)] rounded-2xl p-7 text-center">
              <div className="flex justify-center">
                <Mascot size={110} expression="celebrate" />
              </div>
              <h2
                className="text-3xl mt-3"
                style={{ fontFamily: "var(--f-head)" }}
              >
                Station geschafft!
              </h2>
              <p className="text-[var(--muted)] mt-1">
                <Tex
                  text={`${richtig.filter(Boolean).length} von ${gewertet} Aufgaben auf Anhieb richtig · ${prozent}\u00a0%`}
                />
              </p>
              <MascotSay
                expression="proud"
                size={48}
                className="mt-5 justify-center text-left"
              >
                {prozent >= 80
                  ? `Super${an(vn)}! Ich hüpfe schon mal zur nächsten Station.`
                  : `Gut durchgehalten${an(vn)}! Wiederhole die Station gern noch einmal.`}
              </MascotSay>
              {extra}
              {onNaechste && (
                <button onClick={onNaechste} className="mt-6 w-full okto-dark py-3 rounded-xl font-medium relative overflow-hidden" autoFocus>
                  Weiter zur nächsten Station
                  <Ablauf onEnde={onNaechste} />
                </button>
              )}
              <button onClick={onZu} className={onNaechste ? 'mt-2 w-full py-3 rounded-xl font-medium text-[var(--muted)]' : 'mt-6 w-full okto-dark py-3 rounded-xl font-medium'} autoFocus={!onNaechste}>
                Zurück zum Pfad
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
