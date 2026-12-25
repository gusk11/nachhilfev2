'use client';

import { motion } from 'framer-motion';
import { Ico, IC } from '../icons';
import type { Schedule, Student } from '../types';

// Tab „Schüler“: Liste mit Grundstunde und offenen Aufgaben, darunter „+ Schüler“
export function SchuelerTab({ students, schedules, todoCounts, openProfileModal, onNewStudent }: {
  students: Student[];
  schedules: Schedule[];
  todoCounts: Record<number, number>;
  openProfileModal: (student: Student) => void;
  onNewStudent: () => void;
}) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{ overflow: 'hidden' }}
      className="rounded-2xl bg-white border border-[var(--line)]"
    >
      <div className="p-3 sm:p-4 space-y-2">
        {students.map((s) => {
          const sc = schedules.find((x: Schedule) => x.student_id === s.id);
          const DAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
          const openTodos = todoCounts[s.id] || 0;
          const ib = 'w-10 h-10 grid place-items-center rounded-lg border border-[var(--line)] text-[var(--ink)] bg-white hover:border-[var(--ink)]';
          return (
            <button key={s.id} onClick={() => openProfileModal(s)} className="w-full text-left flex items-center gap-3 p-3 rounded-xl border border-[var(--line)] bg-[var(--soft)] hover:border-[var(--ink)]" title="Profil öffnen">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[var(--ink)] truncate flex items-center gap-2">
                  {s.name}
                  {openTodos > 0 && <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--err)] text-white">{openTodos}</span>}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {sc ? `${DAYS[sc.day_of_week]} · ${sc.start_time} · ${sc.duration_minutes} min` : 'Keine Grundstunde'}
                </p>
              </div>
              <span className={ib} aria-hidden><Ico d={IC.user} /></span>
            </button>
          );
        })}
        <button
          onClick={() => onNewStudent()}
          className="w-full h-11 rounded-xl border border-dashed border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] flex items-center justify-center gap-2 text-sm"
        >
          <Ico d={IC.plus} size={18} /> Schüler
        </button>
      </div>
    </motion.div>
  );
}
