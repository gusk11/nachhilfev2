'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, modalContentVariants } from '@/app/lib/motionVariants';
import { Icon } from '@/app/components/Icons';
import type { Student } from '../types';

// Dialog „Stunde hinzufügen“ (Extrastunde für einen oder mehrere Schüler an einem Kalendertag)
export function useStundeHinzufuegen(fetchData: () => Promise<void>) {
  const [extraSessionModal, setExtraSessionModal] = useState<{
    studentIds: number[]; date: string;
  } | null>(null);
  const [extraTime, setExtraTime] = useState('15:00');
  const [extraDuration, setExtraDuration] = useState('60');
  const [extraNotes, setExtraNotes] = useState('');
  const [extraTheme, setExtraTheme] = useState('');
  const [extraSaving, setExtraSaving] = useState(false);

  const handleSaveExtraSession = async () => {
    if (!extraSessionModal || extraSessionModal.studentIds.length === 0) return;
    setExtraSaving(true);
    try {
      const errors: string[] = [];
      let successCount = 0;

      // Erstelle für jeden Schüler eine Extrastunde
      for (const studentId of extraSessionModal.studentIds) {
        const payload = {
          student_id: studentId,
          lesson_date: extraSessionModal.date,
          start_time: extraTime || null,
          duration_minutes: extraDuration ? parseInt(extraDuration) : null,
          notes: extraNotes || null,
          theme: extraTheme || null,
        };

        try {
          const res = await fetch('/api/lesson-sessions', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          if (!res.ok) {
            const errorData = await res.json();
            errors.push(`Schüler-ID ${studentId}: ${errorData.error || res.status}`);
          } else {
            successCount++;
          }
        } catch (err) {
          errors.push(`Schüler-ID ${studentId}: ${String(err)}`);
        }
      }

      if (successCount > 0) {
        alert(`✓ ${successCount} Extrastunde${successCount > 1 ? 'n' : ''} erstellt!`);
        setExtraSessionModal(null);
        setExtraTime('15:00');
        setExtraDuration('60');
        setExtraNotes('');
        setExtraTheme('');
        fetchData();
      }

      if (errors.length > 0) {
        alert(`Fehler:\n${errors.join('\n')}`);
      }
    } catch (err) {
      alert('Netzwerkfehler: ' + String(err));
    } finally {
      setExtraSaving(false);
    }
  };

  return {
    extraSessionModal, setExtraSessionModal, extraTime, setExtraTime, extraDuration, setExtraDuration,
    extraNotes, setExtraNotes, extraTheme, setExtraTheme, extraSaving, handleSaveExtraSession,
  };
}

export function StundeHinzufuegenModal({ ctl, students }: { ctl: ReturnType<typeof useStundeHinzufuegen>; students: Student[] }) {
  const {
    extraSessionModal, setExtraSessionModal, extraTime, setExtraTime, extraDuration, setExtraDuration,
    extraNotes, setExtraNotes, extraTheme, setExtraTheme, extraSaving, handleSaveExtraSession,
  } = ctl;

  return (
    <AnimatePresence>
      {extraSessionModal && (
        <motion.div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" variants={modalVariants} initial="hidden" animate="visible" exit="exit" onClick={() => setExtraSessionModal(null)}>
          <motion.div className="bg-white rounded-xl shadow-2xl w-full max-w-md md:max-w-3xl max-h-[90vh] overflow-y-auto" variants={modalContentVariants} initial="hidden" animate="visible" exit="exit" onClick={(e) => e.stopPropagation()}>
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-lg font-bold text-gray-800"><Icon name="plus" size={22} className="align-[-4px] mr-2" />Stunde hinzufügen</h2>
              <button onClick={() => setExtraSessionModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
            </div>
          </div>

          <div className="p-6 space-y-4 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-4">
            {/* Schüler-Auswahl (Multi-Select) */}
            <div className="md:row-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-2"><Icon name="user" size={16} className="align-[-3px] mr-1" />Schüler (mehrfach wählbar)</label>
              <div className="space-y-2 border border-gray-300 rounded-lg p-3 max-h-40 md:max-h-72 overflow-y-auto">
                {students.length === 0 ? (
                  <p className="text-sm text-gray-500">Keine Schüler vorhanden</p>
                ) : (
                  students.map((s: any) => (
                    <label key={s.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                      <input
                        type="checkbox"
                        checked={extraSessionModal?.studentIds.includes(s.id) || false}
                        onChange={(e) => {
                          if (!extraSessionModal) return;
                          const studentIds = e.target.checked
                            ? [...extraSessionModal.studentIds, s.id]
                            : extraSessionModal.studentIds.filter(id => id !== s.id);
                          setExtraSessionModal({ ...extraSessionModal, studentIds });
                        }}
                        className="w-4 h-4 rounded cursor-pointer"
                      />
                      <span className="text-sm text-gray-800">{s.name}</span>
                    </label>
                  ))
                )}
              </div>
              {extraSessionModal?.studentIds.length > 0 && (
                <p className="text-xs text-indigo-600 mt-2">✓ {extraSessionModal.studentIds.length} Schüler ausgewählt</p>
              )}
            </div>

            {/* Datum */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2"><Icon name="cal" size={16} className="align-[-3px] mr-1" />Datum</label>
              <p className="text-sm text-gray-600 font-medium">{new Date(extraSessionModal.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
            </div>

            {/* Uhrzeit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Icon name="clock" size={16} className="align-[-3px] mr-1" />Uhrzeit</label>
              <input type="time" value={extraTime} onChange={(e) => setExtraTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
            </div>

            {/* Dauer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Icon name="timer" size={16} className="align-[-3px] mr-1" />Dauer in Min.</label>
              <input type="number" min={15} max={240} step={5} value={extraDuration} onChange={(e) => setExtraDuration(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
            </div>

            {/* Thema */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Icon name="books" size={16} className="align-[-3px] mr-1" />Thema / Kapitel (optional)</label>
              <input type="text" value={extraTheme} onChange={(e) => setExtraTheme(e.target.value)}
                placeholder="z.B. Quadratische Gleichungen"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
            </div>

            {/* Notizen */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1"><Icon name="note" size={16} className="align-[-3px] mr-1" />Notizen / Grund</label>
              <textarea value={extraNotes} onChange={(e) => setExtraNotes(e.target.value)} rows={2}
                placeholder="z.B. Nachholstunde, Vertiefung, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65] text-sm resize-none" />
            </div>
          </div>

          {/* Buttons */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex gap-3">
            <button onClick={() => setExtraSessionModal(null)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 font-medium">Abbrechen</button>
            <button onClick={handleSaveExtraSession} disabled={extraSaving || !extraSessionModal?.studentIds.length}
              className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium">
              {extraSaving ? 'Erstellt...' : `Erstellen (${extraSessionModal?.studentIds.length || 0})`}
            </button>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
