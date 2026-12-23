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

/** Eine Station: Aufgaben nacheinander als Karten, oben Fortschritt, am Ende Auswertung. */
export function StationAnsicht({
  st,
  nr,
  vn,
  onZu,
  onFertig,
  onNaechste,
  extra,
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
}) {
  const [i, setI] = useState(0);
  const [tafel, setTafelRoh] = useState(tafelOffen);
  const setTafel = (an: boolean) => {
    tafelOffen = an;
    setTafelRoh(an);
  };
  const [fuss, setFuss] = useState<HTMLElement | null>(null);
  const [richtig, setRichtig] = useState<boolean[]>([]);
  const zaehlt = (a: Station["aufgaben"][number]) => !["info", "entdecken", "animation", "rezept"].includes(a.typ);
  const gewertet = st.aufgaben.filter(zaehlt).length;
  const ende = i >= st.aufgaben.length;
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
    if (ende) {
      onFertig(prozent);
      mascot("celebrate");
    }
    // nur beim Erreichen des Endes
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
            <AufgabeKarte
              a={st.aufgaben[i]}
              vn={vn}
              fuss={fuss}
              onFertig={(erster) => {
                if (zaehlt(st.aufgaben[i])) setRichtig((r) => [...r, erster]);
                setI(i + 1);
              }}
            />
            {/* Rückmeldung direkt unter der Aufgabe; ist die Aufgabe lang, bleibt sie unten sichtbar */}
            <div ref={setFuss} className="sticky bottom-0 mt-3 z-10" />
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
                  text={`${richtig.filter(Boolean).length} von ${gewertet} Aufgaben auf Anhieb richtig · ${prozent} %`}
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
