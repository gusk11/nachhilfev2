"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Mascot, MascotSay } from "@/app/components/Mascot";
import { PfadWeg } from "@/app/components/lernpfad/PfadWeg";
import { StationAnsicht } from "@/app/components/lernpfad/StationAnsicht";
import { ANALYSIS } from "@/lib/lernpfad-analysis";
import { ANALYSIS_ABI } from "@/lib/lernpfade/analysis";
import { VEKTOREN } from "@/lib/lernpfade/vektoren";
import type { Lernpfad } from "@/lib/lernpfade/typen";
import { an, vorname } from "@/lib/vorname";
import { setDeko } from "@/lib/sumi-deko";

// Prototyp Lernpfad: Stationen auf einem Weg, Sumi hüpft zur nächsten offenen Station.
// Der Stand liegt vorerst nur im Browser (pro Schüler und Pfad).

type Stand = { done: boolean[]; beste: number[] };

export default function LernpfadSeite() {
  const { id } = useParams<{ id: string }>();
  const such = useSearchParams();
  const wahl = such.get("pfad");
  const alleOffen = such.get("alle") === "1"; // zum Testen: alle Stationen offen
  const pfad: Lernpfad =
    wahl === "grundlagen" ? ANALYSIS : wahl === "vektoren" ? VEKTOREN : ANALYSIS_ABI;
  const n = pfad.stationen.length;
  const KEY = `lernpfad:${id}:${pfad.id}`;
  const leer = useMemo<Stand>(
    () => ({ done: Array(n).fill(false), beste: Array(n).fill(0) }),
    [n],
  );
  const [stand, setStand] = useState<Stand>(leer);
  const [geladen, setGeladen] = useState(false);
  const [offen, setOffen] = useState<number | null>(null);
  const [vn, setVn] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const s = JSON.parse(
          localStorage.getItem(KEY) ?? "null",
        ) as Stand | null;
        if (s?.done?.length === n) setStand(s);
      } catch {}
      setGeladen(true);
    }, 0);
    fetch("/api/learnsome/shop", { signal: AbortSignal.timeout(10000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.name) setVn(vorname(j.name));
        if (j?.shop) setDeko(j.shop.equipped);
      })
      .catch(() => {});
    return () => clearTimeout(t);
  }, [KEY, n]);
  useEffect(() => {
    if (geladen) localStorage.setItem(KEY, JSON.stringify(stand));
  }, [stand, geladen, KEY]);

  const fertig = stand.done.filter(Boolean).length;
  const hier = stand.done.findIndex((d) => !d); // -1 = alles geschafft

  const stationFertig = useCallback((i: number, punkte: number) => {
    setStand((s) => {
      const done = [...s.done];
      const beste = [...s.beste];
      done[i] = true;
      beste[i] = Math.max(beste[i], punkte);
      return { done, beste };
    });
  }, []);

  const st = offen !== null ? pfad.stationen[offen] : null;

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-20 shrink-0 bg-white/90 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link
            href={`/student/${id}`}
            className="flex items-center gap-2 text-[var(--ink)] shrink-0"
            title="Zurück zum Dashboard"
          >
            <Mascot size={30} listen />
            <span style={{ fontFamily: "var(--f-head)", fontSize: 20 }}>
              Lernpfad
            </span>
          </Link>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#eef6f8] text-[#2f6f84] whitespace-nowrap">
            {fertig} von {n} Stationen
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-5 pb-16">
        <section className="rounded-2xl bg-white border border-[var(--line)] p-5">
          <div className="text-xs uppercase tracking-widest text-[var(--steel)]">
            {pfad.fach} · Prototyp
          </div>
          <h1 className="text-2xl mt-1" style={{ fontFamily: "var(--f-head)" }}>
            {pfad.titel}
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            Ziel: {pfad.ziel}
          </p>
          <div
            className="mt-3 flex gap-1.5"
            aria-label={`${fertig} von ${n} Stationen geschafft`}
          >
            {pfad.stationen.map((s, i) => (
              <i
                key={s.id}
                className="h-2 flex-1 rounded-full"
                style={{
                  background: stand.done[i]
                    ? "#2f6f84"
                    : i === hier
                      ? "#9ccbd8"
                      : "#ebeae6",
                }}
              />
            ))}
          </div>
          {hier !== -1 ? (
            <button
              onClick={() => setOffen(hier)}
              className="mt-4 w-full okto-dark py-3 rounded-xl font-medium"
            >
              {fertig ? "Weiter" : "Los geht’s"}: {pfad.stationen[hier].titel}
            </button>
          ) : (
            <MascotSay expression="celebrate" size={52} className="mt-4">
              Pfad geschafft{an(vn)}! Alle Stationen kannst du jederzeit
              wiederholen.
            </MascotSay>
          )}
        </section>

        <nav className="mt-3 flex gap-2 justify-center" aria-label="Lernpfad wählen">
          {[
            ["analysis", "Analysis", ANALYSIS_ABI.id],
            ["vektoren", "Vektoren", VEKTOREN.id],
          ].map(([k, name, pid]) => (
            <Link
              key={k}
              href={`/student/${id}/lernpfad?pfad=${k}${alleOffen ? "&alle=1" : ""}`}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border ${pfad.id === pid ? "bg-[#2f6f84] text-white border-[#2f6f84]" : "bg-white border-[var(--line)] text-[var(--ink)]"}`}
            >
              {name}
            </Link>
          ))}
        </nav>

        <PfadWeg
          stationen={pfad.stationen}
          done={stand.done}
          beste={stand.beste}
          ziel={pfad.ziel}
          geladen={geladen}
          alleOffen={alleOffen}
          onOeffnen={setOffen}
        />

        <p className="text-center text-xs text-[var(--muted)] mt-2">
          Prototyp: Der Stand bleibt nur in diesem Browser.{" "}
          <button className="underline" onClick={() => setStand(leer)}>
            Zurücksetzen
          </button>
        </p>
      </main>

      {st && offen !== null && (
        <StationAnsicht
          key={st.id}
          st={st}
          nr={offen + 1}
          vn={vn}
          onZu={() => setOffen(null)}
          onFertig={(p) => stationFertig(offen, p)}
        />
      )}
    </div>
  );
}

