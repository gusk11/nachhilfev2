'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ico, IC } from '../icons';
import type { Lesson, Schedule, Session, Student } from '../types';

// Tab „Kalender“: Monatsansicht mit Verschieben (Drag & Drop oder Antippen) und dem Aktionsblatt
// zu einer Stunde. Bleibt eingehängt, damit der gewählte Monat beim Tab-Wechsel erhalten bleibt.
export function KalenderTab({ open, students, schedules, sessions, fetchData, openSessionModal, setExtraSessionModal }: {
  open: boolean;
  students: Student[];
  schedules: Schedule[];
  sessions: Session[];
  fetchData: () => Promise<void>;
  openSessionModal: (lesson: Lesson) => void;
  setExtraSessionModal: (modal: { studentIds: number[]; date: string }) => void;
}) {
  // Kalender: Alle Stunden mit Lessons pro Tag
  const getAllLessonsForDate = (dateStr: string) => {
    const normSessionDate = (v: any) => typeof v === 'string' ? v.slice(0, 10) : String(v).slice(0, 10);
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    const dow = d.getDay();
    const lessons: any[] = [];

    // 1. Reguläre Stunden
    schedules
      .filter((sc: any) => sc.day_of_week === dow)
      .forEach((sc: any) => {
        const sess = sessions.find((s: any) =>
          s.student_id === sc.student_id &&
          normSessionDate(s.lesson_date) === dateStr
        );
        // Überspringe, wenn diese Grundstunde als "cancelled" markiert ist
        if (sess?.cancelled) return;
        lessons.push({
          studentId: sc.student_id,
          studentName: sc.student_name,
          startTime: sess?.start_time || sc.start_time,
          durationMinutes: sess?.duration_minutes || sc.duration_minutes,
          standardTime: sc.start_time,
          standardDuration: sc.duration_minutes,
          standardDayOfWeek: sc.day_of_week,
          notes: sess?.notes || null,
          isChanged: !!(sess?.start_time && sess.start_time !== sc.start_time),
          sessionId: sess?.id || null,
          isExtra: false,
          dateStr,
          theme: sess?.theme || null,
        });
      });

    // 2. Extrastunden (nur nicht-cancelled)
    sessions
      .filter((s: any) => normSessionDate(s.lesson_date) === dateStr && !s.cancelled)
      .forEach((s: any) => {
        const isRegular = schedules.some((sc: any) =>
          sc.student_id === s.student_id && sc.day_of_week === dow
        );
        if (!isRegular) {
          const student = students.find((st: any) => st.id === s.student_id);
          lessons.push({
            studentId: s.student_id,
            studentName: student?.name || 'Unbekannt',
            startTime: s.start_time || '??:??',
            durationMinutes: s.duration_minutes || 0,
            standardTime: undefined,
            standardDuration: undefined,
            standardDayOfWeek: undefined,
            notes: s.notes || null,
            isChanged: false,
            sessionId: s.id,
            isExtra: true,
            dateStr,
            theme: s.theme || null,
          });
        }
      });

    return lessons.sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  // Drag & Drop: Stunde auf einen anderen Tag ziehen
  const [dragLesson, setDragLesson] = useState<any | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [calMonth, setCalMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [moving, setMoving] = useState<any | null>(null);
  const [lessonAction, setLessonAction] = useState<any | null>(null);
  const moveLesson = async (lesson: any, targetDate: string) => {
    if (!lesson || lesson.dateStr === targetDate) return;
    const body = {
      lesson_date: targetDate,
      start_time: lesson.startTime || lesson.standardTime || null,
      duration_minutes: lesson.durationMinutes || lesson.standardDuration || null,
      notes: lesson.notes || null,
      theme: lesson.theme || null,
    };
    try {
      if (lesson.sessionId) {
        const r = await fetch(`/api/lesson-sessions/${lesson.sessionId}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error('move');
      } else {
        const r = await fetch('/api/lesson-sessions', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: lesson.studentId, ...body }) });
        if (!r.ok) throw new Error('create');
        await fetch('/api/lesson-sessions/cancel', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: lesson.studentId, lesson_date: lesson.dateStr }) });
      }
      fetchData();
    } catch { alert('Verschieben fehlgeschlagen'); }
  };

  const monthWeeks = (() => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const ds = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const first = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1);
    const last = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0);
    const start = new Date(first); start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const weeks: { dateStr: string; num: number; inMonth: boolean; isToday: boolean; lessons: any[] }[][] = [];
    const cur = new Date(start);
    while (cur <= last || weeks.length < 4 || cur.getDay() !== 1) {
      const w = [];
      for (let i = 0; i < 7; i++) {
        const dateStr = ds(cur);
        w.push({ dateStr, num: cur.getDate(), inMonth: cur.getMonth() === first.getMonth(), isToday: cur.getTime() === today.getTime(), lessons: getAllLessonsForDate(dateStr) });
        cur.setDate(cur.getDate() + 1);
      }
      weeks.push(w);
      if (cur > last && cur.getDay() === 1) break;
    }
    return weeks;
  })();

  const deleteLesson = async (lesson: any) => {
    if (!confirm(`Stunde von ${lesson.studentName} löschen?`)) return;
    try {
      if (lesson.sessionId) {
        await fetch(`/api/lesson-sessions/${lesson.sessionId}`, { method: 'DELETE', credentials: 'include' });
      } else {
        const res = await fetch('/api/lesson-sessions/cancel', {
          method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ student_id: lesson.studentId, lesson_date: lesson.dateStr }),
        });
        if (!res.ok) throw new Error('Fehler beim Löschen');
      }
      setLessonAction(null);
      fetchData();
    } catch (err) {
      alert('Fehler beim Löschen der Stunde');
      console.error(err);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-white border border-[var(--line)] p-2 sm:p-4"
          >
            {/* Monatskopf */}
            <div className="flex items-center justify-between mb-2 px-1">
              <button onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))} className="w-10 h-10 grid place-items-center rounded-full hover:bg-[var(--soft)]" aria-label="Vorheriger Monat"><Ico d={IC.left} /></button>
              <button
                onClick={() => { const d = new Date(); setCalMonth(new Date(d.getFullYear(), d.getMonth(), 1)); }}
                className="text-lg text-[var(--ink)]"
                style={{ fontFamily: 'var(--f-head)' }}
                title="Zu heute"
              >
                {calMonth.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
              </button>
              <button onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))} className="w-10 h-10 grid place-items-center rounded-full hover:bg-[var(--soft)]" aria-label="Nächster Monat"><Ico d={IC.right} /></button>
            </div>

            {moving && (
              <div className="mb-2 flex items-center justify-between gap-2 rounded-xl bg-[var(--ink)] text-white px-3 py-2 text-sm" style={{ color: '#fff' }}>
                <span className="truncate">{moving.studentName}: Zieltag antippen</span>
                <button onClick={() => setMoving(null)} className="w-8 h-8 grid place-items-center rounded-full bg-white/15" aria-label="Abbrechen"><Ico d={IC.close} size={16} /></button>
              </div>
            )}

            <div className="grid grid-cols-7 text-center text-[11px] sm:text-xs text-[var(--muted)] mb-1">
              {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-px bg-[var(--line)] border border-[var(--line)] rounded-xl overflow-hidden">
              {monthWeeks.flat().map((day) => (
                <div
                  key={day.dateStr}
                  onClick={() => {
                    if (moving) { const l = moving; setMoving(null); moveLesson(l, day.dateStr); }
                    else setExtraSessionModal({ studentIds: [], date: day.dateStr });
                  }}
                  onDragOver={(e) => { if (dragLesson) { e.preventDefault(); setDragOver(day.dateStr); } }}
                  onDragLeave={() => setDragOver((d) => (d === day.dateStr ? null : d))}
                  onDrop={(e) => { e.preventDefault(); const l = dragLesson; setDragLesson(null); setDragOver(null); moveLesson(l, day.dateStr); }}
                  className={`min-h-[64px] sm:min-h-[96px] p-1 cursor-pointer select-none transition-colors ${day.inMonth ? 'bg-white' : 'bg-[var(--soft)]'} ${dragOver === day.dateStr || (moving && day.inMonth) ? 'bg-[#eef5f7]' : ''}`}
                >
                  <div className="flex justify-center sm:justify-start mb-0.5">
                    <span className={`text-xs w-6 h-6 grid place-items-center rounded-full ${day.isToday ? 'bg-[var(--ink)] !text-white font-semibold' : day.inMonth ? 'text-[var(--ink)]' : 'text-[var(--muted)] opacity-60'}`} style={day.isToday ? { color: '#fff' } : undefined}>
                      {day.num}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {day.lessons.map((lesson: any, idx: number) => (
                      <button
                        key={idx}
                        draggable
                        onDragStart={() => setDragLesson(lesson)}
                        onDragEnd={() => { setDragLesson(null); setDragOver(null); }}
                        onClick={(e) => { e.stopPropagation(); if (moving) { const l = moving; setMoving(null); moveLesson(l, day.dateStr); } else setLessonAction(lesson); }}
                        className={`block w-full text-left rounded-md px-0.5 sm:px-1 py-0.5 text-[9px] sm:text-xs leading-tight truncate border ${lesson.isExtra ? 'border-dashed' : ''} border-[var(--steel)] bg-[#eef5f7] text-[var(--ink)] cursor-grab active:cursor-grabbing`}
                        title={`${lesson.studentName} ${lesson.startTime}`}
                      >
                        <span className="font-semibold">{lesson.studentName.split(' ')[0]}</span>
                        <span className="hidden sm:inline text-[var(--muted)]"> {lesson.startTime}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Aktionen zu einer Stunde */}
      {lessonAction && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setLessonAction(null)}>
          <div className="bg-white w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl p-4 pb-6 ls-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3">
              <p className="text-lg text-[var(--ink)]" style={{ fontFamily: 'var(--f-head)' }}>{lessonAction.studentName}</p>
              <p className="text-sm text-[var(--muted)]">
                {new Date(lessonAction.dateStr + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })} · {lessonAction.startTime} · {lessonAction.durationMinutes} min
              </p>
            </div>
            <div className="grid gap-2">
              {([
                [IC.edit, 'Bearbeiten', () => { const l = lessonAction; setLessonAction(null); openSessionModal(l); }, false],
                [IC.move, 'Verschieben', () => { setMoving(lessonAction); setLessonAction(null); }, false],
                [IC.trash, 'Löschen', () => deleteLesson(lessonAction), true],
              ] as const).map(([d, l, fn, danger]) => (
                <button key={l} onClick={fn} className={`h-12 rounded-xl border border-[var(--line)] flex items-center gap-3 px-4 text-[var(--ink)] bg-white ${danger ? '!text-[var(--err)]' : ''}`}>
                  <Ico d={d} /> {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
