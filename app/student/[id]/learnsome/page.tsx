'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { Loading, reactLogo } from '@/app/components/Logo';
import { Bubble, Mascot, MascotSay } from '@/app/components/Mascot';
import { dayEnd, fmtInterval, itemKey, previews, review, reviewItems, streak, todayPlan, type CardState, type Grade, type ReviewItem } from '@/lib/srs';
import { Icon } from '@/app/components/Icons';

type Item =
  | { type: 'note'; kicker?: string; title: string; body: string }
  | { type: 'mc'; key?: string; q: string; options: string[]; answer: number; explain?: string }
  | { type: 'card'; key?: string; front: string; back: string };
type Deck = { id: string; title: string; subject?: string; date?: string; items: Item[] };
type State = { idx?: number; answers?: Record<number, number>; known?: Record<number, boolean>; mode?: 'feed' | 'cards' };

/* Text mit $LaTeX$ und Zeilenumbrüchen */
function Rich({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <span className={className} style={{ whiteSpace: 'pre-line' }}>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 2 ? (
          <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false }) }} />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}

const toCard = (it: Item): { front: string; back: string } =>
  it.type === 'card'
    ? { front: it.front, back: it.back }
    : it.type === 'note'
      ? { front: it.title, back: it.body }
      : { front: it.q, back: `${it.options[it.answer]}${it.explain ? '\n\n' + it.explain : ''}` };

export default function LearnSumPage() {
  const { id } = useParams<{ id: string }>();
  const [decks, setDecks] = useState<Deck[] | null>(null);
  const [progress, setProgress] = useState<Record<string, State>>({});
  const [deckId, setDeckId] = useState('');
  const [error, setError] = useState('');
  const [cards, setCards] = useState<Record<string, CardState>>({});
  const [reviews, setReviews] = useState<number[]>([]);
  const [weak, setWeak] = useState<string[]>([]);
  const [session, setSession] = useState<ReviewItem[] | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    fetch('/api/learnsome', { signal: AbortSignal.timeout(20000) })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(`${r.status} ${(await r.json().catch(() => ({}))).error ?? ''}`)))
      .then((j: { decks: Deck[]; progress: Record<string, State>; cards?: Record<string, CardState>; reviews?: number[]; weak?: string[] }) => {
        setDecks(j.decks);
        setProgress(j.progress);
        setCards(j.cards ?? {});
        setReviews(j.reviews ?? []);
        setWeak(j.weak ?? []);
        setDeckId(j.decks[0]?.id ?? '');
        setNow(Date.now());
        // ?heute=1 (Link von der Schülerseite) startet direkt die Wiederholung
        if (new URLSearchParams(window.location.search).get('heute')) {
          const plan = todayPlan(reviewItems(j.decks), j.cards ?? {}, Date.now(), j.weak);
          if (plan.queue.length) setSession(plan.queue);
        }
      })
      .catch((e) => setError(`Konnte nicht geladen werden (${e instanceof Error ? e.name : String(e).slice(0, 160)}).`));
  }, []);

  const deck = decks?.find((d) => d.id === deckId);
  const items = useMemo(() => (decks ? reviewItems(decks) : []), [decks]);
  const plan = useMemo(() => todayPlan(items, cards, now || 0, weak), [items, cards, now, weak]);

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
  // Feed und Karteikarten führen neue Karten nur ein; danach plant „Heute" die Wiederholung
  const intro = useCallback((key: string | null, grade: Grade) => key && !cards[key] && rate(key, grade), [cards, rate]);
  const save = useCallback((d: string, st: State) => {
    setProgress((p) => ({ ...p, [d]: st }));
    fetch('/api/learnsome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deck: d, state: st }),
    }).catch(() => {});
  }, []);

  return (
    <div className="okto-ls h-[100dvh] flex flex-col">
      <header className="shrink-0 bg-white/90 border-b border-[var(--line)]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link href={`/student/${id}`} className="flex items-center gap-2 text-[var(--ink)]">
            <Mascot size={30} listen />
            <span style={{ fontFamily: 'var(--f-head)', fontSize: 20 }}>LearnSum</span>
          </Link>
          {session ? (
            <button onClick={() => { setSession(null); setNow(Date.now()); }} className="text-sm px-3 py-1.5 rounded-full border border-[var(--line)] bg-white">Fertig</button>
          ) : deck && <ModeToggle mode={progress[deck.id]?.mode ?? 'feed'} onChange={(m) => save(deck.id, { ...progress[deck.id], mode: m })} />}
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
      {decks && !session && items.length > 0 && <TodayBar plan={plan} cards={cards} streak={streak(reviews, now || 0)} now={now} onStart={() => setSession(plan.queue)} />}
      {session && <ReviewSession key="session" queue0={session} weak={weak} cards={cards} rate={rate} streakDays={streak(reviews, now)} onClose={() => { setSession(null); setNow(Date.now()); }} />}
      {decks && !session && decks.length > 1 && (
        <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-2 flex gap-2 overflow-x-auto">
          {decks.map((d) => (
            <button
              key={d.id}
              onClick={() => setDeckId(d.id)}
              className={`text-sm px-3 py-1.5 rounded-full border whitespace-nowrap ${d.id === deckId ? 'okto-dark border-[var(--ink)]' : 'bg-white border-[var(--line)]'}`}
            >
              {d.title}
            </button>
          ))}
        </div>
      )}
      {deck && !session && <DeckView key={deck.id} deck={deck} state={progress[deck.id] ?? {}} save={(st) => save(deck.id, st)} intro={intro} />}
    </div>
  );
}

function ModeToggle({ mode, onChange }: { mode: 'feed' | 'cards'; onChange: (m: 'feed' | 'cards') => void }) {
  const b = (m: 'feed' | 'cards', t: string) => (
    <button
      onClick={() => onChange(m)}
      className={`px-3 py-1.5 text-sm rounded-full ${mode === m ? 'okto-dark' : 'text-[var(--muted)]'}`}
    >
      {t}
    </button>
  );
  return <div className="flex border border-[var(--line)] rounded-full p-0.5 bg-white">{b('feed', 'Feed')}{b('cards', 'Karteikarten')}</div>;
}

type Intro = (key: string | null, grade: Grade) => void;

function DeckView({ deck, state, save, intro }: { deck: Deck; state: State; save: (s: State) => void; intro: Intro }) {
  const mode = state.mode ?? 'feed';
  const n = deck.items.length;
  const [idx, setIdx] = useState(Math.min(state.idx ?? 0, n - 1));
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const update = useCallback(
    (patch: Partial<State>) => {
      stateRef.current = { ...stateRef.current, ...patch };
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => save(stateRef.current), 400);
    },
    [save],
  );
  const setPos = useCallback(
    (i: number) => {
      setIdx(i);
      update({ idx: i });
    },
    [update],
  );
  const answers = state.answers ?? {};
  const known = state.known ?? {};
  const done = useMemo(() => deck.items.filter((_, i) => answers[i] !== undefined || known[i]).length, [deck, answers, known]);

  return (
    <>
      <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-3 ls-enter">
        <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1.5">
          <span className="truncate">{deck.title}</span>
          <span>{idx + 1} / {n}</span>
        </div>
        <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
          <div className="h-full bg-[var(--ink)] transition-all duration-300" style={{ width: `${((idx + 1) / n) * 100}%` }} />
        </div>
      </div>
      {mode === 'feed' ? (
        <Feed deck={deck} answers={answers} intro={intro} onAnswer={(i, c) => save({ ...stateRef.current, answers: { ...answers, [i]: c } })} onPos={setPos} start={idx} />
      ) : (
        <Cards deck={deck} idx={idx} known={known} setIdx={setPos} onKnown={(i, v) => { intro(itemKey(deck.id, deck.items[i]), v ? 3 : 1); save({ ...stateRef.current, known: { ...known, [i]: v } }); }} />
      )}
      <div className="shrink-0 text-center text-xs text-[var(--muted)] pb-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>{done} von {n} bearbeitet</div>
    </>
  );
}

function Feed({ deck, answers, intro, onAnswer, onPos, start }: { deck: Deck; answers: Record<number, number>; intro: Intro; onAnswer: (i: number, c: number) => void; onPos: (i: number) => void; start: number }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.children[start]?.scrollIntoView({ block: 'start' });
    const seen = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.querySelector('.ls-seen')?.classList.add('in')),
      { root: el, threshold: 0.25 },
    );
    Array.from(el.children).forEach((c) => seen.observe(c));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.intersectionRatio > 0.6 && onPos(Number((e.target as HTMLElement).dataset.i))),
      { root: el, threshold: 0.6 },
    );
    Array.from(el.children).forEach((c) => io.observe(c));
    return () => {
      io.disconnect();
      seen.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.id]);
  return (
    <div ref={root} className="flex-1 min-h-0 overflow-y-auto snap-y snap-mandatory overscroll-contain ls-scroll" style={{ WebkitOverflowScrolling: 'touch' }}>
      {deck.items.map((it, i) => (
        <section key={i} data-i={i} className="snap-start snap-always h-full flex items-center justify-center px-4 py-6">
          {/* Jede Karte genau eine Bildschirmhöhe: ein Wisch = eine Karte. Lange Karten scrollen in sich. */}
          <div className="ls-card ls-seen w-full max-w-2xl max-h-full overflow-y-auto bg-white border border-[var(--line)] rounded-2xl p-6 sm:p-8">
            <FeedItem it={it} chosen={answers[i]} onRate={(g) => intro(itemKey(deck.id, it), g)} onChoose={(c) => {
              const it2 = it as { answer?: number };
              reactLogo(c === it2.answer ? 'yes' : 'no');
              intro(itemKey(deck.id, it), c === it2.answer ? 3 : 1);
              onAnswer(i, c);
            }} />
          </div>
        </section>
      ))}
      <section className="snap-start snap-always h-full flex flex-col items-center justify-center gap-3 text-[var(--muted)] text-sm px-4">
        <Mascot size={72} expression="proud" />
        Geschafft – das war das ganze Deck.
      </section>
    </div>
  );
}

function FeedItem({ it, chosen, onChoose, onRate }: { it: Item; chosen?: number; onChoose: (c: number) => void; onRate: (g: Grade) => void }) {
  const [flip, setFlip] = useState(false);
  const [rated, setRated] = useState(false);
  if (it.type === 'note')
    return (
      <>
        {it.kicker && <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-3">{it.kicker}</div>}
        <h2 className="text-3xl mb-4" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.title} /></h2>
        <p className="text-[17px] leading-relaxed text-[#34363a]"><Rich text={it.body} /></p>
      </>
    );
  if (it.type === 'card')
    return (
      <>
        <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-3">Karte</div>
        <h2 className="text-2xl mb-5" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.front} /></h2>
        {flip ? (
          <>
            <p className="text-[17px] leading-relaxed border-l-2 border-[var(--steel)] pl-4"><Rich text={it.back} /></p>
            {rated ? (
              <p className="mt-5 text-xs text-[var(--muted)]">Gemerkt – die Karte kommt in „Heute“ wieder.</p>
            ) : (
              <div className="mt-5 flex gap-2">
                <button onClick={() => { onRate(1); setRated(true); }} className="flex-1 py-2.5 rounded-xl border border-[var(--line)] bg-white text-sm">Wusste ich nicht</button>
                <button onClick={() => { onRate(3); setRated(true); reactLogo('yes'); }} className="flex-1 py-2.5 rounded-xl okto-dark text-sm font-medium">Wusste ich</button>
              </div>
            )}
          </>
        ) : (
          <button onClick={() => setFlip(true)} className="okto-dark px-4 py-2 rounded-lg text-sm font-medium">Antwort zeigen</button>
        )}
      </>
    );
  const answered = chosen !== undefined;
  return (
    <>
      <div className="text-xs uppercase tracking-widest text-[var(--steel)] mb-3">Frage</div>
      <h2 className="text-2xl mb-5" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.q} /></h2>
      <div className="space-y-2.5">
        {it.options.map((o, k) => {
          const right = answered && k === it.answer;
          const wrong = answered && chosen === k && k !== it.answer;
          return (
            <button
              key={k}
              disabled={answered}
              onClick={() => onChoose(k)}
              className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${right ? 'border-[#3f8a5a] bg-[#e8f5ea]' : wrong ? 'border-[#b5483a] bg-[#fbeae7]' : 'border-[var(--line)] hover:border-[var(--ink)] bg-white'}`}
            >
              <Rich text={o} />
            </button>
          );
        })}
      </div>
      {answered && (
        <MascotSay expression={chosen === it.answer ? 'joy' : 'unsure'} size={58} className="mt-5">
          {chosen === it.answer ? 'Genau richtig!' : <>Nicht ganz. Richtig ist <b><Rich text={it.options[it.answer]} /></b>.</>}
          {it.explain && <> <Rich text={it.explain} /></>}
        </MascotSay>
      )}
    </>
  );
}

function Cards({ deck, idx, known, setIdx, onKnown }: { deck: Deck; idx: number; known: Record<number, boolean>; setIdx: (i: number) => void; onKnown: (i: number, v: boolean) => void }) {
  const [flip, setFlip] = useState(false);
  const c = toCard(deck.items[idx]);
  const go = (i: number) => {
    setFlip(false);
    setIdx(Math.max(0, Math.min(deck.items.length - 1, i)));
  };
  const touch = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      key={idx}
      className="ls-pop flex-1 min-h-0 flex flex-col items-center justify-center px-4 py-4 gap-4"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const s = touch.current; touch.current = null;
        if (!s) return;
        const dx = e.changedTouches[0].clientX - s.x;
        const dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx < 0 ? 1 : -1));
      }}
    >
      <button
        onClick={() => setFlip((f) => !f)}
        className="w-full max-w-2xl flex-1 max-h-[62dvh] bg-white border border-[var(--line)] rounded-2xl p-6 sm:p-8 flex items-center justify-center text-center overflow-y-auto"
        style={{ touchAction: 'pan-y' }}
      >
        {flip ? <Rich text={c.back} className="text-[18px] leading-relaxed" /> : <Rich text={c.front} className="text-2xl" />}
      </button>
      <p className="text-xs text-[var(--muted)]">{flip ? 'Rückseite' : 'Tippen zum Umdrehen · wischen zum Blättern'}{known[idx] ? ' · gewusst ✓' : ''}</p>
      <div className="w-full max-w-2xl flex gap-2" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <button onClick={() => go(idx - 1)} disabled={idx === 0} className="px-4 py-3 rounded-xl border border-[var(--line)] bg-white disabled:opacity-40">←</button>
        <button onClick={() => { reactLogo('no'); onKnown(idx, false); go(idx + 1); }} className="flex-1 py-3 rounded-xl border border-[var(--line)] bg-white">Nochmal</button>
        <button onClick={() => { onKnown(idx, true); go(idx + 1); }} className="flex-1 py-3 rounded-xl okto-dark font-medium">Gewusst</button>
        <button onClick={() => go(idx + 1)} disabled={idx === deck.items.length - 1} className="px-4 py-3 rounded-xl border border-[var(--line)] bg-white disabled:opacity-40">→</button>
      </div>
    </div>
  );
}

/* ---------- Heute: Wiederholung nach FSRS ---------- */

function TodayBar({ plan, cards, streak, now, onStart }: { plan: ReturnType<typeof todayPlan>; cards: Record<string, CardState>; streak: number; now: number; onStart: () => void }) {
  const total = plan.queue.length;
  const next = useMemo(() => {
    const ds = Object.values(cards).map((c) => c.due).filter((d) => d >= dayEnd(now));
    return ds.length ? Math.min(...ds) : null;
  }, [cards, now]);
  return (
    <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-3">
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs uppercase tracking-widest text-[var(--steel)]">Heute</div>
          <div className="text-[15px] text-[var(--ink)] truncate">
            {total
              ? [plan.lesson.length && `${plan.lesson.length} aus der Stunde`, plan.due.length && `${plan.due.length} fällig`, plan.fresh.length && `${plan.fresh.length} neu`].filter(Boolean).join(' · ')
              : `Alles wiederholt ✓${next ? ` · nächste in ${fmtInterval(next - now)}` : ''}`}
          </div>
        </div>
        {streak > 0 && <span className="text-sm text-[var(--muted)] whitespace-nowrap" title="Tage in Folge gelernt"><span className="inline-flex items-center gap-1"><Icon name="flame" size={15} /> {streak}</span></span>}
        {total > 0 && <button onClick={onStart} className="okto-dark px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap">Wiederholen</button>}
      </div>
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

function ReviewSession({ queue0, weak, cards, rate, streakDays, onClose }: { queue0: ReviewItem[]; weak: string[]; cards: Record<string, CardState>; rate: (key: string, g: Grade) => void; streakDays: number; onClose: () => void }) {
  const [queue, setQueue] = useState(queue0);
  const [pos, setPos] = useState(0);
  const [flip, setFlip] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const cur = queue[pos];
  const state = cur ? cards[cur.key] : undefined;
  const pv = useMemo(() => (cur ? previews(state, startedAt) : null), [cur, state, startedAt]);
  const opts = useMemo(() => (cur?.item.type === 'mc' ? order(cur.item.options.length, `${cur.key}:${state?.reps ?? 0}:${pos}`) : []), [cur, state, pos]);

  const grade = (g: Grade) => {
    if (!cur) return;
    rate(cur.key, g);
    // „Nochmal": hinten wieder anstellen, bis sie sitzt
    if (g === 1) setQueue((q) => [...q, cur]);
    else setRight((r) => r + 1);
    setPos((p) => p + 1);
    setFlip(false);
    setChosen(null);
  };

  if (!cur)
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center ls-pop">
        <Mascot size={84} expression="celebrate" />
        <h2 className="text-3xl" style={{ fontFamily: 'var(--f-head)' }}>Für heute geschafft</h2>
        <p className="text-[var(--muted)]">
          {right} {right === 1 ? 'Karte' : 'Karten'} sitzen{streakDays > 0 && <> · <Icon name="flame" size={15} className="-mt-0.5" /> {streakDays} {streakDays === 1 ? 'Tag' : 'Tage'} in Folge</>}
        </p>
        <p className="text-sm text-[var(--muted)] max-w-sm">Die Karten kommen genau dann wieder, wenn du sie fast vergessen hättest. So bleibt es mit wenig Aufwand im Kopf.</p>
        <button onClick={onClose} className="mt-2 okto-dark px-5 py-2.5 rounded-xl font-medium">Zurück zum Feed</button>
      </div>
    );

  const it = cur.item;
  const answered = chosen !== null;
  return (
    <>
      <div className="shrink-0 max-w-2xl mx-auto w-full px-4 pt-3">
        <div>
        <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1.5">
          <span className="truncate">{!state && weak.includes(cur.key) ? 'Aus der Stunde: nochmal üben · ' : ''}{cur.deckTitle}{!state ? ' · neu' : ''}</span>
          <span>{Math.min(pos + 1, queue.length)} / {queue.length}</span>
        </div>
        <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
          <div className="h-full bg-[var(--ink)] transition-all duration-300" style={{ width: `${(pos / queue.length) * 100}%` }} />
        </div>
        </div>
      </div>
      <div key={pos} className="ls-pop flex-1 min-h-0 flex flex-col items-center justify-center px-4 pt-4 pb-1">
        <div className="w-full max-w-2xl flex-1 max-h-[54dvh] overflow-y-auto bg-white border border-[var(--line)] rounded-2xl p-6 sm:p-8 flex flex-col justify-center">
          {it.type === 'card' ? (
            <button onClick={() => setFlip(true)} className="text-center w-full">
              <Rich text={it.front} className="text-2xl" />
              {flip ? (
                <div className="mt-6 pt-5 border-t border-[var(--line)] text-[18px] leading-relaxed"><Rich text={it.back} /></div>
              ) : (
                <div className="mt-6 text-xs text-[var(--muted)]">Erst im Kopf beantworten, dann tippen</div>
              )}
            </button>
          ) : (
            <>
              <h2 className="text-2xl mb-5" style={{ fontFamily: 'var(--f-head)' }}><Rich text={it.q} /></h2>
              <div className="space-y-2.5">
                {opts.map((k) => {
                  const ok = answered && k === it.answer;
                  const bad = answered && chosen === k && k !== it.answer;
                  return (
                    <button
                      key={k}
                      disabled={answered}
                      onClick={() => { setChosen(k); reactLogo(k === it.answer ? 'yes' : 'no'); }}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${ok ? 'border-[#3f8a5a] bg-[#e8f5ea]' : bad ? 'border-[#b5483a] bg-[#fbeae7]' : 'border-[var(--line)] hover:border-[var(--ink)] bg-white'}`}
                    >
                      <Rich text={it.options[k]} />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
      {/* Sumi unter der Karte: reagiert auf Antworten und sagt Tipps und Lösungen */}
      <div className="shrink-0 w-full max-w-2xl mx-auto px-4 flex items-end gap-2.5 min-h-[76px]">
        <Mascot size={72} listen className="shrink-0" />
        <Bubble key={`${pos}-${flip}-${chosen}`} className="flex-1 mb-2 text-[15px] leading-snug max-h-[22dvh] overflow-y-auto">
          {it.type === 'mc' ? (
            !answered ? (
              'Welche Antwort passt? Lies jede einmal ganz durch.'
            ) : chosen === it.answer ? (
              <>Genau richtig!{it.explain && <> <Rich text={it.explain} /></>}</>
            ) : (
              <>Nicht ganz. Richtig ist <b><Rich text={it.options[it.answer]} /></b>.{it.explain && <> <Rich text={it.explain} /></>}</>
            )
          ) : !flip ? (
            'Erst im Kopf beantworten, dann umdrehen.'
          ) : (
            'Und, wusstest du es? Sei ehrlich, dann kommt die Karte genau zum richtigen Zeitpunkt wieder.'
          )}
        </Bubble>
      </div>
      <div key={`b${pos}`} className="shrink-0 w-full max-w-2xl mx-auto px-4 pt-2 flex gap-2" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          {it.type === 'card' && !flip && (
            <button onClick={() => setFlip(true)} className="flex-1 py-3 rounded-xl okto-dark font-medium">Antwort zeigen</button>
          )}
          {it.type === 'card' && flip && (
            <>
              <button onClick={() => { reactLogo('no'); grade(1); }} className="flex-1 py-2.5 rounded-xl border border-[var(--line)] bg-white leading-tight">
                Nochmal<span className="block text-[11px] text-[var(--muted)]">{pv?.[1]}</span>
              </button>
              <button onClick={() => { reactLogo('yes'); grade(3); }} className="flex-1 py-2.5 rounded-xl okto-dark font-medium leading-tight">
                Gewusst<span className="block text-[11px] opacity-70">in {pv?.[3]}</span>
              </button>
            </>
          )}
          {it.type === 'mc' && answered && (
            <button onClick={() => grade(chosen === it.answer ? 3 : 1)} className="flex-1 py-3 rounded-xl okto-dark font-medium leading-tight">
              Weiter<span className="block text-[11px] opacity-70">{chosen === it.answer ? `wieder in ${pv?.[3]}` : 'kommt gleich nochmal'}</span>
            </button>
          )}
      </div>
    </>
  );
}
