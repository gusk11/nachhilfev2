"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Mascot, MascotSay, mascot } from "@/app/components/Mascot";
import { GlassIcon } from "@/app/components/GlassEffect";
import { Icon } from "@/app/components/Icons";
import { AufgabeKarte, Tex } from "@/app/components/lernpfad/Aufgaben";
import { SchreibTafel } from "@/app/components/lernpfad/SchreibTafel";
import { ANALYSIS } from "@/lib/lernpfad-analysis";
import { ANALYSIS_ABI } from "@/lib/lernpfade/analysis";
import { VEKTOREN } from "@/lib/lernpfade/vektoren";
import type { Lernpfad, Station } from "@/lib/lernpfade/typen";
import { an, vorname } from "@/lib/vorname";
import { setDeko } from "@/lib/sumi-deko";

// Prototyp Lernpfad: Stationen auf einem Weg, Sumi hüpft zur nächsten offenen Station.
// Der Stand liegt vorerst nur im Browser (pro Schüler und Pfad).

type Stand = { done: boolean[]; beste: number[] };

const B = 360; // Breite des Wegs in px (feste Spalte)
const ABSTAND = 168;
const OBEN = 96;
const XS = [96, 264, 120, 252, 104, 256];

function punkte(n: number) {
  const p = Array.from({ length: n }, (_, i) => ({
    x: XS[i % XS.length],
    y: OBEN + i * ABSTAND,
  }));
  p.push({ x: B / 2, y: OBEN + n * ABSTAND }); // Ziel
  return p;
}
const seg = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `C${a.x} ${a.y + ABSTAND / 2} ${b.x} ${b.y - ABSTAND / 2} ${b.x} ${b.y}`;
function bez(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number,
) {
  const c1 = { x: a.x, y: a.y + ABSTAND / 2 };
  const c2 = { x: b.x, y: b.y - ABSTAND / 2 };
  const u = 1 - t;
  return {
    x:
      u * u * u * a.x +
      3 * u * u * t * c1.x +
      3 * u * t * t * c2.x +
      t * t * t * b.x,
    y:
      u * u * u * a.y +
      3 * u * u * t * c1.y +
      3 * u * t * t * c2.y +
      t * t * t * b.y,
  };
}
const SUMI = 54;
const sumiAn = (p: { x: number; y: number }) => ({
  x: p.x - SUMI / 2,
  y: p.y - 46 - SUMI,
});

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

  const pts = useMemo(() => punkte(n), [n]);
  const fertig = stand.done.filter(Boolean).length;
  const hier = stand.done.findIndex((d) => !d); // -1 = alles geschafft
  const pos = hier === -1 ? n : hier; // wo Sumi steht (n = Ziel)
  const weg = useMemo(
    () =>
      pts
        .slice(1)
        .map((p, i) => seg(pts[i], p))
        .join(""),
    [pts],
  );
  const wegFertig = useMemo(
    () =>
      pts
        .slice(1, pos + 1)
        .map((p, i) => seg(pts[i], p))
        .join(""),
    [pts, pos],
  );

  // Sumi hüpft in drei Sprüngen den Weg entlang zur neuen Station
  const sumiRef = useRef<HTMLDivElement>(null);
  const alt = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = sumiRef.current;
    if (!el || !geladen) return;
    const von = alt.current;
    alt.current = pos;
    if (
      von === null ||
      von === pos ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const ziel = sumiAn(pts[pos]);
    const frames: Keyframe[] = [];
    const schritte: { x: number; y: number }[] = [];
    const vorwaerts = pos > von;
    for (let k = von; vorwaerts ? k < pos : k > pos; k += vorwaerts ? 1 : -1) {
      const a = pts[vorwaerts ? k : k - 1],
        b = pts[vorwaerts ? k + 1 : k];
      for (let t = 0; t <= 3; t++) {
        const q = bez(a, b, vorwaerts ? t / 3 : 1 - t / 3);
        if (!schritte.length || t > 0) schritte.push(q);
      }
    }
    schritte.forEach((q, i) => {
      const s = sumiAn(q);
      const dx = s.x - ziel.x,
        dy = s.y - ziel.y;
      if (i > 0) {
        const p0 = sumiAn(schritte[i - 1]);
        frames.push({
          transform: `translate(${(p0.x + s.x) / 2 - ziel.x}px, ${(p0.y + s.y) / 2 - ziel.y - 38}px) scale(1.04, .96)`,
          offset: (i - 0.5) / (schritte.length - 1),
        });
      }
      frames.push({
        transform: `translate(${dx}px, ${dy}px) scale(${i === 0 ? 1 : 1.08}, ${i === 0 ? 1 : 0.88})`,
        offset: i / (schritte.length - 1),
      });
    });
    frames[frames.length - 1] = {
      transform: "translate(0, 0) scale(1, 1)",
      offset: 1,
    };
    const anim = el.animate(frames, {
      duration: (420 * (schritte.length - 1)) / 2 + 300,
      easing: "ease-in-out",
    });
    anim.onfinish = () => mascot(pos === n ? "celebrate" : "joy");
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [pos, pts, n, geladen]);

  // beim Öffnen zur aktuellen Station scrollen
  useEffect(() => {
    if (geladen)
      setTimeout(
        () => sumiRef.current?.scrollIntoView({ block: "center" }),
        50,
      );
  }, [geladen]);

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

        {/* Der Weg */}
        <div
          className="relative mx-auto mt-6"
          style={{ width: B, height: pts[n].y + 90 }}
        >
          <svg
            className="absolute inset-0"
            width={B}
            height={pts[n].y + 90}
            aria-hidden
          >
            <path
              d={`M${pts[0].x} ${pts[0].y}${weg}`}
              fill="none"
              stroke="#e3e2dd"
              strokeWidth={14}
              strokeLinecap="round"
            />
            <path
              d={`M${pts[0].x} ${pts[0].y}${weg}`}
              fill="none"
              stroke="#fff"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="2 12"
            />
            {pos > 0 && (
              <path
                d={`M${pts[0].x} ${pts[0].y}${wegFertig}`}
                fill="none"
                stroke="#2f6f84"
                pathLength={1}
                strokeWidth={10}
                strokeLinecap="round"
                className="lp-weg-fertig"
              />
            )}
          </svg>

          {pfad.stationen.map((s, i) => {
            const p = pts[i];
            const zu = !alleOffen && i > fertig && !stand.done[i];
            const links = p.x > B / 2;
            return (
              <div
                key={s.id}
                className="absolute"
                style={{ left: p.x - 38, top: p.y - 38 }}
              >
                <button
                  onClick={() => !zu && setOffen(i)}
                  disabled={zu}
                  className="block rounded-[22px] disabled:cursor-not-allowed"
                  aria-label={`Station ${i + 1}: ${s.titel}${stand.done[i] ? ", geschafft" : zu ? ", noch gesperrt" : ""}`}
                >
                  <GlassIcon
                    tone={stand.done[i] ? "petrol" : zu ? "grau" : "hell"}
                    active={i === hier}
                    icon={
                      stand.done[i] ? (
                        <Icon name="check" size={30} stroke={2.4} />
                      ) : zu ? (
                        <svg
                          width="26"
                          height="26"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="5" y="11" width="14" height="10" rx="2" />
                          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                        </svg>
                      ) : (
                        <span className="text-[26px] font-bold leading-none">
                          {i + 1}
                        </span>
                      )
                    }
                  />
                </button>
                <div
                  className={`absolute top-1/2 -translate-y-1/2 w-[150px] ${links ? "right-[92px] text-right" : "left-[92px]"}`}
                >
                  {s.kapitel && (
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#2f6f84] mb-0.5">
                      {s.kapitel}
                    </div>
                  )}
                  <div
                    className={`text-[15px] font-semibold leading-tight ${zu ? "text-[var(--muted)]" : "text-[var(--ink)]"}`}
                  >
                    {s.titel}
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {stand.done[i] ? `${stand.beste[i]} % auf Anhieb` : s.kurz}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Ziel */}
          <div
            className="absolute flex flex-col items-center"
            style={{ left: pts[n].x - 38, top: pts[n].y - 38, width: 76 }}
          >
            <GlassIcon
              tone={hier === -1 ? "gold" : "grau"}
              icon={
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
                </svg>
              }
            />
            <div className="mt-2 text-[15px] font-semibold text-center whitespace-nowrap">
              {pfad.ziel}
            </div>
          </div>

          {/* Sumi */}
          {geladen && (
            <div
              ref={sumiRef}
              className="absolute z-10 lp-sumi"
              style={{ left: sumiAn(pts[pos]).x, top: sumiAn(pts[pos]).y }}
            >
              <Mascot size={SUMI} listen follow />
            </div>
          )}
        </div>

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

/** Eine Station: Aufgaben nacheinander als Karten, oben Fortschritt, am Ende Auswertung. */
function StationAnsicht({
  st,
  nr,
  vn,
  onZu,
  onFertig,
}: {
  st: Station;
  nr: number;
  vn: string;
  onZu: () => void;
  onFertig: (prozent: number) => void;
}) {
  const [i, setI] = useState(0);
  const [richtig, setRichtig] = useState<boolean[]>([]);
  const gewertet = st.aufgaben.filter((a) => a.typ !== "info").length;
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
                  if (st.aufgaben[i].typ !== "info")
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
