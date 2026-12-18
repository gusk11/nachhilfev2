'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { LogoMark, Loading, reactLogo } from '@/app/components/Logo';

type Item =
  | { type: 'note'; kicker?: string; title: string; body: string }
  | { type: 'mc'; q: string; options: string[]; answer: number; explain?: string }
  | { type: 'card'; front: string; back: string };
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

export default function LearnSomePage() {
  const { id } = useParams<{ id: string }>();
  const [decks, setDecks] = useState<Deck[] | null>(null);
  const [progress, setProgress] = useState<Record<string, State>>({});
  const [deckId, setDeckId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/learnsome')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: { decks: Deck[]; progress: Record<string, State> }) => {
        setDecks(j.decks);
        setProgress(j.progress);
        setDeckId(j.decks[0]?.id ?? '');
      })
      .catch(() => setError('Konnte nicht geladen werden. Bitte neu anmelden.'));
  }, []);

  const deck = decks?.find((d) => d.id === deckId);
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
            <LogoMark size={26} />
            <span style={{ fontFamily: 'var(--f-head)', fontSize: 20 }}>Learn Some</span>
          </Link>
          {deck && <ModeToggle mode={progress[deck.id]?.mode ?? 'feed'} onChange={(m) => save(deck.id, { ...progress[deck.id], mode: m })} />}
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
      {decks && decks.length > 1 && (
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
      {deck && <DeckView key={deck.id} deck={deck} state={progress[deck.id] ?? {}} save={(st) => save(deck.id, st)} />}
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

function DeckView({ deck, state, save }: { deck: Deck; state: State; save: (s: State) => void }) {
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
        <Feed deck={deck} answers={answers} onAnswer={(i, c) => save({ ...stateRef.current, answers: { ...answers, [i]: c } })} onPos={setPos} start={idx} />
      ) : (
        <Cards deck={deck} idx={idx} known={known} setIdx={setPos} onKnown={(i, v) => save({ ...stateRef.current, known: { ...known, [i]: v } })} />
      )}
      <div className="shrink-0 text-center text-xs text-[var(--muted)] pb-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>{done} von {n} bearbeitet</div>
    </>
  );
}

function Feed({ deck, answers, onAnswer, onPos, start }: { deck: Deck; answers: Record<number, number>; onAnswer: (i: number, c: number) => void; onPos: (i: number) => void; start: number }) {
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
    <div ref={root} className="flex-1 min-h-0 overflow-y-auto snap-y snap-proximity overscroll-contain ls-scroll" style={{ WebkitOverflowScrolling: 'touch' }}>
      {deck.items.map((it, i) => (
        <section key={i} data-i={i} className="snap-start min-h-full flex items-center justify-center px-4 py-6">
          <div className="ls-card ls-seen w-full max-w-2xl bg-white border border-[var(--line)] rounded-2xl p-6 sm:p-8">
            <FeedItem it={it} chosen={answers[i]} onChoose={(c) => {
              const it2 = it as { answer?: number };
              reactLogo(c === it2.answer ? 'yes' : 'no');
              onAnswer(i, c);
            }} />
          </div>
        </section>
      ))}
      <section className="snap-start min-h-[40%] flex items-center justify-center text-[var(--muted)] text-sm px-4">Geschafft – das war das ganze Deck.</section>
    </div>
  );
}

function FeedItem({ it, chosen, onChoose }: { it: Item; chosen?: number; onChoose: (c: number) => void }) {
  const [flip, setFlip] = useState(false);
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
          <p className="text-[17px] leading-relaxed border-l-2 border-[var(--steel)] pl-4"><Rich text={it.back} /></p>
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
      {answered && it.explain && <p className="mt-4 text-sm text-[var(--muted)] border-l-2 border-[var(--steel)] pl-3"><Rich text={it.explain} /></p>}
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
        <button onClick={() => { onKnown(idx, false); go(idx + 1); }} className="flex-1 py-3 rounded-xl border border-[var(--line)] bg-white">Nochmal</button>
        <button onClick={() => { onKnown(idx, true); go(idx + 1); }} className="flex-1 py-3 rounded-xl okto-dark font-medium">Gewusst</button>
        <button onClick={() => go(idx + 1)} disabled={idx === deck.items.length - 1} className="px-4 py-3 rounded-xl border border-[var(--line)] bg-white disabled:opacity-40">→</button>
      </div>
    </div>
  );
}
