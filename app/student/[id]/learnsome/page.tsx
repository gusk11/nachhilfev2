'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { Loading, reactLogo } from '@/app/components/Logo';
import { Mascot, MascotSay } from '@/app/components/Mascot';
import { dayEnd, fmtInterval, itemKey, previews, review, reviewItems, streak, todayPlan, type CardState, type Grade } from '@/lib/srs';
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

  useEffect(() => {
    fetch('/api/learnsome', { signal: AbortSignal.timeout(20000) })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(`${r.status} ${(await r.json().catch(() => ({}))).error ?? ''}`)))
      .then((j: { decks: Deck[]; cards?: Record<string, CardState>; reviews?: number[]; weak?: string[] }) => {
        setDecks(j.decks);
        setCards(j.cards ?? {});
        setReviews(j.reviews ?? []);
        setWeak(j.weak ?? []);
        setNow(Date.now());
      })
      .catch((e) => setError(`Konnte nicht geladen werden (${e instanceof Error ? e.name : String(e).slice(0, 160)}).`));
  }, []);

  const items = useMemo(() => (decks ? reviewItems(decks) : []), [decks]);
  const plan = useMemo(() => todayPlan(items, cards, now || 0, weak), [items, cards, now, weak]);

  // Die Reihenfolge wird beim Start festgelegt und ändert sich durch Bewertungen nicht mehr
  const [entries, setEntries] = useState<Entry[] | null>(null);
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

  // Bewertung: sofort lokal rechnen (flüssig), dann den Stand vom Server übernehmen
  const rate = useCallback((key: string, grade: Grade) => {
    const t = Date.now();
    setCards((c) => ({ ...c, [key]: review(c[key], grade, t) }));
    setReviews((r) => [...r, t]);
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
            <Mascot size={30} listen />
            <span className="hidden sm:inline" style={{ fontFamily: 'var(--f-head)', fontSize: 20 }}>LearnSum</span>
          </Link>
          {decks && decks.length > 0 && (
            <select
              value={source}
              onChange={(e) => restart(e.target.value)}
              className="min-w-0 flex-1 max-w-xs h-9 px-3 rounded-full border border-[var(--line)] bg-white text-sm text-[var(--ink)]"
              aria-label="Was möchtest du lernen?"
            >
              <option value={TODAY}>
                Heute{plan.queue.length ? ` · ${plan.queue.length} ${plan.queue.length === 1 ? 'Karte' : 'Karten'}` : ' · alles wiederholt'}
              </option>
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          )}
          {days > 0 && (
            <span className="text-sm text-[var(--muted)] whitespace-nowrap inline-flex items-center gap-1 shrink-0" title="Tage in Folge gelernt">
              <Icon name="flame" size={15} /> {days}
            </span>
          )}
        </div>
      </header>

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
  onRestart,
  onMore,
  hasNew,
}: {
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

  return (
    <>
      <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-3">
        <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1.5">
          <span className="truncate">{list[cur]?.deckTitle ?? ''}</span>
          <span>{list.length ? `${Math.min(cur + 1, list.length)} / ${list.length}` : ''}</span>
        </div>
        <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
          <div className="h-full bg-[var(--ink)] transition-all duration-300" style={{ width: `${list.length ? (Math.min(cur + 1, list.length) / list.length) * 100 : 100}%` }} />
        </div>
      </div>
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
