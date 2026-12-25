'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { accordionContentVariants, rotateArrowVariants } from '@/app/lib/motionVariants';
import { GlassIconButton, GlassIconHeaderButton } from '@/app/components/GlassEffect';
import { setDeko } from '@/lib/sumi-deko';
import { feedAusCache, feedMerken, feedVergessen } from '@/lib/ls-feed-cache';
import RichContent from '@/app/components/RichContent';
import { Mascot, MascotSay } from '@/app/components/Mascot';
import { SumiTour, type TourStep } from '@/app/components/SumiTour';
import { an, vorname } from '@/lib/vorname';
import { TourFeedDemo, type DemoCard } from '@/app/components/TourFeedDemo';
import { SumiDeko } from '@/app/components/SumiDeko';
import { LiveLessonLink } from '@/app/components/LiveLessonLink';
import { Loading } from '@/app/components/Logo';
import TafelArchiv from '@/app/components/TafelArchiv';
import { Icon } from '@/app/components/Icons';
import { dayKey, reviewItems, streak, todayPlan, type CardState } from '@/lib/srs';
import { goalProgress, type LsCfg, type Shop } from '@/lib/learnsome-shop';

interface Quiz {
  id: number;
  title: string;
  file_key: string;
  uploaded_at: string;
}

interface Result {
  id: number;
  title: string;
  score: number;
  completed_at: string;
}

interface NextLesson {
  id?: number;
  date: string;
  start_time: string;
  duration_minutes: number;
  standard_time: string;
  theme?: string | null;
  notes: string | null;
  is_changed: boolean;
  completed_tasks?: Record<string, boolean> | null;
}

interface StudentFile {
  id: number;
  filename: string;
  display_name: string | null;
  note: string | null;
  uploaded_by: 'teacher' | 'student';
  uploaded_at: string;
  seen: boolean;
  completed: boolean;
}

interface Todo {
  id: number;
  text: string;
  created_at: string;
}


interface UpcomingLesson {
  date: string;
  start_time: string;
  duration_minutes: number;
  theme: string | null;
  notes: string | null;
  is_changed: boolean;
  is_extra: boolean;
}

interface DetailQuestion {
  id: string;
  text: string;
  type: 'multiple' | 'true-false' | 'text';
  options?: string[];
  correctAnswer?: string | boolean;
}

interface DetailResult {
  id: number;
  score: number;
  completed_at: string;
  quiz_title: string;
  questions: DetailQuestion[] | null;
  answers: Record<string, unknown> | null;
}

function formatAnswer(answer: unknown, type: string): string {
  if (answer === undefined || answer === null) return 'Keine Antwort';
  if (type === 'true-false') {
    // Handle both boolean and string values
    const bool = answer === true || answer === 'true';
    return bool ? 'Wahr' : 'Falsch';
  }
  return String(answer);
}

export default function StudentDashboard() {
  const params = useParams();
  const studentId = params.id as string;
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [files, setFiles] = useState<StudentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailResult, setDetailResult] = useState<DetailResult | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [nextLesson, setNextLesson] = useState<NextLesson | null>(null);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadName, setUploadName] = useState('');
  const [uploadNote, setUploadNote] = useState('');
  const [uploading, setUploading] = useState(false);

  // Todos
  const [todos, setTodos] = useState<Todo[]>([]);

  const [upcomingLessons, setUpcomingLessons] = useState<UpcomingLesson[]>([]);


  const [studentClass, setStudentClass] = useState('');
  const [studentSubject, setStudentSubject] = useState('');
  const [savingInfo, setSavingInfo] = useState(false);

  // Accordion sections (Single-Expand)
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  useEffect(() => {
    fetchData();
  }, [studentId]);

  // LearnSum: was heute zu wiederholen ist (FSRS)
  const [today, setToday] = useState<{ total: number; due: number; fresh: number; lesson: number; streak: number; cards: number; goal: ReturnType<typeof goalProgress> } | null>(null);
  const [shop, setShop] = useState<Shop | null>(null); // Sumis Sachen (nur mit Shop-Beta)
  const [live, setLive] = useState(false);
  const [lpKonto, setLpKonto] = useState(false); // Konto in der eingebundenen Lernpfade-App hinterlegt?
  useEffect(() => {
    fetch('/api/lernpfade/konto?me=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setLpKonto(!!j?.konto))
      .catch(() => {});
  }, []);
  const [tour, setTour] = useState(false);
  // Was Sumi trägt, für alle anderen Sumis der App merken
  useEffect(() => {
    if (shop) setDeko(shop.equipped);
  }, [shop]);
  const [tourFertig, setTourFertig] = useState(true); // erst nach dem Lesen wissen wir es; bis dahin nicht rot blinken
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        setTourFertig(localStorage.getItem(`sumi-tour-fertig-${studentId}`) === '1');
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, [studentId]);
  const tourGeschafft = () => {
    setTourFertig(true);
    try {
      localStorage.setItem(`sumi-tour-fertig-${studentId}`, '1');
    } catch {}
  };
  const [demo, setDemo] = useState<DemoCard[]>([]); // eigene Karten für die Vorführung in der Tour
  const [vn, setVn] = useState(''); // Vorname: Sumi spricht den Schüler persönlich an
  // Sumis Sachen oben im Kopf: sofort der zuletzt bekannte Stand, dann schnell vom Server (ohne auf den Feed zu warten)
  useEffect(() => {
    // erst nach dem ersten Zeichnen lesen (localStorage gibt es auf dem Server nicht)
    const t = setTimeout(() => {
      try {
        const alt = JSON.parse(localStorage.getItem(`sumi-shop-${studentId}`) ?? 'null');
        if (alt?.shop) setShop((s) => s ?? alt.shop);
        if (alt?.name) setVn((v) => v || vorname(alt.name));
      } catch {}
    }, 0);
    fetch('/api/learnsome/shop', { signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { shop: Shop | null; name?: string; live?: boolean } | null) => {
        if (!j) return;
        setShop(j.shop);
        setLive(!!j.live);
        setVn(vorname(j.name));
        try {
          localStorage.setItem(`sumi-shop-${studentId}`, JSON.stringify({ shop: j.shop, name: j.name ?? '' }));
        } catch {}
      })
      .catch(() => {});
    return () => clearTimeout(t);
  }, [studentId]);
  useEffect(() => {
    type Feed = { decks: Parameters<typeof reviewItems>[0]; cards?: Record<string, CardState>; reviews?: number[]; weak?: string[]; cfg?: LsCfg; time?: { today: number }; shop?: Shop | null; live?: boolean; name?: string; ms?: Record<string, number> };
    const anwenden = (j: Feed | null) => {
        if (!j) return;
        setVn(vorname(j.name));
        setShop(j.shop ?? null);
        setLive(!!j.live);
        const items = reviewItems(j.decks);
        const now = Date.now();
        const plan = todayPlan(items, j.cards ?? {}, now, j.weak);
        setDemo(
          [...plan.queue, ...items].slice(0, 3).map((r) => (r.item.type === 'mc' ? { deck: r.deckTitle, q: r.item.q, options: r.item.options } : { deck: r.deckTitle, q: r.item.front })),
        );
        const day = dayKey(now);
        const goal = j.cfg ? goalProgress(j.cfg.goal, (j.reviews ?? []).filter((t) => dayKey(t) === day).length, j.time?.today ?? 0) : null;
        setToday({ total: plan.queue.length, due: plan.due.length, fresh: plan.fresh.length + plan.lesson.length, lesson: plan.lesson.length, streak: streak(j.reviews ?? [], now), cards: items.length, goal });
    };
    let frisch = false;
    const t = setTimeout(() => !frisch && anwenden(feedAusCache<Feed>(studentId)), 0);
    fetch(`/api/learnsome?day=${dayKey(Date.now())}`, { signal: AbortSignal.timeout(20000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: Feed | null) => {
        if (!j) return;
        frisch = true;
        feedMerken(studentId, { ...j, ms: undefined });
        anwenden(j);
      })
      .catch(() => {});
    return () => clearTimeout(t);
  }, [studentId]);

  const fetchData = async () => {
    try {
      const [quizzesRes, resultsRes, filesRes, nextLessonRes, todosRes, lessonsRes] = await Promise.all([
        fetch(`/api/quizzes/student/${studentId}`),
        fetch('/api/results'),
        fetch(`/api/students/${studentId}/files`),
        fetch(`/api/students/${studentId}/next-lesson`),
        fetch(`/api/students/${studentId}/todos`),
        fetch(`/api/students/${studentId}/lessons`),
      ]);

      if (!quizzesRes.ok || !resultsRes.ok) {
        router.push('/');
        return;
      }

      setQuizzes(await quizzesRes.json());
      const { results } = await resultsRes.json();
      setResults(results);
      if (filesRes.ok) setFiles(await filesRes.json());
      if (nextLessonRes.ok) {
        const nlData = await nextLessonRes.json();
        if (nlData.next_lesson) setNextLesson(nlData.next_lesson);
      }
      if (todosRes.ok) setTodos(await todosRes.json());
      if (lessonsRes.ok) setUpcomingLessons(await lessonsRes.json());
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTodoComplete = async (todoId: number) => {
    // Optimistic Update: sofort entfernen
    setTodos((prev) => prev.filter((t) => t.id !== todoId));
    try {
      await fetch(`/api/students/${studentId}/todos/${todoId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // Bei Fehler neu laden
      fetchData();
    }
  };

  const fetchResultDetail = async (resultId: number) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/results/${resultId}`);
      if (res.ok) setDetailResult(await res.json());
    } catch (err) {
      console.error('Detail fetch error:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const updateFileStatus = async (fileId: number, seen: boolean, completed: boolean) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, seen, completed } : f))
    );
    try {
      await fetch(`/api/files/${fileId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seen, completed }),
      });
    } catch {
      // revert on error
      fetchData();
    }
  };


  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadName.trim()) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('display_name', uploadName.trim());
      if (uploadNote.trim()) formData.append('note', uploadNote.trim());
      const res = await fetch(`/api/students/${studentId}/files`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        setUploadFile(null);
        setUploadName('');
        setUploadNote('');
        fetchData();
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || res.status));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    setDeko(null);
    feedVergessen(studentId);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  if (loading) {
    return <Loading full />;
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          'var(--okto-bg)',
      }}
    >
      {/* Dot-Pattern Overlay wie im Login */}
      <div
        aria-hidden
        className="fixed inset-0 opacity-20 pointer-events-none z-0"
        style={{
          backgroundImage:
            'none',
          backgroundSize: '22px 22px',
        }}
      />

      {tour && <SumiTour steps={tourSteps(vn, demo)} onClose={() => setTour(false)} onDone={tourGeschafft} />}
      <nav className="shadow-lg relative z-10" style={{ background: 'var(--okto-panel)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {shop ? <SumiDeko size={34} equipped={shop.equipped} listen follow /> : <Mascot size={34} listen follow />}
            <h1 className="text-lg sm:text-2xl font-bold text-white drop-shadow whitespace-nowrap truncate">Mein Dashboard</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span data-tour="beitreten" className="inline-flex empty:hidden"><LiveLessonLink /></span>
            {tourFertig && <GlassIconHeaderButton onClick={() => setTour(true)} label="Tutorial" title="Tutorial: Sumi zeigt dir die Seite" tone="gold" icon={<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8M12 17h.01" /></svg>} />}
            <GlassIconHeaderButton onClick={handleLogout} label="Abmelden" tone="gold" icon={<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>} />
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">

        {/* Nächste Stunde */}
        {nextLesson && (
          <div
            data-tour="naechste"
            className={`rounded-2xl shadow-2xl p-6 border-l-4 mb-6 ${nextLesson.is_changed ? 'border-red-400' : 'border-white/40'}`}
            style={{
              background: 'var(--okto-panel)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/80 mb-1 flex items-center gap-1.5"><Icon name="cal" size={14} /> Nächste Stunde</p>
                <p className={`text-2xl font-bold ${nextLesson.is_changed ? 'text-red-100' : 'text-white'}`}>
                  {new Date(nextLesson.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
                </p>
                <p className={`text-lg font-semibold mt-0.5 ${nextLesson.is_changed ? 'text-red-100' : 'text-white/95'}`}>
                  {nextLesson.start_time} Uhr &middot; {nextLesson.duration_minutes} Min.
                  {nextLesson.is_changed && (
                    <span className="ml-2 text-sm font-normal text-red-100">(geändert von {nextLesson.standard_time} Uhr)</span>
                  )}
                </p>
              </div>
              {nextLesson.is_changed && (
                <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full font-semibold self-start"><Icon name="alert" size={16} className="align-[-3px] mr-1" />Geänderter Termin</span>
              )}
            </div>
            {nextLesson.theme && (
              <div className="mt-3 pt-3 border-t border-white/30">
                <p className="text-sm font-semibold text-white/80 mb-1"><Icon name="cap" size={16} className="align-[-3px] mr-1" />Thema:</p>
                <p className="text-sm text-white">{nextLesson.theme}</p>
              </div>
            )}
            {nextLesson.notes && (
              <div className="mt-3 pt-3 border-t border-white/30">
                <p className="text-sm font-semibold text-white/80 mb-1 flex items-center gap-1.5"><Icon name="note" size={15} /> Bis dahin erledigen:</p>
                <p className="text-sm text-white whitespace-pre-wrap">{nextLesson.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* LearnSum: heute fällig */}
        {today && today.cards > 0 && today.goal && !today.goal.done && (
          <MascotSay expression="focus" className="mb-2">
            Hey{vn ? ` ${vn}` : ''}, erledige noch deine Karten für heute! {today.goal.unit === 'Karten' ? `Noch ${today.goal.need - today.goal.have} ${today.goal.need - today.goal.have === 1 ? 'Karte' : 'Karten'}` : `Noch ${today.goal.need - today.goal.have} Minuten`} bis zu deinem Tagesziel.
          </MascotSay>
        )}
        {today && today.cards > 0 && (
          <button
            data-tour="heute"
            onClick={() => router.push(`/student/${params.id}/learnsome${today.total ? '?heute=1' : ''}`)}
            className={`w-full text-left rounded-2xl shadow-2xl p-5 mb-8 flex items-center gap-4 border-l-4 ${today.goal && !today.goal.done ? 'border-red-400 ring-2 ring-red-400/70' : 'border-emerald-300'}`}
            style={{ background: 'var(--okto-panel)', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}
          >
            <span className="text-white/90"><Icon name="brain" size={32} stroke={1.6} /></span>
            <span className="flex-1 min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-wide text-white/80">LearnSum · Heute</span>
              <span className="block text-white text-lg leading-snug">
                {today.total ? `${today.total} ${today.total === 1 ? 'Karte' : 'Karten'}` : 'Alles wiederholt ✓'}
              </span>
              {today.fresh > 0 && <span className="block text-white/70 text-sm">davon {today.fresh} neu{today.lesson ? `, ${today.lesson} aus der letzten Stunde` : ''}</span>}
              {today.goal && (
                <span className={`inline-block mt-1.5 text-xs font-semibold px-2 py-0.5 rounded-full ${today.goal.done ? 'bg-emerald-300/25 text-emerald-100' : 'bg-red-400/30 text-red-100'}`}>
                  {today.goal.done ? 'Tagesziel geschafft ✓' : `Tagesziel: ${today.goal.have} / ${today.goal.need} ${today.goal.unit}`}
                </span>
              )}
            </span>
            {today.streak > 0 && <span className="text-white/90 text-sm whitespace-nowrap inline-flex items-center gap-1"><Icon name="flame" size={15} /> {today.streak}</span>}
            {today.total > 0 && <span className="okto-dark px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap">Los</span>}
          </button>
        )}

        {/* To-Do Liste */}
        {todos.length > 0 && (
          <div
            className="rounded-2xl shadow-2xl p-6 mb-8 border-l-4 border-red-400"
            style={{
              background: 'var(--okto-panel)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80 mb-3">
              <Icon name="clipboard" size={16} className="align-[-3px] mr-1" />Meine Aufgaben ({todos.length})
            </p>
            <div className="space-y-2">
              {todos.map((todo) => (
                <label
                  key={todo.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer transition group"
                >
                  <input
                    type="checkbox"
                    checked={false}
                    onChange={() => handleTodoComplete(todo.id)}
                    className="w-5 h-5 mt-0.5 rounded accent-white cursor-pointer"
                  />
                  <span className="text-sm text-white flex-1 break-words">{todo.text}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-white/70 mt-3">
              Hake eine Aufgabe ab — sie wird komplett entfernt.
            </p>
          </div>
        )}

        {/* Icon-Tab-Leiste */}
        <div className="mb-8 grid grid-cols-3 justify-items-center gap-x-3 gap-y-5 max-w-[300px] mx-auto sm:max-w-none sm:flex sm:flex-wrap sm:items-start sm:justify-center sm:gap-6">
            <span data-tour="stundenplan">
            <GlassIconButton
              icon={<Icon name="cal" size={30} stroke={1.6} />}
              label="Stundenplan"
              tone="petrol"
              delay={0}
              isActive={openSection === 'schedule'}
              onClick={() => toggleSection('schedule')}
            />
            </span>
            {/* Dokumente und Tafelbilder zusammen unter „Unterlagen“; „Dateien hochladen“ ist für Schüler ausgeblendet (Bereich bleibt im Code) */}
            <span data-tour="unterlagen">
            <GlassIconButton
              icon={<Icon name="books" size={30} stroke={1.6} />}
              label="Unterlagen"
              tone="hell"
              delay={70}
              isActive={openSection === 'unterlagen'}
              onClick={() => toggleSection('unterlagen')}
            />
            </span>
            <span data-tour="learnsum">
            <GlassIconButton
              icon={<Icon name="sparkle" size={30} stroke={1.6} />}
              label="LearnSum"
              tone="petrol"
              delay={140}
              onClick={() => router.push(`/student/${params.id}/learnsome`)}
            />
            </span>
            {shop && (
              <span data-tour="shop">
                <GlassIconButton
                  icon={<Icon name="gift" size={30} stroke={1.6} />}
                  label="Shop"
                  tone="hell"
                  delay={210}
                  disabled={live}
                  title={live ? 'Während der Stunde ist der Shop geschlossen' : 'Sumi-Shop'}
                  onClick={() => router.push(`/student/${params.id}/learnsome?shop=1`)}
                />
              </span>
            )}
            <span data-tour="fokus">
            <GlassIconButton
              icon={<Icon name="timer" size={30} stroke={1.6} />}
              label="Fokus"
              tone="petrol"
              delay={245}
              title="Fokus-Timer"
              onClick={() => router.push(`/student/${params.id}/fokus`)}
            />
            </span>
            <span data-tour="pfad">
            <GlassIconButton
              icon={<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8 17.2c4-1 1.5-5.7 5-7 1.6-.6 2.6-1.4 3.2-2.4" strokeDasharray="2 2.4" /></svg>}
              label="Pfad"
              tone="hell"
              delay={262}
              title="Lernpfad (Prototyp)"
              onClick={() => router.push(`/student/${params.id}/lernpfad`)}
            />
            </span>
            {/* Eingebundene Lernpfade-App: öffnet in neuem Tab, die Anmeldung dort läuft automatisch (nur mit hinterlegtem Konto) */}
            {lpKonto && (
              <GlassIconButton
                icon={<Icon name="cap" size={30} stroke={1.6} />}
                label="Lernpfade"
                tone="petrol"
                delay={270}
                title="Lernpfade: Mathe und Chemie Schritt für Schritt"
                onClick={() => window.open('/api/lernpfade/anmelden?weiter=/abi', '_blank', 'noopener')}
              />
            )}
            <GlassIconButton
              icon={<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3h6M10 3v6l-5 9q-1 3 2 3h10q3 0 2-3l-5-9V3M7.5 15h9" /></svg>}
              label="Labor"
              tone="hell"
              delay={275}
              title="Chemielabor: Versuche zum Ausprobieren"
              onClick={() => window.open('/api/lernpfade/anmelden?weiter=/labor', '_blank', 'noopener')}
            />
            {/* Tutorial steht rot in der Leiste, bis es einmal ganz durchgeklickt wurde; danach klein oben neben Abmelden */}
            {!tourFertig && (
              <GlassIconButton
                icon={<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8M12 17h.01" /></svg>}
                label="Tutorial"
                tone="rot"
                ruf
                delay={280}
                title="Tutorial: Sumi zeigt dir die Seite"
                onClick={() => setTour(true)}
              />
            )}
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          <AnimatePresence>
            {openSection === 'unterlagen' && (
              <motion.div
                key="tafelbilder"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white border border-[var(--line)]"
              >
                <h2 className="text-2xl px-4 pt-4" style={{ fontFamily: 'var(--f-head)' }}>Meine Tafelbilder</h2>
                <MascotSay expression="proud" className="px-4 pt-3">Hier ist alles, was wir in den Stunden an die Tafel gebracht haben. Tipp ein Bild an, dann wird es groß.</MascotSay>
                <TafelArchiv />
              </motion.div>
            )}
            {openSection === 'schedule' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: 'hidden', background: 'var(--okto-panel)' }}
                className="rounded-2xl shadow-2xl p-6"
              >
                <h2 className="text-2xl font-bold mb-6 text-white"><span className="inline-flex items-center gap-2.5"><Icon name="cal" size={24} />Mein Stundenplan</span></h2>
                <MascotSay expression={upcomingLessons.length ? 'wink' : 'think'} className="-mt-3 mb-5">
                  {upcomingLessons.length
                    ? `Hier siehst du deine nächsten Stunden${an(vn)}. Steht eine Notiz dabei, ist das deine Vorbereitung bis dahin.`
                    : 'Gerade ist keine Stunde eingetragen. Sobald es einen Termin gibt, taucht er hier auf.'}
                </MascotSay>
                {upcomingLessons.length === 0 ? (
                  <p className="text-center py-8 text-white/80">Keine bevorstehenden Termine</p>
                ) : (
                  <div className="space-y-3">
                    {upcomingLessons.map((lesson) => (
                      <div
                        key={lesson.date}
                        className={`rounded-xl p-4 border ${lesson.is_changed ? 'bg-red-500/20 border-red-400/50' : 'bg-white/15 border-white/25'}`}
                      >
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div>
                            <p className="font-semibold text-white">
                              {new Date(lesson.date + 'T12:00:00').toLocaleDateString('de-DE', {
                                weekday: 'long',
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                              })}
                            </p>
                            <p className="text-sm text-white/80 mt-0.5">
                              {lesson.start_time} Uhr &middot; {lesson.duration_minutes} Min.
                            </p>
                            {lesson.theme && (
                              <p className="text-xs text-white/70 mt-1 flex items-center gap-1"><Icon name="books" size={13} /> {lesson.theme}</p>
                            )}
                            {lesson.notes && (
                              <p className="text-xs text-white/60 mt-1 italic flex items-start gap-1"><Icon name="note" size={13} className="mt-px" /> {lesson.notes}</p>
                            )}
                          </div>
                          <div className="flex flex-col gap-1 items-end">
                            {lesson.is_extra && (
                              <span className="text-xs bg-purple-500/70 text-white px-2 py-0.5 rounded-full">
                                Extrastunde
                              </span>
                            )}
                            {lesson.is_changed && (
                              <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                                <Icon name="alert" size={16} className="align-[-3px] mr-1" />Geändert
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>


          <AnimatePresence>
            {openSection === 'unterlagen' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: "hidden", background: 'var(--okto-panel)' }}
                className="rounded-2xl shadow-2xl p-6"
              >
              <h2 className="text-2xl font-bold mb-4 text-white"><span className="inline-flex items-center gap-2.5"><Icon name="books" size={24} />Verfügbare Dokumente (Probetests, Übersichten)</span></h2>
              <MascotSay expression="focus" className="mb-4">Hier liegen Probetests und Übersichten für dich. Tipp auf ein Dokument, um es zu öffnen.</MascotSay>
            <div className="space-y-3">
              {files.length === 0 ? (
                <p className="text-gray-500 text-sm">Noch keine Dokumente vorhanden</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {files.map((f) => (
                    <div
                      key={f.id}
                      className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500"
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <span className="flex-shrink-0 text-[#2f6f84]"><Icon name="file" size={26} stroke={1.6} /></span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-sm leading-tight break-words">
                            {f.display_name || f.filename}
                          </p>
                          {f.note && (
                            <p className="text-xs text-gray-500 mt-0.5 break-words">{f.note}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                              f.uploaded_by === 'teacher'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {f.uploaded_by === 'teacher' ? <><Icon name="cap" size={14} className="align-[-2px] mr-1" />Lehrer</> : <><Icon name="user" size={14} className="align-[-2px] mr-1" />Schüler</>}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(f.uploaded_at).toLocaleDateString('de-DE')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <a
                        href={`/api/files/${f.id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-center text-xs bg-[#032e65] text-white py-1.5 rounded-lg hover:bg-[#021d40] transition mb-3"
                      >
                        PDF öffnen
                      </a>

                      <div className="flex gap-2">
                        <button
                          onClick={() => updateFileStatus(f.id, !f.seen, f.completed)}
                          className={`flex-1 text-xs py-1.5 rounded-lg border transition font-medium ${
                            f.seen
                              ? 'bg-blue-100 border-blue-300 text-blue-700'
                              : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-blue-50'
                          }`}
                        >
                          {f.seen ? <><Icon name="eye" size={14} className="align-[-2px] mr-1" />Gesehen ✓</> : <><Icon name="eye" size={14} className="align-[-2px] mr-1" />Gesehen</>}
                        </button>
                        <button
                          onClick={() => updateFileStatus(f.id, f.seen || true, !f.completed)}
                          className={`flex-1 text-xs py-1.5 rounded-lg border transition font-medium ${
                            f.completed
                              ? 'bg-green-100 border-green-300 text-green-700'
                              : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-green-50'
                          }`}
                        >
                          {f.completed ? '✓ Erledigt ✓' : '✓ Erledigt'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {openSection === 'uploadDocuments' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: "hidden", background: 'var(--okto-panel)' }}
                className="rounded-2xl shadow-2xl p-6"
              >
              <h2 className="text-2xl font-bold mb-6 text-white"><span className="inline-flex items-center gap-2.5"><Icon name="upload" size={24} />Dokumente hochladen (Tests, ...)</span></h2>
              <MascotSay expression="idea" className="-mt-3 mb-5">Lade hier Fotos von Tests oder Hausaufgaben hoch. Dann können wir sie uns in der nächsten Stunde zusammen ansehen.</MascotSay>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <input
                    type="text"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    placeholder="Name des Dokuments *"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65] text-gray-900"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={uploadNote}
                    onChange={(e) => setUploadNote(e.target.value)}
                    placeholder="Notiz (optional)"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65] text-gray-900"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="flex-1 text-xs px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                  <button
                    type="submit"
                    disabled={uploading || !uploadFile || !uploadName.trim()}
                    className="bg-[#032e65] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#021d40] disabled:opacity-50 whitespace-nowrap"
                  >
                    {uploading ? '...' : 'Hochladen'}
                  </button>
                </div>
              </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>


      {/* Detail-Modal */}
      <AnimatePresence>
        {(detailLoading || detailResult) && (
          <motion.div
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } }}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setDetailResult(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
            {detailLoading ? (
              <Loading size={48} label="Details werden geladen …" />
            ) : detailResult && (
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-bold text-gray-800">{detailResult.quiz_title}</h2>
                  <button
                    onClick={() => setDetailResult(null)}
                    className="text-gray-400 hover:text-gray-700 text-2xl leading-none"
                  >
                    ×
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                  <span className="text-gray-500 text-sm">
                    {new Date(detailResult.completed_at).toLocaleDateString('de-DE')}
                  </span>
                </div>

                {!detailResult.questions || !detailResult.answers ? (
                  <p className="text-gray-400 text-sm text-center py-4">
                    Keine Einzelauswertung verfügbar (Test vor Update absolviert)
                  </p>
                ) : (
                  <div className="space-y-4">
                    {detailResult.questions.map((q, i) => {
                      const studentAnswer = detailResult.answers![q.id];
                      // Normalize boolean comparison (handle both string and boolean values)
                      let isCorrect = false;
                      if (q.type === 'true-false') {
                        const answerBool = studentAnswer === true || studentAnswer === 'true';
                        const correctBool = q.correctAnswer === true || q.correctAnswer === 'true';
                        isCorrect = answerBool === correctBool && studentAnswer !== undefined;
                      } else {
                        isCorrect = studentAnswer === q.correctAnswer;
                      }
                      return (
                        <div
                          key={q.id}
                          className={`p-4 rounded-lg border-l-4 ${isCorrect ? 'border-green-500 bg-green-50' : 'border-red-400 bg-red-50'}`}
                        >
                          <div className="font-medium text-gray-800 mb-2 flex gap-2">
                            <span>{i + 1}.</span>
                            <RichContent html={q.text} className="flex-1" />
                          </div>
                          <p className={`text-sm ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                            Deine Antwort: {formatAnswer(studentAnswer, q.type)}
                            {isCorrect ? ' ✓' : ''}
                          </p>
                          {!isCorrect && (
                            <p className="text-sm text-green-700 mt-1">
                              Richtige Antwort: {formatAnswer(q.correctAnswer, q.type)}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Tutorial: Sumi zeigt einmal alle Werkzeuge. Schritte ohne Ziel auf der Seite werden übersprungen. */
const tourSteps = (vn: string, demo: DemoCard[]): TourStep[] => [
  { title: `Hey${vn ? ` ${vn}` : ''}, ich bin Sumi!`, text: 'Ich zeig dir ganz kurz, was du hier alles findest. Mit „Weiter“ geht’s los.', e: 'wink' },
  { target: 'beitreten', title: 'Stunde beitreten', text: 'Läuft gerade eine Stunde, erscheint hier „Beitreten“. Ein Klick und du bist an der digitalen Tafel dabei.', e: 'joy' },
  { target: 'naechste', title: 'Deine nächste Stunde', text: 'Hier stehen Tag, Uhrzeit und das Thema der nächsten Stunde.', e: 'focus' },
  { target: 'heute', title: 'LearnSum · Heute', text: 'Das sind die Karten, die du heute wiederholen solltest. Ich frag dich kurz ab, bevor du es vergisst.', e: 'idea' },
  { target: 'stundenplan', title: 'Stundenplan', text: 'Alle deine Termine auf einen Blick.', e: 'curious' },
  { target: 'unterlagen', title: 'Unterlagen', text: 'Hier sind alle Tafelbilder aus unseren Stunden und die Dokumente, die ich für dich hochgeladen habe: Probetests, Übersichten, Arbeitsblätter.', e: 'proud' },
  { target: 'learnsum', title: 'LearnSum', text: 'Hier lernst du mit Karteikarten. Für jede Minute gibt es einen Sum.', e: 'idea' },
  {
    title: 'So lernst du mit den Karten',
    text: `${demo.length ? 'Das sind deine Karten.' : 'Das sind nur Beispielkarten.'} Erst im Kopf beantworten, dann umdrehen und ehrlich bewerten. Danach wischst du einfach nach oben zur nächsten Karte, wie in einem Feed.`,
    e: 'focus',
    demo: <TourFeedDemo cards={demo} />,
  },
  { target: 'shop', title: 'Sumi-Shop', text: 'Mit deinen Sums öffnest du Kisten. Was drin ist, landet in meinem Schrank, und du kannst es mir anziehen. Während der Stunde hat der Shop zu.', e: 'celebrate' },
  { target: 'fokus', title: 'Fokus-Timer', text: 'Stell eine Lernzeit ein, such dir einen Weg aus, und ich wandere mit dir bis zum Ziel. Auf Wunsch zeigst du daneben ein Dokument aus deinen Unterlagen an.', e: 'focus' },
  { target: 'pfad', title: 'Lernpfad', text: 'Station für Station durch ein Thema: kurze Erklärungen, Aufgaben am Graphen und eine Tafel zum Rechnen. Ich hüpfe mit, sobald du eine Station geschafft hast.', e: 'joy' },
  { title: 'Das war’s schon!', text: `Oben bei „Tutorial“ kannst du dir alles jederzeit noch mal zeigen lassen. Viel Spaß${an(vn)}!`, e: 'joy' },
];
