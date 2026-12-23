'use client';

import { useEffect, useState } from 'react';
import { Mascot, MascotSay, mascot } from '@/app/components/Mascot';
import { AufgabeKarte, Tex } from '@/app/components/lernpfad/Aufgaben';
import { SchreibTafel } from '@/app/components/lernpfad/SchreibTafel';
import type { Station } from '@/lib/lernpfade/typen';
import { an } from '@/lib/vorname';

/** Eine Station: Aufgaben nacheinander als Karten, oben Fortschritt, am Ende Auswertung. */
export function StationAnsicht({
  st,
  nr,
  vn,
  onZu,
  onFertig,
  extra,
}: {
  st: Station;
  nr: number;
  vn: string;
  onZu: () => void;
  onFertig: (prozent: number) => void;
  /** zusätzlicher Inhalt im Abschluss (z. B. gewonnene Sums) */
  extra?: React.ReactNode;
}) {
  const [i, setI] = useState(0);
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
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center gap-3">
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
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="min-h-full flex items-start sm:items-center justify-center p-4 sm:p-6">
          {!ende ? (
            <div className="w-full max-w-xl flex flex-col items-center gap-4">
              <AufgabeKarte
                key={i}
                a={st.aufgaben[i]}
                vn={vn}
                onFertig={(erster) => {
                  if (zaehlt(st.aufgaben[i]))
                    setRichtig((r) => [...r, erster]);
                  setI(i + 1);
                }}
              />
              <SchreibTafel key={`t${i}`} />
            </div>
          ) : (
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
              <button
                onClick={onZu}
                className="mt-6 w-full okto-dark py-3 rounded-xl font-medium"
                autoFocus
              >
                Zurück zum Pfad
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
