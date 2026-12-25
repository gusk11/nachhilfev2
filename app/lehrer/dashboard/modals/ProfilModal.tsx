'use client';

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, modalContentVariants } from '@/app/lib/motionVariants';
import LearnSumEinstellungen from '@/app/components/LearnSumEinstellungen';
import { Loading } from '@/app/components/Logo';
import { Icon } from '@/app/components/Icons';
import type { Schedule, Student, Todo } from '../types';

// Schülerprofil: Stammdaten (Name, PIN, Grundstunde, speichern sich selbst), LearnSum-Einstellungen,
// nächste Stunde, offene Aufgaben, unten „Dateien“ und „Schüler löschen“
export function useProfil({ schedules, fetchData, setTodoCounts }: {
  schedules: Schedule[];
  fetchData: () => Promise<void>;
  setTodoCounts: Dispatch<SetStateAction<Record<number, number>>>;
}) {
  // To-Dos + Anki Management Modal (pro Schüler)
  const [profileModal, setProfileModal] = useState<{ id: number; name: string } | null>(null);
  const [studentTodos, setStudentTodos] = useState<Todo[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [todoSaving, setTodoSaving] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  // Profil-Modal: Stammdaten (Name, PIN, Stunde)
  const [profileNewName, setProfileNewName] = useState('');
  const [profileNameSaving, setProfileNameSaving] = useState(false);
  const [profileNewPin, setProfileNewPin] = useState('');
  const [profilePinSaving, setProfilePinSaving] = useState(false);
  const [profileSchedule, setProfileSchedule] = useState<any | null>(null);
  const [profileSchedDay, setProfileSchedDay] = useState(1);
  const [profileSchedTime, setProfileSchedTime] = useState('15:00');
  const [profileSchedDuration, setProfileSchedDuration] = useState(60);
  const [profileSchedSaving, setProfileSchedSaving] = useState(false);

  const [profileNextLesson, setProfileNextLesson] = useState<{
    date: string;
    start_time: string;
    duration_minutes: number;
    standard_time: string;
    theme: string | null;
    notes: string | null;
    is_changed: boolean;
    completed_tasks: Record<string, boolean> | null;
  } | null>(null);

  // Autosave im Profil: kurz „Gespeichert“ neben dem Feld zeigen
  const [savedFlash, setSavedFlash] = useState<string | null>(null);
  const flash = (k: string) => {
    setSavedFlash(k);
    setTimeout(() => setSavedFlash((c) => (c === k ? null : c)), 1600);
  };

  // Profil-Modal (To-Dos + Anki) öffnen
  const openProfileModal = async (student: Student) => {
    setProfileModal({ id: student.id, name: student.name });
    setNewTodoText('');
    setProfileNextLesson(null);
    setProfileNewName(student.name);
    setProfileNewPin('');
    // Lade vorhandene Grundstunde aus dem lokalen State
    const existingSched = schedules.find((x: any) => x.student_id === student.id);
    setProfileSchedule(existingSched || null);
    setProfileSchedDay(existingSched?.day_of_week ?? 1);
    setProfileSchedTime(existingSched?.start_time ?? '15:00');
    setProfileSchedDuration(existingSched?.duration_minutes ?? 60);
    setProfileLoading(true);
    try {
      const [todosRes, nlRes] = await Promise.all([
        fetch(`/api/students/${student.id}/todos`, { credentials: 'include' }),
        fetch(`/api/students/${student.id}/next-lesson`, { credentials: 'include' }),
      ]);
      if (todosRes.ok) setStudentTodos(await todosRes.json());
      if (nlRes.ok) {
        const nl = await nlRes.json();
        if (nl.next_lesson) setProfileNextLesson(nl.next_lesson);
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleAddTodo = async () => {
    if (!profileModal || !newTodoText.trim()) return;
    setTodoSaving(true);
    try {
      const res = await fetch(`/api/students/${profileModal.id}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ text: newTodoText.trim() }),
      });
      if (res.ok) {
        const todo = await res.json();
        setStudentTodos((prev) => [todo, ...prev]);
        setNewTodoText('');
        setTodoCounts((prev) => ({ ...prev, [profileModal.id]: (prev[profileModal.id] || 0) + 1 }));
      } else {
        const j = await res.json().catch(() => ({}));
        alert(`Fehler beim Hinzufügen (${res.status}${res.status === 401 ? ': bitte neu anmelden' : ''})${j?.error ? `\n${String(j.error).slice(0, 200)}` : ''}`);
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setTodoSaving(false);
    }
  };

  const handleDeleteTodo = async (todoId: number) => {
    if (!profileModal) return;
    try {
      const res = await fetch(`/api/students/${profileModal.id}/todos/${todoId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setStudentTodos((prev) => prev.filter((t) => t.id !== todoId));
        setTodoCounts((prev) => ({ ...prev, [profileModal.id]: Math.max(0, (prev[profileModal.id] || 1) - 1) }));
      }
    } catch {
      alert('Netzwerkfehler');
    }
  };


  const handleProfileSaveName = async () => {
    if (!profileModal || !profileNewName.trim()) return;
    setProfileNameSaving(true);
    try {
      const res = await fetch(`/api/students/${profileModal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: profileNewName.trim() }),
      });
      if (res.ok) {
        setProfileModal({ id: profileModal.id, name: profileNewName.trim() });
        flash('name');
        fetchData();
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || 'Unbekannt'));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setProfileNameSaving(false);
    }
  };

  const handleProfileSavePin = async () => {
    if (!profileModal || !profileNewPin.trim()) return;
    setProfilePinSaving(true);
    try {
      const res = await fetch(`/api/students/${profileModal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ pin: profileNewPin.trim() }),
      });
      if (res.ok) {
        setProfileNewPin('');
        flash('pin');
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || 'Unbekannt'));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setProfilePinSaving(false);
    }
  };

  const handleProfileSaveSchedule = async () => {
    if (!profileModal) return;
    setProfileSchedSaving(true);
    try {
      const res = await fetch('/api/lesson-schedules', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: profileModal.id,
          day_of_week: profileSchedDay,
          start_time: profileSchedTime,
          duration_minutes: profileSchedDuration,
        }),
      });
      if (res.ok) {
        fetchData();
        const updated = schedules.find((x: any) => x.student_id === profileModal.id);
        setProfileSchedule(updated || { day_of_week: profileSchedDay, start_time: profileSchedTime, duration_minutes: profileSchedDuration });
        flash('sched');
      } else {
        const d = await res.json();
        alert('Fehler: ' + (d.error || res.status));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setProfileSchedSaving(false);
    }
  };

  const handleProfileDeleteSchedule = async () => {
    if (!profileModal || !confirm('Grundstunde löschen?')) return;
    await fetch(`/api/lesson-schedules/${profileModal.id}`, { method: 'DELETE', credentials: 'include' });
    setProfileSchedule(null);
    fetchData();
  };

  // Autosave: Name und Grundstunde speichern sich kurz nach dem Tippen selbst
  useEffect(() => {
    if (!profileModal || profileLoading) return;
    const n = profileNewName.trim();
    if (!n || n === profileModal.name) return;
    const t = setTimeout(handleProfileSaveName, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileNewName]);
  useEffect(() => {
    if (!profileModal || profileLoading) return;
    const cur = profileSchedule;
    if (cur && cur.day_of_week === profileSchedDay && cur.start_time === profileSchedTime && cur.duration_minutes === profileSchedDuration) return;
    if (!cur && profileSchedDay === 1 && profileSchedTime === '15:00' && profileSchedDuration === 60) return; // unverändert geöffnet
    if (!profileSchedTime || !(profileSchedDuration >= 15)) return;
    const t = setTimeout(handleProfileSaveSchedule, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileSchedDay, profileSchedTime, profileSchedDuration]);

  const handleDeleteStudent = async (id: number, name: string) => {
    if (!confirm(`Schüler "${name}" wirklich löschen? Alle Ergebnisse werden ebenfalls gelöscht.`)) return;
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) fetchData();
      else alert('Fehler beim Löschen');
    } catch {
      alert('Netzwerkfehler');
    }
  };

  return {
    profileModal, setProfileModal, studentTodos, newTodoText, setNewTodoText, todoSaving, profileLoading,
    profileNewName, setProfileNewName, profileNameSaving, profileNewPin, setProfileNewPin, profilePinSaving,
    profileSchedule, profileSchedDay, setProfileSchedDay, profileSchedTime, setProfileSchedTime,
    profileSchedDuration, setProfileSchedDuration, profileSchedSaving, profileNextLesson, savedFlash,
    openProfileModal, handleAddTodo, handleDeleteTodo, handleProfileSavePin, handleProfileDeleteSchedule,
    handleDeleteStudent,
  };
}

export function ProfilModal({ ctl, students, openFilesModal }: {
  ctl: ReturnType<typeof useProfil>;
  students: Student[];
  openFilesModal: (student: Student) => Promise<void>;
}) {
  const {
    profileModal, setProfileModal, studentTodos, newTodoText, setNewTodoText, todoSaving, profileLoading,
    profileNewName, setProfileNewName, profileNameSaving, profileNewPin, setProfileNewPin, profilePinSaving,
    profileSchedule, profileSchedDay, setProfileSchedDay, profileSchedTime, setProfileSchedTime,
    profileSchedDuration, setProfileSchedDuration, profileSchedSaving, profileNextLesson, savedFlash,
    handleAddTodo, handleDeleteTodo, handleProfileSavePin, handleProfileDeleteSchedule, handleDeleteStudent,
  } = ctl;

  return (
    <AnimatePresence>
      {profileModal && (
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setProfileModal(null)}
        >
          <motion.div
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="rounded-2xl shadow-2xl w-full max-w-lg md:max-w-4xl max-h-[90vh] overflow-y-auto"
            style={{ background: 'var(--okto-panel)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Icon name="clipboard" size={20} /> {profileModal.name}
                </h2>
                <button
                  onClick={() => setProfileModal(null)}
                  className="text-white/70 hover:text-white text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              {profileLoading ? (
                <Loading size={44} />
              ) : (
                <div className="md:grid md:grid-cols-2 md:gap-8">
                  <div>
                  {/* Stammdaten: Name, PIN, Grundstunde */}
                  <div className="mb-6 space-y-4">
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wide">Stammdaten</h3>

                    {/* Name */}
                    <div>
                      <label className="block text-xs text-white/80 mb-1">Name</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={profileNewName}
                          onChange={(e) => setProfileNewName(e.target.value)}
                          className="dark-bg-input flex-1 px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                        />
                        <span className={`text-xs w-20 shrink-0 self-center ${savedFlash === 'name' ? 'text-green-200' : 'text-white/40'}`}>{profileNameSaving ? 'Speichert…' : savedFlash === 'name' ? 'Gespeichert ✓' : ''}</span>
                      </div>
                    </div>

                    {/* PIN */}
                    <div>
                      <label className="block text-xs text-white/80 mb-1">PIN ändern</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={profileNewPin}
                          onChange={(e) => setProfileNewPin(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleProfileSavePin()}
                          onBlur={() => profileNewPin.trim() && handleProfileSavePin()}
                          placeholder="Neuer PIN (speichert beim Verlassen des Felds)"
                          className="dark-bg-input flex-1 px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                        />
                        <span className={`text-xs w-20 shrink-0 self-center ${savedFlash === 'pin' ? 'text-green-200' : 'text-white/40'}`}>{profilePinSaving ? 'Speichert…' : savedFlash === 'pin' ? 'Gespeichert ✓' : ''}</span>
                      </div>
                    </div>

                    {/* Grundstunde */}
                    <div>
                      <label className="block text-xs text-white/80 mb-1">
                        <Icon name="clock" size={16} className="align-[-3px] mr-1" />Grundstunde
                        {profileSchedule && (
                          <span className="ml-2 text-white/60 font-normal">
                            (aktuell: {['So','Mo','Di','Mi','Do','Fr','Sa'][profileSchedule.day_of_week]} · {profileSchedule.start_time} · {profileSchedule.duration_minutes} Min.)
                          </span>
                        )}
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        <select
                          value={profileSchedDay}
                          onChange={(e) => setProfileSchedDay(Number(e.target.value))}
                          className="dark-bg-input px-2 py-2 bg-white/15 border border-white/30 rounded-lg text-white focus:outline-none focus:border-white/60 text-sm"
                        >
                          {['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'].map((d, i) => (
                            <option key={i} value={i} className="text-black">{d}</option>
                          ))}
                        </select>
                        <input
                          type="time"
                          value={profileSchedTime}
                          onChange={(e) => setProfileSchedTime(e.target.value)}
                          className="dark-bg-input px-2 py-2 bg-white/15 border border-white/30 rounded-lg text-white focus:outline-none focus:border-white/60 text-sm"
                        />
                        <input
                          type="number"
                          value={profileSchedDuration}
                          onChange={(e) => setProfileSchedDuration(Number(e.target.value))}
                          min={15}
                          step={15}
                          className="dark-bg-input w-20 px-2 py-2 bg-white/15 border border-white/30 rounded-lg text-white focus:outline-none focus:border-white/60 text-sm"
                          title="Minuten"
                        />
                        <span className={`text-xs w-20 shrink-0 self-center ${savedFlash === 'sched' ? 'text-green-200' : 'text-white/40'}`}>{profileSchedSaving ? 'Speichert…' : savedFlash === 'sched' ? 'Gespeichert ✓' : ''}</span>
                        {profileSchedule && (
                          <button
                            onClick={handleProfileDeleteSchedule}
                            className="bg-red-500/30 text-white px-3 py-2 rounded-lg hover:bg-red-500/50 transition text-sm"
                            title="Grundstunde löschen"
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <LearnSumEinstellungen studentId={profileModal.id} />
                  </div>
                  <div className="border-t border-white/30 mb-6 md:hidden" />
                  <div>

                  {/* Nächste Stunde + Vorbereitungs-Status */}
                  {profileNextLesson && (
                    <div
                      className={`rounded-xl p-4 mb-6 border-l-4 ${profileNextLesson.is_changed ? 'border-red-300' : 'border-white/50'} bg-white/10`}
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-white/80 mb-1"><Icon name="cal" size={16} className="align-[-3px] mr-1" />Nächste Stunde</p>
                      <p className="text-lg font-bold text-white">
                        {new Date(profileNextLesson.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </p>
                      <p className="text-sm text-white/95">
                        {profileNextLesson.start_time} Uhr · {profileNextLesson.duration_minutes} Min.
                        {profileNextLesson.is_changed && (
                          <span className="ml-2 text-xs text-red-100">(geändert von {profileNextLesson.standard_time})</span>
                        )}
                      </p>
                      {profileNextLesson.theme && (
                        <p className="text-sm text-white/90 mt-2"><span className="font-semibold"><Icon name="cap" size={16} /></span>{profileNextLesson.theme}</p>
                      )}
                    </div>
                  )}

                  {/* To-Dos */}
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-2">
                      Offene Aufgaben ({studentTodos.length})
                    </h3>
                    <div className="space-y-2 mb-3">
                      {studentTodos.length === 0 ? (
                        <p className="text-sm text-white/70 bg-white/10 rounded-lg p-3 text-center">
                          Keine offenen Aufgaben
                        </p>
                      ) : (
                        studentTodos.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-start gap-2 p-3 rounded-lg bg-red-500/30 border border-red-300/50"
                          >
                            <span className="text-sm text-white flex-1 break-words">{t.text}</span>
                            <button
                              onClick={() => handleDeleteTodo(t.id)}
                              className="text-white/80 hover:text-white text-sm"
                              title="Löschen"
                            >
                              <Icon name="trash" size={16} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newTodoText}
                        onChange={(e) => setNewTodoText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
                        placeholder="Neue Aufgabe..."
                        className="dark-bg-input flex-1 px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                      />
                      <button
                        onClick={handleAddTodo}
                        disabled={todoSaving || !newTodoText.trim()}
                        className="bg-white text-[#032e65] px-4 py-2 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 transition"
                      >
                        {todoSaving ? '...' : '+ Hinzufügen'}
                      </button>
                    </div>
                  </div>

                  </div>
                </div>
              )}
              {/* Dateien und Löschen liegen jetzt hier statt in der Schülerliste */}
              <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-2 justify-between">
                <button
                  onClick={() => {
                    const st = students.find((x) => x.id === profileModal.id);
                    if (st) void openFilesModal(st);
                  }}
                  className="bg-white/15 hover:bg-white/25 text-white px-3 py-2 rounded-lg text-sm inline-flex items-center gap-1.5"
                >
                  <Icon name="clip" size={16} /> Dateien für {profileModal.name}
                </button>
                <button
                  onClick={() => {
                    const s = profileModal;
                    setProfileModal(null);
                    void handleDeleteStudent(s.id, s.name);
                  }}
                  className="text-red-200 hover:text-white hover:bg-red-500/40 px-3 py-2 rounded-lg text-sm inline-flex items-center gap-1.5"
                >
                  <Icon name="trash" size={16} /> Schüler löschen
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
