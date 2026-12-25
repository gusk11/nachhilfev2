'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, modalContentVariants } from '@/app/lib/motionVariants';
import { Icon } from '@/app/components/Icons';
import type { Lesson } from '../types';

// Dialog „Stunde bearbeiten“ (Datum, Uhrzeit, Dauer, Thema, Notizen einer einzelnen Stunde)
export function useStundeBearbeiten(fetchData: () => Promise<void>) {
  const [sessionModal, setSessionModal] = useState<{
    studentId: number; studentName: string; date: string; originalDate: string;
    standardTime: string; standardDuration: number; sessionId: number | null;
    existingTime: string; existingDuration: string; existingNotes: string;
    standardDayOfWeek: number;
  } | null>(null);
  const [sessTime, setSessTime] = useState('');
  const [sessDuration, setSessDuration] = useState('');
  const [sessNotes, setSessNotes] = useState('');
  const [sessTheme, setSessTheme] = useState('');
  const [sessSaving, setSessSaving] = useState(false);

  const openSessionModal = (lesson: Lesson) => {
    console.log('Modal öffnen für Lektion:', {
      studentName: lesson.studentName,
      dateStr: lesson.dateStr,
      sessionId: lesson.sessionId,
      startTime: lesson.startTime,
      standardTime: lesson.standardTime,
      durationMinutes: lesson.durationMinutes,
      standardDuration: lesson.standardDuration,
      notes: lesson.notes,
    });

    setSessionModal({
      studentId: lesson.studentId, studentName: lesson.studentName,
      date: lesson.dateStr, originalDate: lesson.dateStr, standardTime: lesson.standardTime,
      standardDuration: lesson.standardDuration, sessionId: lesson.sessionId,
      standardDayOfWeek: lesson.standardDayOfWeek,
      existingTime: lesson.startTime || '',
      existingDuration: lesson.durationMinutes ? String(lesson.durationMinutes) : '',
      existingNotes: lesson.notes || '',
    });
    setSessTime(lesson.startTime || lesson.standardTime);
    setSessDuration(lesson.durationMinutes ? String(lesson.durationMinutes) : String(lesson.standardDuration));
    setSessNotes(lesson.notes || '');
    setSessTheme(lesson.theme || '');

    console.log('Modal State gesetzt mit Zeit:', lesson.startTime || lesson.standardTime);
  };

  const handleSaveSession = async () => {
    if (!sessionModal) return;
    setSessSaving(true);
    try {
      const payload = {
        lesson_date: sessionModal.date,
        start_time: sessTime || null,
        duration_minutes: sessDuration ? parseInt(sessDuration) : null,
        notes: sessNotes || null,
        theme: sessTheme || null,
      };

      console.log('Session Update:', {
        id: sessionModal.sessionId,
        payload,
        dateChanged: sessionModal.date !== sessionModal.originalDate,
      });

      if (sessionModal.sessionId) {
        // Aktualisiere existierende Session mit PUT (atomare Datumsänderung)
        const res = await fetch(`/api/lesson-sessions/${sessionModal.sessionId}`, {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const data = await res.json();
          console.log('Session erfolgreich aktualisiert:', data);
          setSessionModal(null);
          fetchData();
        } else {
          const d = await res.json();
          console.error('Fehler beim Aktualisieren:', d);
          alert('Fehler: ' + (d.error || res.status));
        }
      } else {
        // Neue Session einfügen
        const res = await fetch('/api/lesson-sessions', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ student_id: sessionModal.studentId, ...payload }),
        });

        if (res.ok) {
          const data = await res.json();
          console.log('Neue Session erstellt:', data);
          setSessionModal(null);
          fetchData();
        } else {
          const d = await res.json();
          console.error('Fehler beim Erstellen:', d);
          alert('Fehler: ' + (d.error || res.status));
        }
      }
    } catch (err) {
      console.error('Exception:', err);
      alert('Netzwerkfehler: ' + String(err));
    }
    finally { setSessSaving(false); }
  };

  const handleDeleteSession = async (id: number) => {
    if (!confirm('Diese Änderung wirklich löschen und zur Grundstunde zurücksetzen?')) return;
    await fetch(`/api/lesson-sessions/${id}`, { method: 'DELETE', credentials: 'include' });
    setSessionModal(null);
    fetchData();
  };

  return {
    sessionModal, setSessionModal, sessTime, setSessTime, sessDuration, setSessDuration, sessNotes,
    setSessNotes, sessTheme, setSessTheme, sessSaving, openSessionModal, handleSaveSession,
    handleDeleteSession, fetchData,
  };
}

export function StundeBearbeitenModal({ ctl }: { ctl: ReturnType<typeof useStundeBearbeiten> }) {
  const {
    sessionModal, setSessionModal, sessTime, setSessTime, sessDuration, setSessDuration, sessNotes,
    setSessNotes, sessTheme, setSessTheme, sessSaving, handleSaveSession, handleDeleteSession, fetchData,
  } = ctl;

  return (
    <AnimatePresence>
      {sessionModal && (
        <motion.div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" variants={modalVariants} initial="hidden" animate="visible" exit="exit" onClick={() => setSessionModal(null)}>
          <motion.div className="bg-white rounded-xl shadow-2xl w-full max-w-md md:max-w-3xl max-h-[90vh] overflow-y-auto" variants={modalContentVariants} initial="hidden" animate="visible" exit="exit" onClick={(e) => e.stopPropagation()}>
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-lg font-bold text-gray-800"><Icon name="note" size={22} className="align-[-4px] mr-2" />Stunde bearbeiten</h2>
              <button onClick={() => setSessionModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
            </div>
            <p className="text-sm text-gray-500">
              {sessionModal.studentName}
            </p>
          </div>

          <div className="p-6 space-y-4 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-4">
            {/* Datum links, Felder rechts */}
            <div className="md:row-span-3">
            {/* Datums-Kalender – flexibles Fenster für vergangene & zukünftige Stunden */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3"><Icon name="cal" size={16} className="align-[-3px] mr-1" />Datum wählen</label>
              <div className="grid grid-cols-7 gap-1">
                {(() => {
                  const pad = (n: number) => String(n).padStart(2, '0');
                  const localDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

                  // Parse current date
                  const [year, month, day] = sessionModal.date.split('-').map(Number);
                  const currentDate = new Date(year, month - 1, day);
                  currentDate.setHours(0, 0, 0, 0);

                  // Bestimme Start- und Enddatum für das Fenster
                  const now = new Date(); now.setHours(0, 0, 0, 0);
                  const isPast = currentDate < now;

                  let startDate = new Date(currentDate);
                  let endDate = new Date(currentDate);

                  if (isPast) {
                    // Für vergangene Stunden: letzte 2 Tage + nächste 2 Wochen (flexible Datumsänderung)
                    startDate.setDate(currentDate.getDate() - 2);
                    endDate.setDate(currentDate.getDate() + 14);
                  } else {
                    // Für zukünftige Stunden: diese Woche + nächste Woche (wie zuvor)
                    const daysToMondayBack = sessionModal.standardDayOfWeek - 1;
                    startDate.setDate(currentDate.getDate() - daysToMondayBack);
                    endDate.setDate(currentDate.getDate() + (12 - sessionModal.standardDayOfWeek));
                  }

                  const days = [];
                  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
                    const dateStr = localDateStr(d);
                    const dow = d.getDay();
                    const dayName = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][dow];
                    const dayNum = d.getDate();
                    days.push({ dateStr, dayName, dayNum });
                  }
                  return days;
                })().map(({ dateStr, dayName, dayNum }) => {
                  const isSelected = sessionModal.date === dateStr;
                  return (
                    <button
                      key={dateStr}
                      onClick={() => setSessionModal({ ...sessionModal, date: dateStr })}
                      className={`p-2 rounded-lg text-sm font-medium transition ${
                        isSelected
                          ? 'bg-[#032e65] text-white ring-2 ring-[#032e65]'
                          : 'bg-[#eef3fb] text-gray-700 border border-[#dce8f7] hover:bg-[#d7e5f6]'
                      }`}
                      title={dateStr}
                    >
                      <div className="text-xs opacity-75">{dayName}</div>
                      <div>{dayNum}</div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Aktuell: <strong>{new Date(sessionModal.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</strong>
              </p>
            </div>

            </div>
            {/* Uhrzeit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Uhrzeit <span className="text-gray-400 font-normal">(Standard: {sessionModal.standardTime})</span>
              </label>
              <input type="time" value={sessTime} onChange={(e) => setSessTime(e.target.value)}
                placeholder={sessionModal.standardTime}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
              <p className="text-xs text-gray-400 mt-0.5">Leer lassen = Standardzeit verwenden</p>
            </div>

            {/* Dauer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dauer in Min. <span className="text-gray-400 font-normal">(Standard: {sessionModal.standardDuration})</span>
              </label>
              <input type="number" min={15} max={240} step={5} value={sessDuration} onChange={(e) => setSessDuration(e.target.value)}
                placeholder={String(sessionModal.standardDuration)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
            </div>

            {/* Thema */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Icon name="books" size={16} className="align-[-3px] mr-1" />Thema / Kapitel</label>
              <input type="text" value={sessTheme} onChange={(e) => setSessTheme(e.target.value)}
                placeholder="z.B. Pythagoras, Quadratische Gleichungen"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
            </div>

            {/* Notizen */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1"><Icon name="note" size={16} className="align-[-3px] mr-1" />Notizen / Aufgaben für den Schüler</label>
              <textarea value={sessNotes} onChange={(e) => setSessNotes(e.target.value)} rows={3}
                placeholder="Was soll bis zur nächsten Stunde erledigt werden?"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65] text-sm resize-none" />
            </div>
          </div>

          {/* Buttons */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex gap-2 flex-wrap">
            {sessionModal.sessionId && (
              <button onClick={() => handleDeleteSession(sessionModal.sessionId!)}
                className="flex-1 min-w-[120px] bg-orange-100 text-orange-700 py-2 rounded-lg hover:bg-orange-200 text-sm font-medium">
                Session löschen
              </button>
            )}
            <button onClick={async () => {
              if (!confirm(`Stunde für ${sessionModal?.studentName} ganz löschen?`)) return;
              if (sessionModal?.sessionId) {
                await fetch(`/api/lesson-sessions/${sessionModal.sessionId}`, { method: 'DELETE', credentials: 'include' });
              }
              await fetch(`/api/lesson-schedules/${sessionModal?.studentId}`, { method: 'DELETE', credentials: 'include' });
              setSessionModal(null);
              fetchData();
            }} className="flex-1 min-w-[120px] bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 text-sm font-medium">
              <Icon name="trash" size={16} className="align-[-3px] mr-1" />Grundstunde löschen
            </button>
            <button onClick={() => setSessionModal(null)} className="flex-1 min-w-[100px] bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 font-medium">Abbrechen</button>
            <button onClick={handleSaveSession} disabled={sessSaving}
              className="flex-1 min-w-[100px] bg-[#032e65] text-white py-2 rounded-lg hover:bg-[#021d40] disabled:opacity-50 font-medium">
              {sessSaving ? 'Speichert...' : 'Speichern'}
            </button>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
