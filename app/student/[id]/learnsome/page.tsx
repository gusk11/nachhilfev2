'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { Loading, reactLogo } from '@/app/components/Logo';
import { Mascot, MascotSay } from '@/app/components/Mascot';
import { dayEnd, dayKey, fmtInterval, itemKey, previews, review, reviewItems, streak, todayPlan, type CardState, type Grade } from '@/lib/srs';
import { BOXES, DEFAULT_CFG, ITEMS, RARITY, goalProgress, itemById, sums, type Box, type LsCfg, type Shop, type Slot } from '@/lib/learnsome-shop';
import { ItemBild, SumiDeko } from '@/app/components/SumiDeko';
import { mascot } from '@/app/components/Mascot';
import { Icon } from '@/app/components/Icons';

type Item =
  | { type: 'note'; kicker?: string; title: string; body: string }
  | { type: 'mc'; key?: string; q: string; options: string[]; answer: number; explain?: string }
  | { type: 'card'; key?: string; front: string; back: string };
type Deck = { id: string; title: string; subject?: string; date?: string; items: Item[] };

/* Text mit $LaTeX$ und Zeilenumbrüchen */
function Rich({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <span className={className} style={{ whiteSpace: 'pre-line' }}>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 2 ? (
          <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false }) }} />
        ) : (
          <span key={i}>{p.replace(/\\n/g, '\n')}</span>
        ),
      )}
    </span>
  );
}


// LearnSum: ein einziger Feed. Oben wählt man im Dropdown, was drankommt („Heute“ nach FSRS oder ein
// einzelnes Deck). Es kommt immer eine Karte nach der anderen: die nächste erscheint erst beim
// Weiterscrollen. Bewertet wird wie in Anki mit vier Stufen (Nochmal / Schwer / Gut / Leicht).
// Wer eine Karte ohne Bewertung wegscrollt, bekommt sie ein paar Karten später noch einmal.

type Entry = { uid: string; key: string | null; deckTitle: string; item: Item; weak?: boolean };
const TODAY = '__heute';
const LATER = 5; // übersprungene oder „Nochmal“-Karten kommen so viele Karten später wieder
let uidN = 0;
const uid = () => `e${++uidN}`;

export default function LearnSumPage() {
  const { id } = useParams<{ id: string }>();
  const [decks, setDecks] = useState<Deck[] | null>(null);
  const [error, setError] = useState('');
  const [cards, setCards] = useState<Record<string, CardState>>({});
  const [reviews, setReviews] = useState<number[]>([]);
  const [weak, setWeak] = useState<string[]>([]);
  const [source, setSource] = useState(TODAY);
  const [now, setNow] = useState(0);
  const [run, setRun] = useState(0); // neu starten (Quelle gewechselt, „weiter lernen“)
  const [extra, setExtra] = useState(false); // „Weiter mit neuen Karten“: über das Tageslimit hinaus
  const [cfg, setCfg] = useState<LsCfg>(DEFAULT_CFG);
  const [shop, setShop] = useState<Shop | null>(null);
  const [time, setTime] = useState({ today: 0, total: 0 });
  const [shopOpen, setShopOpen] = useState(false);
  const [live, setLive] = useState(false); // läuft gerade eine Stunde? Dann ist der Shop zu
  const [doneKeys, setDoneKeys] = useState<Set<string>>(() => new Set()); // heute erledigt (Schwer/Gut/Leicht)

  useEffect(() => {
    fetch(`/api/learnsome?day=${dayKey(Date.now())}`, { signal: AbortSignal.timeout(20000) })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(`${r.status} ${(await r.json().catch(() => ({}))).error ?? ''}`)))
      .then((j: { decks: Deck[]; cards?: Record<string, CardState>; reviews?: number[]; weak?: string[]; cfg?: LsCfg; shop?: Shop | null; time?: { today: number; total: number }; live?: boolean }) => {
        setDecks(j.decks);
        setCards(j.cards ?? {});
        setReviews(j.reviews ?? []);
        setWeak(j.weak ?? []);
        if (j.cfg) setCfg(j.cfg);
        setShop(j.shop ?? null);
        if (j.time) setTime(j.time);
        setLive(!!j.live);
        // vom Dashboard mit ?shop=1: Shop gleich öffnen
        if (j.shop && !j.live && new URLSearchParams(window.location.search).get('shop')) setShopOpen(true);
        setNow(Date.now());
      })
      .catch((e) => setError(`Konnte nicht geladen werden (${e instanceof Error ? e.name : String(e).slice(0, 160)}).`));
  }, []);

  const items = useMemo(() => (decks ? reviewItems(decks) : []), [decks]);
  const plan = useMemo(() => todayPlan(items, cards, now || 0, weak), [items, cards, now, weak]);

  // Die Reihenfolge wird beim Start festgelegt und ändert sich durch Bewertungen nicht mehr
  const [entries, setEntries] = useState<Entry[] | null>(null);
  // „Heute“: die Karten werden beim Start festgelegt; die Zahl wird nur kleiner, nie größer
  const started = useRef('');
  useEffect(() => {
    if (!decks || !now) return;
    const k = `${source}:${run}`;
    if (started.current === k) return;
    started.current = k;
    const weakSet = new Set(weak);
    let list: Entry[];
    if (source === TODAY) {
      const inQueue = new Set(plan.queue.map((r) => r.key));
      const more = extra ? items.filter((i) => !cards[i.key] && !inQueue.has(i.key)).slice(0, 10) : [];
      list = [...plan.queue, ...more].map((r) => ({ uid: uid(), key: r.key, deckTitle: r.deckTitle, item: r.item, weak: !cards[r.key] && weakSet.has(r.key) }));
    } else {
      const d = decks.find((x) => x.id === source);
      list = d ? d.items.map((it) => ({ uid: uid(), key: itemKey(d.id, it), deckTitle: d.title, item: it })) : [];
    }
    setEntries(list);
  }, [decks, now, source, run, plan, cards, weak, extra, items]);
  const todayKeys = useMemo(() => (entries && source === TODAY ? new Set(entries.map((e) => e.key).filter((k): k is string => !!k)) : null), [entries, source]);
  const todayLeft = todayKeys ? [...todayKeys].filter((k) => !doneKeys.has(k)).length : plan.queue.length;

  // Lernzeit im Feed messen: zählt nur, solange die Seite sichtbar ist und in der letzten Minute bedient wurde
  useEffect(() => {
    let lastAct = Date.now();
    let acc = 0;
    const act = () => (lastAct = Date.now());
    const evs = ['pointerdown', 'wheel', 'keydown', 'touchstart', 'scroll'];
    evs.forEach((e) => window.addEventListener(e, act, { capture: true, passive: true }));
    const send = () => {
      if (acc < 1) return;
      const sec = Math.min(60, Math.round(acc));
      acc = 0;
      fetch('/api/learnsome/time', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ day: dayKey(Date.now()), sec }), keepalive: true })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { today: number; total: number } | null) => j && setTime(j))
        .catch(() => {});
    };
    const tick = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastAct < 60000) {
        acc += 1;
        setTime((t) => ({ today: t.today + 1, total: t.total + 1 }));
      }
    }, 1000);
    const flush = setInterval(send, 30000);
    const hide = () => document.visibilityState === 'hidden' && send();
    document.addEventListener('visibilitychange', hide);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, act, { capture: true }));
      clearInterval(tick);
      clearInterval(flush);
      document.removeEventListener('visibilitychange', hide);
      send();
    };
  }, []);

  // Tagesziel (vom Lehrer festgelegt)
  const todayStr = dayKey(now || 0);
  const goal = goalProgress(cfg.goal, reviews.filter((t) => dayKey(t) === todayStr).length, time.today);
  const goalDone = !!goal?.done;
  const wasDone = useRef<boolean | null>(null);
  useEffect(() => {
    if (!goal) return;
    if (wasDone.current === false && goalDone) mascot('celebrate');
    wasDone.current = goalDone;
  }, [goal, goalDone]);

  // Bewertung: sofort lokal rechnen (flüssig), dann den Stand vom Server übernehmen
  const rate = useCallback((key: string, grade: Grade) => {
    const t = Date.now();
    setCards((c) => ({ ...c, [key]: review(c[key], grade, t) }));
    setReviews((r) => [...r, t]);
    if (grade >= 2) setDoneKeys((d) => new Set(d).add(key));
    fetch('/api/learnsome/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, rating: grade }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { key: string; state: CardState } | null) => j && setCards((c) => ({ ...c, [j.key]: j.state })))
      .catch(() => {});
  }, []);

  const restart = (src: string, more = false) => {
    setExtra(more);
    setSource(src);
    setNow(Date.now());
    setRun((r) => r + 1);
  };
  const days = streak(reviews, now || 0);

  return (
    <div className="okto-ls h-[100dvh] flex flex-col">
      <header className="shrink-0 bg-white/90 border-b border-[var(--line)]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link href={`/student/${id}`} className="flex items-center gap-2 text-[var(--ink)] shrink-0">
            {shop ? <SumiDeko size={30} equipped={shop.equipped} listen /> : <Mascot size={30} listen />}
            <span className="hidden sm:inline" style={{ fontFamily: 'var(--f-head)', fontSize: 20 }}>LearnSum</span>
          </Link>
          <span className="flex items-center gap-2 shrink-0">
            {goal && (
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${goal.done ? 'bg-[#e8f5ea] text-[#2f6e45]' : 'bg-[#fbeae7] text-[#9c3b2e]'}`}
                title="Tagesziel"
              >
                {goal.done ? '✓ Tagesziel' : `Ziel ${goal.have}/${goal.need} ${goal.unit}`}
              </span>
            )}
            {days > 0 && (
              <span className="text-sm text-[var(--muted)] whitespace-nowrap inline-flex items-center gap-1" title="Tage in Folge gelernt">
                <Icon name="flame" size={15} /> {days}
              </span>
            )}
            {shop && (
              <button
                onClick={() => setShopOpen(true)}
                disabled={live}
                className="h-9 w-9 rounded-full border border-[var(--line)] bg-white inline-flex items-center justify-center disabled:opacity-40"
                aria-label="Sumi-Shop"
                title={live ? 'Während der Stunde ist der Shop geschlossen' : 'Sumi-Shop'}
              >
                <Icon name="gift" size={17} />
              </button>
            )}
          </span>
        </div>
      </header>
      {decks && decks.length > 0 && (
        <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-3">
          <div className="relative">
            <select
              value={source}
              onChange={(e) => restart(e.target.value)}
              className="w-full h-12 pl-4 pr-10 appearance-none rounded-2xl border border-[var(--line)] bg-white text-[15px] text-[var(--ink)] font-medium cursor-pointer hover:border-[var(--ink)] transition-colors"
              aria-label="Was möchtest du lernen?"
            >
              <option value={TODAY}>
                Heute{todayLeft ? ` · noch ${todayLeft} ${todayLeft === 1 ? 'Karte' : 'Karten'}` : ' · alles wiederholt'}
              </option>
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <svg className="absolute right-4 top-1/2 -translate-y-1/2" style={{ pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
      )}
      {shopOpen && shop && !live && <ShopPanel shop={shop} have={sums(time.total, shop)} onShop={setShop} onClose={() => setShopOpen(false)} />}

      {!decks && !error && <Loading full label="Dein Feed wird geladen …" />}
      {error && <p className="p-6 text-center text-[var(--muted)]">{error}</p>}
      {decks && !decks.length && (
        <div className="p-10 text-center text-[var(--muted)]">
          <p className="text-lg" style={{ fontFamily: 'var(--f-head)' }}>Noch nichts da.</p>
          <p className="text-sm mt-1">Nach der nächsten Stunde erscheint hier dein Lernpfad.</p>
        </div>
      )}
      {entries && (
        <Feed
          key={`${source}:${run}`}
          entries0={entries}
          cards={cards}
          rate={rate}
          today={source === TODAY}
          nextDue={nextDue(cards, now)}
          now={now}
          doneKeys={doneKeys}
          onRestart={() => restart(TODAY)}
          onMore={() => restart(TODAY, true)}
          hasNew={items.some((i) => !cards[i.key])}
        />
      )}
    </div>
  );
}

function nextDue(cards: Record<string, CardState>, now: number) {
  const ds = Object.values(cards).map((c) => c.due).filter((d) => d >= dayEnd(now));
  return ds.length ? Math.min(...ds) : null;
}

function Feed({
  entries0,
  cards,
  rate,
  today,
  nextDue,
  now,
  doneKeys,
  onRestart,
  onMore,
  hasNew,
}: {
  doneKeys: Set<string>;
  entries0: Entry[];
  cards: Record<string, CardState>;
  rate: (key: string, g: Grade) => void;
  today: boolean;
  nextDue: number | null;
  now: number;
  onRestart: () => void;
  onMore: () => void;
  hasNew: boolean;
}) {
  const [list, setList] = useState(entries0);
  const [cur, setCur] = useState(0);
  const [reached, setReached] = useState(0);
  const [rated, setRated] = useState<Record<string, Grade | 'seen'>>({});
  const [requeued, setRequeued] = useState<Record<string, true>>({});
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const ratable = (e: Entry) => e.item.type !== 'note' && !!e.key;

  // Karte nach hinten stellen, aber nie vor das, was schon zu sehen ist
  const later = useCallback((e: Entry, from: number, upTo: number) => {
    setList((l) => {
      const at = Math.min(l.length, Math.max(upTo + 2, from + LATER));
      return [...l.slice(0, at), { ...e, uid: uid() }, ...l.slice(at)];
    });
  }, []);

  // Welche Karte ist gerade im Bild? Beim Weiterscrollen bleibt nur die bewertete Karte weg
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
          const i = Number((e.target as HTMLElement).dataset.i);
          if (!Number.isNaN(i)) setCur(i);
        }),
      { root: el, threshold: 0.6 },
    );
    Array.from(el.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  });

  useEffect(() => {
    const prev = last.current;
    last.current = cur;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- die nächste Karte erscheint erst jetzt
    setReached((r) => Math.max(r, cur));
    if (cur <= prev) return;
    // übersprungen: ein paar Karten später noch einmal
    for (let j = prev; j < cur; j++) {
      const e = list[j];
      if (e && ratable(e) && !rated[e.uid] && !requeued[e.uid]) {
        setRequeued((q) => ({ ...q, [e.uid]: true }));
        later(e, j, Math.max(reached, cur));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur]);

  const next = (i: number) => {
    const el = root.current?.children[i + 1] as HTMLElement | undefined;
    setReached((r) => Math.max(r, i + 1));
    requestAnimationFrame(() => (root.current?.children[i + 1] as HTMLElement | undefined ?? el)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const onRate = (i: number, e: Entry, g: Grade) => {
    if (!e.key) return;
    rate(e.key, g);
    setRated((r) => ({ ...r, [e.uid]: g }));
    if (g === 1) later(e, i, reached);
    if (g >= 3) reactLogo('yes');
    setTimeout(() => next(i), 650);
  };

  const shown = list.slice(0, reached + 2); // die nächste Karte liegt schon darunter, damit man hinscrollen kann
  const atEnd = reached >= list.length - 1;
  const left = list.slice(cur).filter((e) => ratable(e) && !rated[e.uid]).length;

  // Fortschritt nur bei einem Themengebiet: erledigte Karten von allen Karten des Decks (wächst nicht beim Scrollen)
  const deckKeys = useMemo(() => [...new Set(entries0.filter(ratable).map((e) => e.key as string))], [entries0]);
  const deckDone = deckKeys.filter((k) => doneKeys.has(k)).length;

  return (
    <>
      {!today && deckKeys.length > 0 && (
        <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-3">
          <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1.5">
            <span>Fortschritt</span>
            <span>{deckDone} / {deckKeys.length} Karten</span>
          </div>
          <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
            <div className="h-full bg-[var(--ink)] transition-all duration-300" style={{ width: `${(deckDone / deckKeys.length) * 100}%` }} />
          </div>
        </div>
      )}
      <div ref={root} className="flex-1 min-h-0 overflow-y-auto snap-y snap-mandatory ls-scroll" style={{ WebkitOverflowScrolling: 'touch' }}>
        {shown.map((e, i) => (
          <section key={e.uid} data-i={i} className="snap-start snap-always h-full flex flex-col items-center justify-center px-4 py-5">
            <FeedCard entry={e} state={e.key ? cards[e.key] : undefined} done={rated[e.uid]} again={!!requeued[e.uid]} onRate={(g) => onRate(i, e, g)} onSeen={() => { setRated((r) => ({ ...r, [e.uid]: 'seen' })); next(i); }} />
            {i === reached && !atEnd && <div className="mt-3 text-xs text-[var(--muted)] animate-pulse">weiterscrollen für die nächste Karte ↓</div>}
          </section>
        ))}
        {atEnd && (
          <section data-i={list.length} className="snap-start snap-always h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
            <Mascot size={84} expression="celebrate" />
            <h2 className="text-3xl" style={{ fontFamily: 'var(--f-head)' }}>{list.length ? 'Geschafft' : today ? 'Heute ist alles wiederholt' : 'Leeres Deck'}</h2>
            <p className="text-[var(--muted)] max-w-sm text-sm">
              {left > 0
                ? `Noch ${left} ${left === 1 ? 'Karte' : 'Karten'} ohne Bewertung – scroll nach oben oder bewerte sie, dann kommen sie zum richtigen Zeitpunkt wieder.`
                : nextDue
                  ? `Die nächste Karte ist in ${fmtInterval(nextDue - now)} fällig. Genau dann, wenn du sie fast vergessen hättest.`
                  : 'Die Karten kommen genau dann wieder, wenn du sie fast vergessen hättest.'}
            </p>
            <div className="flex gap-2 mt-1">
              {today && hasNew && (
                <button onClick={onMore} className="okto-dark px-5 py-2.5 rounded-xl font-medium">Weiter mit neuen Karten</button>
              )}
              {!today && (
                <button onClick={onRestart} className="okto-dark px-5 py-2.5 rounded-xl font-medium">Zu „Heute“</button>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

const GRADE_UI: Record<Grade, { label: string; cls: string }> = {
  1: { label: 'Nochmal', cls: 'border-[#e3b8b0] text-[#9c3b2e] bg-white' },
  2: { label: 'Schwer', cls: 'border-[var(--line)] bg-white' },
  3: { label: 'Gut', cls: 'okto-dark border-transparent' },
  4: { label: 'Leicht', cls: 'border-[#b9d7c2] text-[#2f6e45] bg-white' },
};

function GradeButtons({ state, only, onRate }: { state?: CardState; only?: Grade[]; onRate: (g: Grade) => void }) {
  const [t] = useState(() => Date.now());
  const pv = useMemo(() => previews(state, t), [state, t]);
  const gs = only ?? ([1, 2, 3, 4] as Grade[]);
  return (
    <div className={`grid gap-2 mt-5 ${gs.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
      {gs.map((g) => (
        <button key={g} onClick={() => onRate(g)} className={`py-2.5 rounded-xl border text-sm font-medium leading-tight ${GRADE_UI[g].cls}`}>
          {GRADE_UI[g].label}
          <span className="block text-[11px] font-normal opacity-70">{g === 1 ? 'gleich' : `in ${pv[g]}`}</span>
        </button>
      ))}
    </div>
  );
}

function FeedCard({ entry, state, done, again, onRate, onSeen }: { entry: Entry; state?: CardState; done?: Grade | 'seen'; again: boolean; onRate: (g: Grade) => void; onSeen: () => void }) {
  const it = entry.item;
  const [flip, setFlip] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const opts = useMemo(() => (it.type === 'mc' ? order(it.options.length, `${entry.uid}:${state?.reps ?? 0}`) : []), [it, entry.uid, state?.reps]);
  const kicker = [entry.weak ? 'Aus der Stunde' : !state && it.type !== 'note' ? 'Neu' : null, again ? 'Nochmal' : null].filter(Boolean).join(' · ');
  const doneNote = done && done !== 'seen' && (
    <p className="mt-5 text-sm text-[var(--muted)]">
      {done === 1 ? 'Kommt gleich noch einmal.' : `${GRADE_UI[done].label} – kommt ${state ? `in ${fmtInterval(Math.max(0, state.due - (state.last_review ?? state.due)))}` : 'später'} wieder.`}
    </p>
  );

  return (
    <div className="ls-pop w-full max-w-2xl max-h-full overflow-y-auto bg-white border border-[var(--line)] rounded-2xl p-6 sm:p-8">
      {kicker && <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-3">{kicker}</div>}
      {it.type === 'note' && (
        <>
          {it.kicker && <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-3">{it.kicker}</div>}
          <h2 className="text-3xl mb-4" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.title} /></h2>
          <p className="text-[17px] leading-relaxed text-[#34363a]"><Rich text={it.body} /></p>
          {!done && <button onClick={onSeen} className="mt-5 okto-dark px-4 py-2 rounded-lg text-sm font-medium">Verstanden</button>}
        </>
      )}
      {it.type === 'card' && (
        <>
          <h2 className="text-2xl mb-5" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.front} /></h2>
          {flip ? (
            <>
              <p className="text-[17px] leading-relaxed border-l-2 border-[var(--steel)] pl-4"><Rich text={it.back} /></p>
              {done ? doneNote : (
                <>
                  <MascotSay expression="think" size={52} className="mt-5">Und, wusstest du es? Sei ehrlich, dann kommt die Karte genau zum richtigen Zeitpunkt wieder.</MascotSay>
                  <GradeButtons state={state} onRate={onRate} />
                </>
              )}
            </>
          ) : (
            <>
              <MascotSay expression="curious" size={52}>Erst im Kopf beantworten, dann umdrehen.</MascotSay>
              <button onClick={() => setFlip(true)} className="mt-4 w-full okto-dark py-3 rounded-xl font-medium">Antwort zeigen</button>
            </>
          )}
        </>
      )}
      {it.type === 'mc' && (
        <>
          <h2 className="text-2xl mb-5" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.q} /></h2>
          <div className="space-y-2.5">
            {opts.map((k) => {
              const answered = chosen !== null;
              const right = answered && k === it.answer;
              const wrong = answered && chosen === k && k !== it.answer;
              return (
                <button
                  key={k}
                  disabled={answered}
                  onClick={() => {
                    setChosen(k);
                    reactLogo(k === it.answer ? 'yes' : 'no');
                    if (k !== it.answer) onRate(1); // falsch = Nochmal, kommt gleich wieder
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${right ? 'border-[#3f8a5a] bg-[#e8f5ea]' : wrong ? 'border-[#b5483a] bg-[#fbeae7]' : 'border-[var(--line)] hover:border-[var(--ink)] bg-white'}`}
                >
                  <Rich text={it.options[k]} />
                </button>
              );
            })}
          </div>
          {chosen !== null && (
            <MascotSay expression={chosen === it.answer ? 'joy' : 'unsure'} size={58} className="mt-5">
              {chosen === it.answer ? 'Genau richtig! Wie leicht war das?' : <>Nicht ganz. Richtig ist <b><Rich text={it.options[it.answer]} /></b>. Die Frage kommt gleich noch einmal.</>}
              {it.explain && <> <Rich text={it.explain} /></>}
            </MascotSay>
          )}
          {chosen === it.answer && !done && <GradeButtons state={state} only={[2, 3, 4]} onRate={onRate} />}
          {chosen === it.answer && doneNote}
        </>
      )}
    </div>
  );
}

/* Antwortreihenfolge bei MC jedes Mal anders, aber stabil während der Karte */
function order(n: number, seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Sumi-Shop (Beta): Sums gibt es für Lernzeit im Feed und vom Lehrer */
type Tab = 'kisten' | Slot | 'meins';
const TABS: [Tab, string][] = [['kisten', 'Kisten'], ['kopf', 'Kopf'], ['hals', 'Hals'], ['extra', 'Daneben'], ['meins', 'Mein Schrank']];
const RAR_ORDER = { g: 0, s: 1, e: 2, l: 3 } as const;

function ShopPanel({ shop, have, onShop, onClose }: { shop: Shop; have: number; onShop: (s: Shop) => void; onClose: () => void }) {
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState<Tab>('kisten');
  const [opening, setOpening] = useState<{ box: Box; won: string; phase: number } | null>(null);
  const post = async (body: object) => {
    const r = await fetch('/api/learnsome/shop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.shop) throw new Error(j.error ?? 'Hat nicht geklappt');
    return j as { shop: Shop; won?: string };
  };
  const act = async (action: 'buy' | 'equip', item: string) => {
    setBusy(item);
    setMsg('');
    try {
      const j = await post({ action, item });
      onShop(j.shop);
      if (action === 'buy') mascot('celebrate');
    } catch (e) {
      setMsg(e instanceof TypeError ? 'Keine Verbindung' : (e as Error).message);
    } finally {
      setBusy('');
    }
  };
  const openBox = async (box: Box) => {
    setBusy(box.id);
    setMsg('');
    try {
      const j = await post({ action: 'box', box: box.id });
      // erst die Kiste zeigen, dann den neuen Look: so verrät Sumi oben links nichts vorher
      setOpening({ box, won: j.won ?? '', phase: 0 });
      const steps = [700, 1000, 350];
      let t = 0;
      steps.forEach((d, i) => {
        t += d;
        setTimeout(() => setOpening((o) => (o ? { ...o, phase: i + 1 } : o)), t);
      });
      setTimeout(() => {
        onShop(j.shop);
        mascot('celebrate');
      }, t);
    } catch (e) {
      setMsg(e instanceof TypeError ? 'Keine Verbindung' : (e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const list = ITEMS.filter((it) => (tab === 'meins' ? shop.owned.includes(it.id) : it.slot === tab && (!it.lehrer || shop.owned.includes(it.id)))).sort(
    (x, y) => RAR_ORDER[x.rarity] - RAR_ORDER[y.rarity] || x.name.localeCompare(y.name, 'de'),
  );
  const left = ITEMS.filter((i) => !i.lehrer && !shop.owned.includes(i.id)).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div className="ls-pop w-full max-w-2xl max-h-[88dvh] overflow-y-auto bg-white rounded-2xl border border-[var(--line)] p-5 sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-4 mb-4">
          <SumiDeko size={64} equipped={shop.equipped} expression="joy" />
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-widest text-[var(--steel)]">Sumi-Shop · Beta</div>
            <h2 className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>Sumis Schrank</h2>
            <p className="text-sm text-[var(--muted)]">Für jede Minute Lernen im Feed gibt es einen Sum, ob richtig oder falsch ist egal. Extra-Sums gibt es für Stunden und Tests.</p>
          </div>
          <button onClick={onClose} className="text-2xl leading-none text-[var(--muted)] hover:text-[var(--ink)]" aria-label="Schließen">×</button>
        </div>
        <div className="mb-3 text-sm font-medium flex items-center gap-2">
          Dein Konto: <SumCoin size={22} /> <span className="text-[#9a6f10] text-base">{have} Sums</span>
          <span className="ml-auto text-xs text-[var(--muted)] font-normal">{shop.owned.length} von {ITEMS.length} Sachen</span>
        </div>
        <div className="flex gap-1.5 mb-4 overflow-x-auto -mx-1 px-1">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`shrink-0 px-3 py-1.5 rounded-full text-sm border ${tab === id ? 'okto-dark border-transparent' : 'bg-white border-[var(--line)] text-[var(--muted)]'}`}>
              {label}
            </button>
          ))}
        </div>
        {msg && <p className="mb-3 text-sm text-[#9c3b2e]">{msg}</p>}
        {tab === 'kisten' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BOXES.map((box) => {
              const can = have >= box.price && left > 0;
              return (
                <div key={box.id} className="rounded-xl border border-[var(--line)] p-4 flex flex-col items-center text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/learnsum/shop/${box.id}-1.webp`} alt="" width={128} height={128} className="-my-2" />
                  <div className="font-medium">{box.name}</div>
                  <div className="text-xs text-[var(--muted)] mb-1">{box.note}</div>
                  <div className="flex gap-1.5 flex-wrap justify-center mb-3">
                    {(Object.entries(box.odds) as [keyof typeof RARITY, number][]).map(([r, n]) => (
                      <span key={r} className="text-[11px] px-1.5 py-0.5 rounded-full border" style={{ color: RARITY[r].color, borderColor: RARITY[r].color }}>
                        {RARITY[r].name} {n} %
                      </span>
                    ))}
                  </div>
                  <button
                    disabled={!!busy || !can}
                    onClick={() => openBox(box)}
                    className={`mt-auto w-full py-2 rounded-lg text-sm font-medium ${can ? 'okto-dark' : 'bg-[#f3f2ee] text-[var(--muted)]'}`}
                  >
                    {busy === box.id ? '…' : left ? `Öffnen · ${box.price} Sums` : 'Du hast schon alles'}
                  </button>
                </div>
              );
            })}
            <p className="sm:col-span-2 text-xs text-[var(--muted)]">In Kisten ist immer etwas, das du noch nicht hast.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {list.length === 0 && <p className="col-span-full text-sm text-[var(--muted)]">Noch leer. Schau bei den Kisten vorbei!</p>}
            {list.map((it) => {
              const owned = shop.owned.includes(it.id);
              const worn = shop.equipped[it.slot] === it.id;
              const can = owned || have >= it.price;
              const rar = RARITY[it.rarity];
              return (
                <div key={it.id} className={`rounded-xl border p-3 flex flex-col items-center text-center ${worn ? 'border-[var(--ink)]' : 'border-[var(--line)]'}`}>
                  <RarityFrame rarity={it.rarity} size={104}>
                    <ItemBild id={it.id} size={52} />
                  </RarityFrame>
                  <div className="mt-1 font-medium text-sm">{it.name}</div>
                  <div className="text-[11px] font-medium mb-2" style={{ color: rar.color }}>
                    {rar.name}
                    {it.lehrer ? ' · vom Lehrer' : ''}
                  </div>
                  <button
                    disabled={!!busy || !can}
                    onClick={() => act(owned ? 'equip' : 'buy', it.id)}
                    className={`mt-auto w-full py-2 rounded-lg text-sm font-medium border ${owned ? (worn ? 'bg-white border-[var(--line)]' : 'okto-dark border-transparent') : can ? 'okto-dark border-transparent' : 'bg-[#f3f2ee] text-[var(--muted)] border-transparent'}`}
                  >
                    {busy === it.id ? '…' : owned ? (worn ? 'Ausziehen' : 'Anziehen') : `${it.price} Sums`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {opening && <BoxOpening {...opening} onDone={() => setOpening(null)} />}
    </div>
  );
}

/* Seltenheits-Rahmen (Kreis) hinter dem Item */
function RarityFrame({ rarity, size, children }: { rarity: keyof typeof RARITY; size: number; children: React.ReactNode }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/learnsum/shop/rahmen-${RARITY[rarity].frame}.webp`} alt="" className="absolute inset-0 w-full h-full" />
      <div className="relative pt-[18%]">{children}</div>
    </div>
  );
}

/* Kiste öffnen: zu, wackeln, aufspringen, offen; dann das neue Item */
function BoxOpening({ box, won, phase, onDone }: { box: Box; won: string; phase: number; onDone: () => void }) {
  const it = itemById(won);
  const done = phase >= 3;
  return (
    <div className="fixed inset-0 z-[60] bg-[#0b2231]/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={(e) => { e.stopPropagation(); if (done) onDone(); }}>
      <div className="flex flex-col items-center text-center text-white">
        {/* Bilder vorladen, damit nichts flackert */}
        <div className="hidden">
          {[1, 2, 3, 4].map((n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={n} src={`/learnsum/shop/${box.id}-${n}.webp`} alt="" />
          ))}
        </div>
        {done && it ? (
          <>
            <div className="ls-anim" style={{ animation: 'ls-win .5s ease-out both' }}>
              <RarityFrame rarity={it.rarity} size={200}>
                <ItemBild id={it.id} size={96} />
              </RarityFrame>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/learnsum/shop/${box.id}-4.webp`} alt="" width={140} height={140} className="-mt-8" />
            <div className="text-sm font-medium mt-1" style={{ color: RARITY[it.rarity].color === '#8f98a4' ? '#d5dae0' : RARITY[it.rarity].color }}>{RARITY[it.rarity].name}</div>
            <div className="text-2xl" style={{ fontFamily: 'var(--f-head)', color: '#fff' }}>{it.name}</div>
            <p className="text-sm text-white/75 mt-1">Sumi hat es gleich angezogen.</p>
            <button onClick={onDone} className="mt-4 bg-white text-[var(--ink)] px-5 py-2 rounded-lg text-sm font-medium">Cool!</button>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/learnsum/shop/${box.id}-${phase + 1}.webp`}
            alt={box.name}
            width={260}
            height={260}
            className="ls-anim"
            style={phase === 1 ? { animation: 'ls-wobble .25s ease-in-out infinite' } : undefined}
          />
        )}
      </div>
    </div>
  );
}

/* Sum-Münze */
function SumCoin({ size = 18 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/learnsum/shop/muenze.webp" alt="" width={size} height={size} className="inline-block shrink-0" />;
}
