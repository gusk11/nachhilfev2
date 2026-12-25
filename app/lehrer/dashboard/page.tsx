'use client';

import TafelArchiv from '@/app/components/TafelArchiv';
import GehalteneStunden from '@/app/components/GehalteneStunden';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassIconButton, GlassIconHeaderButton } from '@/app/components/GlassEffect';
import { setDeko } from '@/lib/sumi-deko';
import { LogoMark } from '@/app/components/Logo';
import { LessonStarter } from '@/app/components/LessonStarter';
import { PfadSimulation } from '@/app/components/PfadSimulation';
import { Loading } from '@/app/components/Logo';
import { Ico, IC } from './icons';
import type { Invoice, Schedule, Session, Student, Todo } from './types';
import { useRechnungen } from './useRechnungen';
import { KalenderTab } from './tabs/KalenderTab';
import { SchuelerTab } from './tabs/SchuelerTab';
import { RechnungenTab } from './tabs/RechnungenTab';
import { ProfilModal, useProfil } from './modals/ProfilModal';
import { DateienModal, useDateien } from './modals/DateienModal';
import { NeueRechnungModal, useNeueRechnung } from './modals/NeueRechnungModal';
import { StundeBearbeitenModal, useStundeBearbeiten } from './modals/StundeBearbeitenModal';
import { StundeHinzufuegenModal, useStundeHinzufuegen } from './modals/StundeHinzufuegenModal';
import { NeuerSchuelerModal, useNeuerSchueler } from './modals/NeuerSchuelerModal';
import LernpfadeKonten from '@/app/components/LernpfadeKonten';

// Lehrer-Dashboard: lädt die Daten, schaltet die Tabs und setzt die Bereiche zusammen.
// Tabs liegen in ./tabs, Dialoge (je ein Hook für State und Aktionen plus die Ansicht) in ./modals.
export default function TeacherDashboard() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [lessonStarter, setLessonStarter] = useState(false);
  const [loading, setLoading] = useState(true);
  // Accordion sections (Single-Expand: nur eine gleichzeitig offen)
  const [openSection, setOpenSection] = useState<string | null>('schedule');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  // Stundenplan
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);

  // Anzahl offene Todos pro Schüler (für Anzeige in der Liste)
  const [todoCounts, setTodoCounts] = useState<Record<number, number>>({});

  // Rechnungen
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const fetchData = async () => {
    try {
      const [studentsRes, schedulesRes, sessionsRes, invoiceRes] = await Promise.all([
        fetch('/api/students', { credentials: 'include' }),
        fetch('/api/lesson-schedules', { credentials: 'include' }),
        fetch('/api/lesson-sessions?all=1', { credentials: 'include' }),
        fetch('/api/invoices', { credentials: 'include' }),
      ]);

      if (studentsRes.status === 401) {
        router.push('/lehrer');
        return;
      }

      if (studentsRes.ok) setStudents(await studentsRes.json());
      if (schedulesRes.ok) setSchedules(await schedulesRes.json());
      if (sessionsRes.ok) {
        const sessionData = await sessionsRes.json();
        setSessions(sessionData);
      }
      if (invoiceRes.ok) {
        const rows: Invoice[] = await invoiceRes.json();
        setInvoices(
          rows.map((r) => ({
            ...r,
            lesson_date: typeof r.lesson_date === 'string' ? r.lesson_date.slice(0, 10) : String(r.lesson_date).slice(0, 10),
          }))
        );
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Lädt Todo-Counts für alle Schüler (für Badge in Schülerliste)
  const fetchTodoCounts = async () => {
    try {
      const counts: Record<number, number> = {};
      await Promise.all(
        students.map(async (s) => {
          const res = await fetch(`/api/students/${s.id}/todos`, { credentials: 'include' });
          if (res.ok) {
            const list: Todo[] = await res.json();
            counts[s.id] = list.length;
          }
        })
      );
      setTodoCounts(counts);
    } catch (err) {
      console.error('Todo counts fetch error:', err);
    }
  };

  useEffect(() => {
    if (students.length > 0) fetchTodoCounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students.length]);

  // Auf diesem Gerät hat evtl. vorher ein Schüler gelernt: Sumi trägt hier nichts
  useEffect(() => {
    setDeko(null);
  }, []);

  const handleLogout = async () => {
    setDeko(null);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/lehrer');
  };

  // Bereiche und Dialoge: State und Aktionen liegen jeweils in der eigenen Datei
  const rechnungen = useRechnungen(invoices, setInvoices);
  const neueRechnung = useNeueRechnung(rechnungen);
  const dateien = useDateien();
  const profil = useProfil({ schedules, fetchData, setTodoCounts });
  const stundeBearbeiten = useStundeBearbeiten(fetchData);
  const stundeHinzufuegen = useStundeHinzufuegen(fetchData);
  const neuerSchueler = useNeuerSchueler(fetchData);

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
      <div
        aria-hidden
        className="fixed inset-0 opacity-20 pointer-events-none z-0"
        style={{
          backgroundImage:
            'none',
          backgroundSize: '22px 22px',
        }}
      />

      <nav className="relative z-10 border-b border-[var(--line)] bg-white">
        <div className="max-w-5xl mx-auto px-4 h-12 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <LogoMark size={24} />
            <span className="text-base text-[var(--ink)]" style={{ fontFamily: 'var(--f-head)' }}>Lehrer</span>
          </span>
          <GlassIconHeaderButton onClick={handleLogout} label="Abmelden" tone="gold" icon={<Ico d={IC.logout} size={17} />} />
        </div>
      </nav>
      {lessonStarter && <LessonStarter students={students} onClose={() => setLessonStarter(false)} />}

      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 relative z-10">
        {/* Glass-Icon-Leiste wie bei den Schülern: kurze, einzeilige Beschriftungen */}
        <div className="mt-2 mb-6 grid grid-cols-4 justify-items-center gap-x-2 gap-y-5 max-w-[360px] mx-auto sm:max-w-none sm:flex sm:flex-wrap sm:items-start sm:justify-center sm:gap-6">
          {([
            ['schedule', IC.cal, 'Kalender', 'petrol', 'Kalender'],
            ['stunden', IC.clock, 'Stunden', 'hell', 'Gehaltene Stunden'],
            ['students', IC.users, 'Schüler', 'petrol', 'Schüler'],
            ['invoices', IC.receipt, 'Rechnungen', 'hell', 'Rechnungen'],
            ['tafel', IC.image, 'Tafel', 'petrol', 'Tafelbilder'],
            ['pfade', IC.route, 'Pfade', 'hell', 'Stunden durchklicken'],
            ['konten', IC.users, 'Konten', 'petrol', 'Lernpfade-Konten'],
          ] as const).map(([k, d, l, tone, title], i) => (
            <GlassIconButton
              key={k}
              icon={<Ico d={d} size={28} />}
              label={l}
              title={title}
              tone={tone}
              delay={i * 60}
              isActive={openSection === k}
              onClick={() => toggleSection(k)}
            />
          ))}
          <GlassIconButton icon={<Ico d={IC.play} size={26} />} label="Starten" title="Stunde starten" tone="petrol" delay={360} onClick={() => setLessonStarter(true)} />
        </div>

        {/* Content Area */}
        <div className="space-y-4">
          <AnimatePresence>
            {openSection === 'stunden' && (
              <motion.div
                key="stunden"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white border border-[var(--line)]"
              >
                <GehalteneStunden
                  students={students.map((s) => ({ id: Number(s.id), name: String(s.name) }))}
                  onOpenStudent={(id) => {
                    const st = students.find((x) => Number(x.id) === id);
                    if (st) void profil.openProfileModal(st);
                  }}
                />
              </motion.div>
            )}
            {openSection === 'pfade' && (
              <motion.div
                key="pfade"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white border border-[var(--line)]"
              >
                <PfadSimulation />
              </motion.div>
            )}
            {openSection === 'tafel' && (
              <motion.div
                key="tafel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white border border-[var(--line)]"
              >
                <TafelArchiv teacher />
              </motion.div>
            )}
            {openSection === 'konten' && (
              <motion.div
                key="konten"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white border border-[var(--line)]"
              >
                <LernpfadeKonten students={students.map((s) => ({ id: s.id, name: s.name }))} />
              </motion.div>
            )}
            {openSection === 'students' && (
              <SchuelerTab
                students={students}
                schedules={schedules}
                todoCounts={todoCounts}
                openProfileModal={profil.openProfileModal}
                onNewStudent={() => neuerSchueler.setNewStudentModal(true)}
              />
            )}
          </AnimatePresence>

          <KalenderTab
            open={openSection === 'schedule'}
            students={students}
            schedules={schedules}
            sessions={sessions}
            fetchData={fetchData}
            openSessionModal={stundeBearbeiten.openSessionModal}
            setExtraSessionModal={stundeHinzufuegen.setExtraSessionModal}
          />

          <AnimatePresence>
            {openSection === 'invoices' && (
              <RechnungenTab invoices={invoices} aktionen={rechnungen} openNewInvoiceModal={neueRechnung.openNewInvoiceModal} />
            )}
          </AnimatePresence>

        </div>
      </div>

      <ProfilModal ctl={profil} students={students} openFilesModal={dateien.openFilesModal} />
      <NeueRechnungModal ctl={neueRechnung} students={students} />
      <DateienModal ctl={dateien} />
      <StundeBearbeitenModal ctl={stundeBearbeiten} />
      <StundeHinzufuegenModal ctl={stundeHinzufuegen} students={students} />
      <NeuerSchuelerModal ctl={neuerSchueler} />
    </div>
  );
}
