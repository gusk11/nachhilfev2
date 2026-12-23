'use client';

/* eslint-disable @next/next/no-img-element */
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ablauf } from '@/app/components/lernpfad/Ablauf';
import { SumiDeko } from '@/app/components/SumiDeko';
import { mascot } from '@/app/components/Mascot';
import { Muenze } from '@/app/components/lernwelt/Teile';
import { BOXES, ITEMS, RARITY, itemById, type Box, type Rarity, type Slot } from '@/lib/learnsome-shop';
import { setDeko as dekoUeberall } from '@/lib/sumi-deko';

// Shop der Lernwelt: links Sumi, rechts Kisten und Schrank. Aussehen und Kisten wie im Sumi-Shop von LearnSum.
const PLAETZE: [Slot, string][] = [['kopf', 'Kopf'], ['hals', 'Hals'], ['extra', 'Daneben']];
const RANG = { g: 0, s: 1, e: 2, l: 3 };
type Deko = Record<string, string>;
type Gewinn = { box: Box; teil: string; deko: Deko; sums: number };

async function senden(pfad: string, body: object) {
  const r = await fetch(pfad, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.fehler ?? 'Das hat nicht geklappt.');
  return d;
}

export function Shop({ sums: sumsStart, deko: dekoStart, inventar: inventarStart, zielItems }: { sums: number; deko: Deko; inventar: string[]; zielItems: string[] }) {
  const router = useRouter();
  const [sums, setSums] = useState(sumsStart);
  const [deko, setDeko] = useState(dekoStart);
  const [inventar, setInventar] = useState(inventarStart);
  const [reiter, setReiter] = useState<'kisten' | 'schrank'>('kisten');
  const [laeuft, setLaeuft] = useState('');
  const [fehler, setFehler] = useState('');
  const [gewinn, setGewinn] = useState<Gewinn | null>(null);

  const anziehen = (d: Deko) => {
    setDeko(d);
    dekoUeberall(d); // jeder Sumi auf der Seite trägt es sofort
  };
  const versuche = async (was: string, tu: () => Promise<void>) => {
    setLaeuft(was);
    setFehler('');
    try {
      await tu();
    } catch (e) {
      setFehler(e instanceof TypeError ? 'Keine Verbindung. Probier es gleich noch mal.' : (e as Error).message);
    } finally {
      setLaeuft('');
    }
  };
  const oeffnen = (box: Box) => versuche(box.id, async () => setGewinn({ box, ...(await senden('/api/abi/shop', { box: box.id })) }));
  const tragen = (id: string) =>
    versuche(id, async () => {
      anziehen((await senden('/api/abi/deko', { item: id, an: !Object.values(deko).includes(id) })).deko);
      mascot('joy');
    });
  const gezeigt = () => {
    if (!gewinn) return;
    anziehen(gewinn.deko);
    setSums(gewinn.sums);
    setInventar((i) => [...i, gewinn.teil]);
    mascot('celebrate');
    router.refresh(); // Sums in der Kopfzeile
  };

  const uebrig = ITEMS.filter((i) => !i.lehrer && !inventar.includes(i.id) && !zielItems.includes(i.id)).length;
  const teile = ITEMS.filter((i) => inventar.includes(i.id)).sort((a, b) => RANG[b.rarity] - RANG[a.rarity] || a.name.localeCompare(b.name, 'de'));

  return (
    <div className="w-full max-w-4xl mx-auto grid gap-4 md:grid-cols-[280px_minmax(0,1fr)] items-start">
      <section className="rounded-3xl border border-[var(--line)] bg-[linear-gradient(180deg,#eef5f7,#f8f7f3)] px-5 pt-12 pb-6 flex flex-col items-center text-center md:sticky md:top-20">
        <SumiDeko size={140} equipped={deko} listen follow />
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#fdf3dc] text-[#8a5a12] font-semibold px-4 py-1.5">
          <Muenze s={22} /> {sums} Sums
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]">2 Minuten lernen geben 1 Sum, jede neue Station 5.</p>
      </section>

      <section className="rounded-3xl border border-[var(--line)] bg-white p-4 sm:p-5">
        <div className="p-1 flex gap-1 rounded-full bg-[#f3f2ee]" role="tablist">
          {(['kisten', 'schrank'] as const).map((r) => (
            <button key={r} role="tab" aria-selected={reiter === r} onClick={() => setReiter(r)} className={`flex-1 h-10 rounded-full text-[15px] ${reiter === r ? 'bg-white font-semibold shadow-sm' : 'text-[var(--muted)]'}`}>
              {r === 'kisten' ? 'Kisten' : `Schrank (${teile.length})`}
            </button>
          ))}
        </div>
        {fehler && <p role="alert" className="mt-3 text-sm text-center text-[#b23a2a]">{fehler}</p>}

        {reiter === 'kisten' ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {BOXES.map((box) => {
              const fehlt = box.price - sums;
              const geht = fehlt <= 0 && uebrig > 0;
              return (
                <div key={box.id} className="rounded-2xl bg-[#f8f7f3] p-4 flex flex-col items-center text-center">
                  <img src={`/learnsum/shop/${box.id}-zu.webp`} alt="" width={170} height={170} className="-my-4" />
                  <div className="mt-1 font-semibold text-[17px]">{box.name}</div>
                  <div className="text-sm text-[var(--muted)]">{box.note}</div>
                  <div className="mt-1 mb-4 text-xs text-[var(--muted)]">
                    {(Object.entries(box.odds) as [Rarity, number][]).map(([r, n]) => `${RARITY[r].name} ${n} %`).join(' · ')}
                  </div>
                  <button disabled={!!laeuft || !geht} onClick={() => oeffnen(box)} className={`mt-auto w-full h-12 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5 ${geht ? 'okto-dark' : 'bg-[#eceae4] text-[var(--muted)]'}`}>
                    {laeuft === box.id ? '…' : !uebrig ? 'Du hast schon alles' : geht ? <>Öffnen · <Muenze s={18} /> {box.price}</> : <>Noch {fehlt} <Muenze s={18} /></>}
                  </button>
                </div>
              );
            })}
            <p className="sm:col-span-2 text-sm text-center text-[var(--muted)]">In jeder Kiste ist ein Teil, das du noch nicht hast.</p>
          </div>
        ) : teile.length ? (
          <div className="mt-4 grid gap-4">
            {PLAETZE.map(([platz, name]) => {
              const hier = teile.filter((i) => i.slot === platz);
              return hier.length ? (
                <div key={platz}>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{name}</div>
                  <div className="mt-1 grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-1">
                    {hier.map((i) => {
                      const an = deko[platz] === i.id;
                      return (
                        <button key={i.id} disabled={!!laeuft} aria-pressed={an} onClick={() => tragen(i.id)} className={`ls-kachel relative p-2 rounded-[20px] flex flex-col items-center gap-1 ${an ? 'an bg-[#eef5f7]' : ''}`}>
                          <Rahmen id={i.id} groesse={78} />
                          <span className="text-xs">{i.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null;
            })}
            <p className="text-sm text-center text-[var(--muted)]">Antippen zum Anziehen oder Ausziehen</p>
          </div>
        ) : (
          <p className="my-10 text-center text-[var(--muted)]">Noch leer. Öffne deine erste Kiste oder schaffe einen Pfad mit Item.</p>
        )}
      </section>
      {gewinn && <KisteAuf box={gewinn.box} teil={gewinn.teil} onZeigt={gezeigt} onFertig={() => setGewinn(null)} />}
    </div>
  );
}

/** Ein Teil im Ring, die Farbe zeigt die Seltenheit */
function Rahmen({ id, groesse }: { id: string; groesse: number }) {
  const r = itemById(id)!.rarity;
  return (
    <span className={`ls-rahmen r-${r} shrink-0`} style={{ width: groesse, height: groesse, '--rc': RARITY[r].color } as React.CSSProperties}>
      <img src={`/learnsum/items/${id}.webp`} alt="" draggable={false} className="relative" style={{ width: groesse * 0.56, height: groesse * 0.56, objectFit: 'contain' }} />
    </span>
  );
}

/** Kiste wackelt und springt auf, das Teil steigt heraus, fliegt nach oben weg und landet im Ring. Antippen überspringt, danach geht es von selbst weiter. */
const FUNKEN = [[-120, -90], [110, -110], [-60, -170], [70, -180], [-150, -20], [150, -30], [-90, -140], [20, -200], [130, -70], [-20, -150]];
function KisteAuf({ box, teil, onZeigt, onFertig }: { box: Box; teil: string; onZeigt: () => void; onFertig: () => void }) {
  const it = itemById(teil)!;
  const [phase, setPhase] = useState<'zu' | 'los' | 'offen' | 'zeigt'>('zu');
  const einmal = useRef(false);
  const zeigt = useRef(onZeigt);
  useEffect(() => {
    zeigt.current = onZeigt;
  });
  const aufdecken = useCallback(() => {
    if (einmal.current) return;
    einmal.current = true;
    setPhase('zeigt');
    zeigt.current();
  }, []);
  useEffect(() => {
    new Image().src = `/learnsum/items/${teil}.webp`;
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const uhren = [setTimeout(() => setPhase('los'), 60), setTimeout(() => setPhase('offen'), ruhig ? 200 : 1000), setTimeout(aufdecken, ruhig ? 700 : 3000)];
    return () => uhren.forEach(clearTimeout);
  }, [aufdecken, teil]);
  // an den body: Die Einblendung der Seite (transform) würde das Fenster sonst verschieben
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Kiste öffnen" onClick={aufdecken} className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-4" style={{ background: 'radial-gradient(circle at 50% 40%, rgba(20,54,70,.97), rgba(7,20,28,.985))', '--rc': RARITY[it.rarity].color } as React.CSSProperties}>
      {phase !== 'zeigt' ? (
        <>
          <div className={`ls-kiste ${phase === 'zu' ? '' : phase}`}>
            <i className="k-strahl" />
            <img className="k-zu" src={`/learnsum/shop/${box.id}-zu.webp`} alt={box.name} />
            <img className="k-auf" src={`/learnsum/shop/${box.id}-auf.webp`} alt="" />
            <span className="k-schacht"><img src={`/learnsum/items/${teil}.webp`} alt="" /></span>
            <b className="k-funken">
              {FUNKEN.slice(0, { g: 3, s: 6, e: 10, l: 10 }[it.rarity]).map(([x, y], n) => (
                <i key={n} style={{ '--x': `${x}px`, '--y': `${y}px` } as React.CSSProperties} />
              ))}
            </b>
          </div>
          <p className="absolute bottom-8 text-sm" style={{ color: 'rgba(255,255,255,.6)' }}>Antippen zum Überspringen</p>
        </>
      ) : (
        <div className="ls-gewinn landet flex flex-col items-center text-center" style={{ color: '#fff' }}>
          <div className={`ls-ring r-${it.rarity} flex items-center justify-center w-[220px] h-[220px]`}>
            <i className="r-strahlen" />
            <i className="r-glow" />
            <Rahmen id={teil} groesse={190} />
          </div>
          <div className="mt-3 text-sm font-semibold uppercase tracking-widest" style={{ color: 'color-mix(in srgb, var(--rc) 60%, #fff)' }}>{RARITY[it.rarity].name}</div>
          <div className="text-3xl" style={{ fontFamily: 'var(--f-head)', color: '#fff' }}>{it.name}</div>
          <p className="mt-1.5" style={{ color: 'rgba(255,255,255,.9)' }}>Glückwunsch! Ich hab es gleich angezogen.</p>
          <button autoFocus onClick={onFertig} className="relative overflow-hidden mt-5 bg-white text-[var(--ink)] px-10 h-12 rounded-xl font-semibold">
            Super!
            <Ablauf onEnde={onFertig} farbe="#2f6f84" />
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
