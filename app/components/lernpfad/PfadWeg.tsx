'use client';

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ItemBild } from '@/app/components/SumiDeko';
import { itemById } from '@/lib/learnsome-shop';
import { Mascot, mascot } from '@/app/components/Mascot';
import { GlassIcon } from '@/app/components/GlassEffect';
import { Icon } from '@/app/components/Icons';
import type { Station } from '@/lib/lernpfade/typen';

// Der Weg eines Lernpfads: Stationen als Kacheln, Sumi hüpft zur nächsten offenen Station.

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
/** so lange braucht Sumi bis zur nächsten Station, dann darf sie aufgehen */
export const SPRUNG_MS = 1500;
const SUMI = 54;
const sumiAn = (p: { x: number; y: number }) => ({
  x: p.x - SUMI / 2,
  y: p.y - 46 - SUMI,
});


export function PfadWeg({
  stationen,
  done,
  beste,
  ziel,
  geladen = true,
  alleOffen = false,
  fenster = false,
  item = null,
  wartet = false,
  onOeffnen,
}: {
  stationen: Pick<Station, 'id' | 'titel' | 'kurz' | 'kapitel'>[];
  done: boolean[];
  beste: number[];
  ziel: string;
  geladen?: boolean;
  alleOffen?: boolean;
  /** Ausschnitt mit eigenem Scrollen: aktuelle und nächste Station klar, der Rest grau */
  fenster?: boolean;
  /** Artefakt am Ziel (Item-id) */
  item?: string | null;
  /** solange eine Station offen ist, bleibt Sumi stehen und hüpft erst danach */
  wartet?: boolean;
  onOeffnen: (i: number) => void;
}) {
  const n = stationen.length;
  const fertig = done.filter(Boolean).length;
  const hier = done.findIndex((d) => !d); // -1 = alles geschafft
  const pos = hier === -1 ? n : hier; // wo Sumi steht (n = Ziel)
  const pts = useMemo(() => punkte(n), [n]);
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
  const box = useRef<HTMLDivElement>(null);
  const [amZiel, setAmZiel] = useState(false);
  const [anSumi, setAnSumi] = useState(false);
  const zeige = useCallback(
    (y: number, weich = true) => {
      const el = box.current;
      const behavior = weich && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
      if (fenster && el) el.scrollTo({ top: y - el.clientHeight * 0.36, behavior });
      else sumiRef.current?.scrollIntoView({ block: 'center', behavior });
    },
    [fenster],
  );
  const alt = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = sumiRef.current;
    if (!el || !geladen || wartet) return;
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
    zeige(ziel.y + SUMI);
  }, [pos, pts, n, geladen, wartet, zeige]);

  // beim Öffnen zur aktuellen Station scrollen
  const start = useRef(pos);
  useEffect(() => {
    if (!geladen) return;
    const uhr = setTimeout(() => zeige(sumiAn(pts[start.current]).y + SUMI, false), 50);
    return () => clearTimeout(uhr);
  }, [geladen, pts, zeige]);

  const name = item ? itemById(item)?.name : undefined;
  const hoehe = pts[n].y + (item ? 250 : 90);

  const karte = (
    <>
        {/* Der Weg */}
        <div
          className={`relative mx-auto ${fenster ? 'mt-4' : 'mt-6'}`}
          style={{ width: B, height: hoehe }}
        >
          <svg
            className="absolute inset-0"
            width={B}
            height={hoehe}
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

          {stationen.map((s, i) => {
            const p = pts[i];
            const zu = !alleOffen && i > fertig && !done[i];
            const links = p.x > B / 2;
            const fern = fenster && i > pos + 1 && !done[i];
            return (
              <div
                key={s.id}
                className="absolute"
                style={{ left: p.x - 38, top: p.y - 38 }}
              >
                <button
                  onClick={() => !zu && onOeffnen(i)}
                  disabled={zu}
                  className="block rounded-[22px] disabled:cursor-not-allowed"
                  aria-label={`Station ${i + 1}: ${s.titel}${done[i] ? ", geschafft" : zu ? ", noch gesperrt" : ""}`}
                >
                  <GlassIcon
                    tone={done[i] ? "petrol" : zu || fern ? "grau" : "hell"}
                    active={i === hier}
                    icon={
                      done[i] ? (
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
                  className={`absolute top-1/2 -translate-y-1/2 w-[150px] transition-opacity duration-500 ${fern ? "opacity-45" : ""} ${links ? "right-[92px] text-right" : "left-[92px]"}`}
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
                    {done[i] ? `${beste[i]} % auf Anhieb` : s.kurz}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Ziel */}
          {item ? (
            <div className="absolute flex flex-col items-center" style={{ left: pts[n].x - 90, top: pts[n].y - 38, width: 180 }}>
              <button
                onClick={() => setAnSumi(!anSumi)}
                className="ls-rahmen r-e"
                style={{ width: 132, height: 132, '--rc': '#7b4fc9' } as React.CSSProperties}
                aria-label={anSumi ? `${name} allein ansehen` : `${name} an Sumi ansehen`}
              >
                {anSumi ? (
                  <ItemBild id={item} size={78} />
                ) : (
                  <img src={`/learnsum/items/${item}.webp`} alt="" width={78} height={78} className={hier === -1 ? 'ls-wackel' : ''} />
                )}
              </button>
              <div className="mt-2.5 text-[16px] font-semibold">{name}</div>
              <div className="text-xs text-[var(--muted)] text-center">
                {hier === -1 ? 'gehört jetzt dir' : `bekommst du nach Station ${n}`}
              </div>
            </div>
          ) : (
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
              {ziel}
            </div>
          </div>
          )}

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

    </>
  );
  if (!fenster) return karte;
  return (
    <div className="lp-fenster relative rounded-2xl overflow-hidden border border-[var(--line)]">
      <div
        ref={box}
        className="h-full overflow-y-auto overflow-x-hidden overscroll-contain"
        onScroll={(e) => {
          const el = e.currentTarget;
          setAmZiel(el.scrollTop + el.clientHeight > pts[n].y);
        }}
      >
        {karte}
      </div>
      {!(amZiel && pos === n) && (
        <button
          onClick={() => zeige(amZiel ? pts[pos].y : pts[n].y)}
          className="absolute right-3 bottom-3 z-20 flex items-center gap-2 rounded-full bg-white border border-[var(--line)] shadow-md pl-2.5 pr-4 h-12 text-sm font-semibold"
        >
          {amZiel ? (
            <span className="w-8 h-8 grid place-items-center text-[#2f6f84] text-lg" aria-hidden>↑</span>
          ) : item ? (
            <img src={`/learnsum/items/${item}.webp`} alt="" width={30} height={30} />
          ) : (
            <span className="w-8 h-8 grid place-items-center text-[#2f6f84] text-lg" aria-hidden>↓</span>
          )}
          {amZiel ? 'Zu meiner Station' : item ? 'Dein Artefakt' : 'Zum Ziel'}
        </button>
      )}
    </div>
  );
}
