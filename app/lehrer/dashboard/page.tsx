'use client';

import TafelArchiv from '@/app/components/TafelArchiv';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants, modalContentVariants, accordionContentVariants, rotateArrowVariants } from '@/app/lib/motionVariants';
import { GlassIconButton } from '@/app/components/GlassEffect';
import { LogoMark } from '@/app/components/Logo';
import { LessonStarter } from '@/app/components/LessonStarter';
import RichContent from '@/app/components/RichContent';
import { Loading } from '@/app/components/Logo';

interface Student {
  id: number;
  name: string;
  created_at: string;
}

interface Result {
  id: number;
  name: string;
  title: string;
  score: number;
  completed_at: string;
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

interface DetailQuestion {
  id: string;
  text: string;
  type: 'multiple' | 'true-false' | 'text';
  options?: Array<string | { letter: string; html: string }>;
  correctAnswer?: string | boolean;
  explanation?: string;
}

interface DetailResult {
  id: number;
  score: number;
  completed_at: string;
  student_name: string;
  quiz_title: string;
  questions: DetailQuestion[] | null;
  answers: Record<string, unknown> | null;
}

function formatAnswer(answer: unknown, type: string): string {
  if (answer === undefined || answer === null) return 'Keine Antwort';
  if (type === 'true-false') return answer ? 'Wahr' : 'Falsch';
  return String(answer);
}


function Ico({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const IC = {
  image: 'M4 5h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01',
  users: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.500V20M10 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM20 20v-1.500a3.500 3.500 0 0 0-2.500-3.300M15.500 4.700a3.500 3.500 0 0 1 0 6.600',
  cal: 'M5 5h14q1 0 1 1v13q0 1-1 1H5q-1 0-1-1V6q0-1 1-1ZM4 10h16M8 3v4m8-4v4',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6',
  play: 'M8 5v14l11-7Z',
  logout: 'M10 4H6q-1 0-1 1v14q0 1 1 1h4M15 8l4 4-4 4M19 12H9',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20a7 7 0 0 1 14 0',
  clip: 'M9 12l6-6a2.800 2.800 0 0 1 4 4l-9 9a4.500 4.500 0 0 1-6-6l10-10',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16ZM13 7l4 4',
  move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  close: 'M6 6l12 12M18 6 6 18',
};

export default function TeacherDashboard() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [lessonStarter, setLessonStarter] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [detailResult, setDetailResult] = useState<DetailResult | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pinModal, setPinModal] = useState<{ id: number; name: string } | null>(null);
  const [newPin, setNewPin] = useState('');
  const [pinSaving, setPinSaving] = useState(false);

  const [renameModal, setRenameModal] = useState<{ id: number; name: string } | null>(null);
  const [newName, setNewName] = useState('');
  const [nameSaving, setNameSaving] = useState(false);

  // Accordion sections (Single-Expand: nur eine gleichzeitig offen)
  const [openSection, setOpenSection] = useState<string | null>('schedule');
  const [quizSubTab, setQuizSubTab] = useState<'manage' | 'results'>('manage');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const isPastLesson = (dateStr: string, timeStr: string) => {
    try {
      const now = new Date();
      const lessonDate = new Date(dateStr + 'T' + timeStr + ':00');
      return lessonDate < now;
    } catch {
      return false;
    }
  };

  // Stundenplan
  const [schedules, setSchedules] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [scheduleModal, setScheduleModal] = useState<{ student: Student } | null>(null);
  const [schedDay, setSchedDay] = useState(1);
  const [schedTime, setSchedTime] = useState('15:00');
  const [schedDuration, setSchedDuration] = useState(60);
  const [schedSaving, setSchedSaving] = useState(false);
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

  const [extraSessionModal, setExtraSessionModal] = useState<{
    studentIds: number[]; date: string;
  } | null>(null);
  const [extraTime, setExtraTime] = useState('15:00');
  const [extraDuration, setExtraDuration] = useState('60');
  const [extraNotes, setExtraNotes] = useState('');
  const [extraTheme, setExtraTheme] = useState('');
  const [extraSaving, setExtraSaving] = useState(false);

  // Neuer Schüler Modal
  const [newStudentModal, setNewStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentPin, setNewStudentPin] = useState('');
  const [newStudentDay, setNewStudentDay] = useState(1);
  const [newStudentTime, setNewStudentTime] = useState('15:00');
  const [newStudentDuration, setNewStudentDuration] = useState(60);
  const [newStudentSaving, setNewStudentSaving] = useState(false);

  // Dateien-Modal
  const [filesModal, setFilesModal] = useState<{ id: number; name: string } | null>(null);
  const [studentFiles, setStudentFiles] = useState<StudentFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);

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

  // Profil-Modal: Vorbereitungs-Optionen
  const [profilePrepOptions, setProfilePrepOptions] = useState<Array<{ id: number; label: string; sort_order: number }>>([]);
  const [newPrepLabel, setNewPrepLabel] = useState('');
  const [prepOptionSaving, setPrepOptionSaving] = useState(false);
  const [editingPrepOption, setEditingPrepOption] = useState<{ id: number; label: string } | null>(null);

  // Anzahl offene Todos pro Schüler (für Anzeige in der Liste)
  const [todoCounts, setTodoCounts] = useState<Record<number, number>>({});

  // Completion tracking
  const [completedSessions, setCompletedSessions] = useState<Map<string, Set<string>>>(new Map());
  const [activityModal, setActivityModal] = useState<{ lessonKey: string; studentName: string } | null>(null);
  const [selectedActivities, setSelectedActivities] = useState<Set<string>>(new Set());

  // Rechnungen
  interface Invoice {
    id: number;
    invoice_number: string | null;
    student_id: number;
    student_name: string;
    lesson_session_id: number | null;
    lesson_date: string;
    hours: number | string;
    amount_cents: number;
    status_created: boolean;
    status_sent: boolean;
    status_paid: boolean;
    file_key: string | null;
    file_name: string | null;
  }
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [newInvoiceModal, setNewInvoiceModal] = useState<boolean>(false);
  const [newInvNumber, setNewInvNumber] = useState('');
  const [newInvStudentId, setNewInvStudentId] = useState<number | ''>('');
  const [newInvDate, setNewInvDate] = useState('');
  const [newInvHoursPreset, setNewInvHoursPreset] = useState<'1' | '1.5' | '2' | 'custom'>('1');
  const [newInvHoursCustom, setNewInvHoursCustom] = useState('1');
  const [newInvAmountEuro, setNewInvAmountEuro] = useState('');
  const [newInvAmountTouched, setNewInvAmountTouched] = useState(false);
  const [newInvFile, setNewInvFile] = useState<File | null>(null);
  const [newInvSaving, setNewInvSaving] = useState(false);
  // Stundensatz pro Schüler (nur für Vorschlag im Modal)
  const [hourlyRates, setHourlyRates] = useState<Record<number, number | null>>({});

  // Stundensatz im Profil-Modal
  const [profileHourlyRateEuro, setProfileHourlyRateEuro] = useState('');
  const [profileHourlyRateSaving, setProfileHourlyRateSaving] = useState(false);

  // Rechnungs-Stammdaten
  const [profileRecipientName, setProfileRecipientName] = useState('');
  const [profileRecipientAddress, setProfileRecipientAddress] = useState('');
  const [profileGrade, setProfileGrade] = useState('');
  const [profileBillingSaving, setProfileBillingSaving] = useState(false);

  const ACTIVITY_TYPES = [
    { id: 'homework', label: 'Rechnung', emoji: '📝' },
    { id: 'quiz', label: 'Quiz', emoji: '✏️' },
    { id: 'exercises-tests', label: 'Übungsblätter und Tests', emoji: '📋' },
    { id: 'rescheduled', label: 'Neue Stunde', emoji: '🔄' },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, resultsRes, schedulesRes, sessionsRes, quizzesRes, invoiceRes] = await Promise.all([
        fetch('/api/students', { credentials: 'include' }),
        fetch('/api/results/all', { credentials: 'include' }),
        fetch('/api/lesson-schedules', { credentials: 'include' }),
        fetch('/api/lesson-sessions?all=1', { credentials: 'include' }),
        fetch('/api/quizzes?all=1', { credentials: 'include' }),
        fetch('/api/invoices', { credentials: 'include' }),
      ]);

      if (studentsRes.status === 401) {
        router.push('/lehrer');
        return;
      }

      if (studentsRes.ok) setStudents(await studentsRes.json());
      if (resultsRes.ok) setResults(await resultsRes.json());
      if (schedulesRes.ok) setSchedules(await schedulesRes.json());
      if (sessionsRes.ok) {
        const sessionData = await sessionsRes.json();
        setSessions(sessionData);
      }
      if (quizzesRes.ok) setQuizzes(await quizzesRes.json());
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

  // Kalender: Alle Stunden mit Lessons pro Tag
  const getAllLessonsForDate = (dateStr: string) => {
    const pad = (n: number) => String(n).padStart(2, '0');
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

  // Kalender: 2 Wochen + 2 Extratage vorher, vertikal angeordnet
  const calendarGrid = (() => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const localDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days: { dateStr: string; label: string; dayNum: number; lessons: any[]; isToday: boolean; dow: number }[] = [];

    // Starte 2 Tage vorher, dann die nächsten 14 Tage
    for (let i = -2; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dateStr = localDateStr(d);
      const isToday = d.getTime() === today.getTime();
      const label = d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
      const lessons = getAllLessonsForDate(dateStr);
      const dow = d.getDay();

      days.push({
        dateStr,
        label,
        dayNum: d.getDate(),
        lessons,
        isToday,
        dow,
      });
    }

    return days;
  })();

  // Alte Struktur für Kompatibilität
  const calendarDays = (() => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const localDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const result: { dateStr: string; label: string; lessons: any[] }[] = [];

    for (let i = -2; i < 14; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      const dateStr = localDateStr(d);
      const label = d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit' });
      const lessons = getAllLessonsForDate(dateStr);
      result.push({ dateStr, label, lessons });
    }
    return result;
  })();

  const fetchResultDetail = async (resultId: number) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/results/${resultId}`, { credentials: 'include' });
      if (res.ok) setDetailResult(await res.json());
    } catch (err) {
      console.error('Detail fetch error:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteResult = async (resultId: number) => {
    if (!confirm('Quizergebnis wirklich löschen?')) return;
    try {
      const res = await fetch(`/api/results/${resultId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setDetailResult(null);
        fetchData();
      } else {
        alert('Fehler beim Löschen');
      }
    } catch {
      alert('Netzwerkfehler');
    }
  };

  const openFilesModal = async (student: Student) => {
    setFilesModal({ id: student.id, name: student.name });
    setPdfFile(null);
    setFilesLoading(true);
    try {
      const res = await fetch(`/api/students/${student.id}/files`, { credentials: 'include' });
      if (res.ok) setStudentFiles(await res.json());
    } catch (err) {
      console.error('Files fetch error:', err);
    } finally {
      setFilesLoading(false);
    }
  };

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile || !filesModal) return;
    setPdfUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', pdfFile);
      const res = await fetch(`/api/students/${filesModal.id}/files`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (res.ok) {
        setPdfFile(null);
        const updated = await fetch(`/api/students/${filesModal.id}/files`, { credentials: 'include' });
        if (updated.ok) setStudentFiles(await updated.json());
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || res.status));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setPdfUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: number) => {
    if (!filesModal) return;
    if (!confirm('Datei wirklich löschen?')) return;
    try {
      const res = await fetch(`/api/students/${filesModal.id}/files/${fileId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setStudentFiles((prev) => prev.filter((f) => f.id !== fileId));
      } else {
        alert('Fehler beim Löschen');
      }
    } catch {
      alert('Netzwerkfehler');
    }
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
    setNewPrepLabel('');
    setEditingPrepOption(null);
    setProfilePrepOptions([]);
    setProfileHourlyRateEuro('');
    setProfileLoading(true);
    try {
      const [todosRes, nlRes, prepRes, rateRes, billRes] = await Promise.all([
        fetch(`/api/students/${student.id}/todos`, { credentials: 'include' }),
        fetch(`/api/students/${student.id}/next-lesson`, { credentials: 'include' }),
        fetch(`/api/students/${student.id}/prep-options`, { credentials: 'include' }),
        fetch(`/api/students/${student.id}/hourly-rate`, { credentials: 'include' }),
        fetch(`/api/students/${student.id}/billing-info`, { credentials: 'include' }),
      ]);
      if (todosRes.ok) setStudentTodos(await todosRes.json());
      if (nlRes.ok) {
        const nl = await nlRes.json();
        if (nl.next_lesson) setProfileNextLesson(nl.next_lesson);
      }
      if (prepRes.ok) setProfilePrepOptions(await prepRes.json());
      if (rateRes.ok) {
        const data = await rateRes.json();
        const cents = data.hourly_rate_cents == null ? null : Number(data.hourly_rate_cents);
        setHourlyRates((prev) => ({ ...prev, [student.id]: cents }));
        setProfileHourlyRateEuro(cents == null ? '' : (cents / 100).toFixed(2).replace('.', ','));
      }
      if (billRes.ok) {
        const bi = await billRes.json();
        setProfileRecipientName(bi.recipient_name || '');
        setProfileRecipientAddress(bi.recipient_address || '');
        setProfileGrade(bi.grade || '');
      } else {
        setProfileRecipientName('');
        setProfileRecipientAddress('');
        setProfileGrade('');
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
        alert('Fehler beim Hinzufügen');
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
        alert(`PIN für "${profileModal.name}" erfolgreich geändert`);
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

  const handleAddPrepOption = async () => {
    if (!profileModal || !newPrepLabel.trim()) return;
    setPrepOptionSaving(true);
    try {
      const res = await fetch(`/api/students/${profileModal.id}/prep-options`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ label: newPrepLabel.trim() }),
      });
      if (res.ok) {
        const opt = await res.json();
        setProfilePrepOptions((prev) => [...prev, opt]);
        setNewPrepLabel('');
      } else {
        alert('Fehler beim Hinzufügen');
      }
    } catch { alert('Netzwerkfehler'); }
    finally { setPrepOptionSaving(false); }
  };

  const handleRenamePrepOption = async () => {
    if (!profileModal || !editingPrepOption || !editingPrepOption.label.trim()) return;
    try {
      const res = await fetch(`/api/students/${profileModal.id}/prep-options/${editingPrepOption.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ label: editingPrepOption.label.trim() }),
      });
      if (res.ok) {
        setProfilePrepOptions((prev) =>
          prev.map((o) => o.id === editingPrepOption.id ? { ...o, label: editingPrepOption.label.trim() } : o)
        );
        setEditingPrepOption(null);
      } else {
        alert('Fehler beim Umbenennen');
      }
    } catch { alert('Netzwerkfehler'); }
  };

  const handleDeletePrepOption = async (optionId: number) => {
    if (!profileModal) return;
    try {
      const res = await fetch(`/api/students/${profileModal.id}/prep-options/${optionId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setProfilePrepOptions((prev) => prev.filter((o) => o.id !== optionId));
      } else {
        alert('Fehler beim Löschen');
      }
    } catch { alert('Netzwerkfehler'); }
  };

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

  const handleSavePin = async () => {
    if (!pinModal || !newPin.trim()) return;
    setPinSaving(true);
    try {
      const res = await fetch(`/api/students/${pinModal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ pin: newPin.trim() }),
      });
      if (res.ok) {
        setPinModal(null);
        setNewPin('');
        alert(`PIN für "${pinModal.name}" erfolgreich geändert`);
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || 'Unbekannt'));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setPinSaving(false);
    }
  };

  const handleSaveSchedule = async () => {
    if (!scheduleModal) return;
    setSchedSaving(true);
    try {
      const res = await fetch('/api/lesson-schedules', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: scheduleModal.student.id, day_of_week: schedDay, start_time: schedTime, duration_minutes: schedDuration }),
      });
      if (res.ok) { setScheduleModal(null); fetchData(); }
      else { const d = await res.json(); alert('Fehler: ' + (d.error || res.status)); }
    } catch { alert('Netzwerkfehler'); }
    finally { setSchedSaving(false); }
  };

  const handleAddStudent = async () => {
    if (!newStudentName.trim() || !newStudentPin.trim()) {
      alert('Name und PIN erforderlich');
      return;
    }
    setNewStudentSaving(true);
    try {
      const res = await fetch('/api/students/create', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newStudentName, pin: newStudentPin }),
      });
      if (!res.ok) {
        const d = await res.json();
        alert('Fehler: ' + (d.error || res.status));
        setNewStudentSaving(false);
        return;
      }
      const student = await res.json();
      // Grundstunde anlegen, falls Tag > 0
      if (newStudentDay > 0) {
        await fetch('/api/lesson-schedules', {
          method: 'POST', credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ student_id: student.id, day_of_week: newStudentDay, start_time: newStudentTime, duration_minutes: newStudentDuration }),
        });
      }
      setNewStudentModal(false);
      setNewStudentName('');
      setNewStudentPin('');
      setNewStudentDay(1);
      setNewStudentTime('15:00');
      setNewStudentDuration(60);
      alert(`Schüler "${newStudentName}" hinzugefügt!`);
      fetchData();
    } catch { alert('Netzwerkfehler'); }
    finally { setNewStudentSaving(false); }
  };

  const handleDeleteSchedule = async (studentId: number) => {
    if (!confirm('Grundstunde für diesen Schüler löschen?')) return;
    await fetch(`/api/lesson-schedules/${studentId}`, { method: 'DELETE', credentials: 'include' });
    fetchData();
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

  const openSessionModal = (lesson: any) => {
    console.log('📋 Modal öffnen für Lektion:', {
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

    console.log('✅ Modal State gesetzt mit Zeit:', lesson.startTime || lesson.standardTime);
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

      console.log('📤 Session Update:', {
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
          console.log('✅ Session erfolgreich aktualisiert:', data);
          setSessionModal(null);
          fetchData();
        } else {
          const d = await res.json();
          console.error('❌ Fehler beim Aktualisieren:', d);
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
          console.log('✅ Neue Session erstellt:', data);
          setSessionModal(null);
          fetchData();
        } else {
          const d = await res.json();
          console.error('❌ Fehler beim Erstellen:', d);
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
        alert(`⚠ Fehler:\n${errors.join('\n')}`);
      }
    } catch (err) {
      alert('Netzwerkfehler: ' + String(err));
    } finally {
      setExtraSaving(false);
    }
  };

  const handleSaveName = async () => {
    if (!renameModal || !newName.trim()) return;
    setNameSaving(true);
    try {
      const res = await fetch(`/api/students/${renameModal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: newName.trim() }),
      });
      if (res.ok) {
        setRenameModal(null);
        setNewName('');
        fetchData();
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || 'Unbekannt'));
      }
    } catch {
      alert('Netzwerkfehler');
    } finally {
      setNameSaving(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !quizTitle) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', quizTitle);
      formData.append('studentIds', selectedStudents.join(','));

      const res = await fetch('/api/quizzes/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        setFile(null);
        setQuizTitle('');
        setSelectedStudents([]);
        alert('Quiz erfolgreich hochgeladen!');
        fetchData();
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || res.status));
      }
    } catch (err) {
      console.error('Upload error:', err);
      alert('Fehler beim Upload');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteQuiz = async (quizId: number, quizTitle: string) => {
    if (!confirm(`Quiz "${quizTitle}" wirklich löschen?`)) return;
    try {
      const res = await fetch(`/api/quizzes/${quizId}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        alert('Quiz gelöscht!');
        fetchData();
      } else {
        alert('Fehler beim Löschen');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Netzwerkfehler');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/lehrer');
  };

  // ── Rechnungen-Helfer ──────────────────────────────────────────────────────
  const refreshInvoices = async () => {
    const res = await fetch('/api/invoices', { credentials: 'include' });
    if (!res.ok) return;
    const rows: Invoice[] = await res.json();
    setInvoices(
      rows.map((r) => ({
        ...r,
        lesson_date: typeof r.lesson_date === 'string' ? r.lesson_date.slice(0, 10) : String(r.lesson_date).slice(0, 10),
      }))
    );
  };

  const patchInvoice = async (id: number, patch: Record<string, unknown>) => {
    const prev = invoices;
    setInvoices((inv) =>
      inv.map((r) =>
        r.id === id
          ? ({
              ...r,
              ...Object.fromEntries(
                Object.entries(patch).map(([k, v]) => {
                  // map snake_case patch to Invoice keys
                  if (k === 'invoice_number') return ['invoice_number', v as string | null];
                  if (k === 'lesson_date') return ['lesson_date', String(v).slice(0, 10)];
                  if (k === 'hours') return ['hours', Number(v)];
                  if (k === 'amount_cents') return ['amount_cents', Number(v)];
                  if (k === 'status_created') return ['status_created', !!v];
                  if (k === 'status_sent') return ['status_sent', !!v];
                  if (k === 'status_paid') return ['status_paid', !!v];
                  return [k, v];
                })
              ),
            } as Invoice)
          : r
      )
    );
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error('patch failed');
    } catch {
      setInvoices(prev);
    }
  };

  const handleInvoiceDelete = async (id: number) => {
    if (!confirm('Rechnung wirklich löschen?')) return;
    const prev = invoices;
    setInvoices((inv) => inv.filter((r) => r.id !== id));
    try {
      const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!res.ok) throw new Error('delete failed');
    } catch {
      setInvoices(prev);
      alert('Löschen fehlgeschlagen');
    }
  };

  const handleInvoiceFileUpload = async (id: number, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`/api/invoices/${id}/file`, {
      method: 'POST', credentials: 'include', body: fd,
    });
    if (res.ok) {
      const updated: Invoice = await res.json();
      setInvoices((inv) => inv.map((r) => (r.id === id ? { ...r, file_key: updated.file_key, file_name: updated.file_name } : r)));
    } else {
      alert('PDF-Upload fehlgeschlagen');
    }
  };

  const handleInvoiceFileDelete = async (id: number) => {
    if (!confirm('PDF entfernen?')) return;
    const res = await fetch(`/api/invoices/${id}/file`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setInvoices((inv) => inv.map((r) => (r.id === id ? { ...r, file_key: null, file_name: null } : r)));
    }
  };

  const openNewInvoiceModal = async () => {
    setNewInvNumber('');
    setNewInvStudentId('');
    setNewInvDate(new Date().toISOString().slice(0, 10));
    setNewInvHoursPreset('1');
    setNewInvHoursCustom('1');
    setNewInvAmountEuro('');
    setNewInvAmountTouched(false);
    setNewInvFile(null);
    setNewInvoiceModal(true);
    try {
      const res = await fetch('/api/invoices/next-number', { credentials: 'include' });
      if (res.ok) {
        const { next } = await res.json();
        setNewInvNumber(String(next));
      }
    } catch {}
  };

  const getStudentRate = async (studentId: number): Promise<number | null> => {
    if (studentId in hourlyRates) return hourlyRates[studentId];
    try {
      const res = await fetch(`/api/students/${studentId}/hourly-rate`, { credentials: 'include' });
      if (!res.ok) return null;
      const data = await res.json();
      const v = data.hourly_rate_cents == null ? null : Number(data.hourly_rate_cents);
      setHourlyRates((prev) => ({ ...prev, [studentId]: v }));
      return v;
    } catch {
      return null;
    }
  };

  const currentNewInvoiceHours = (): number => {
    if (newInvHoursPreset === 'custom') {
      const n = Number(newInvHoursCustom.replace(',', '.'));
      return Number.isFinite(n) && n > 0 ? n : 0;
    }
    return Number(newInvHoursPreset);
  };

  // Vorschlag für Betrag aktualisieren, wenn Schüler oder Stunden sich ändern
  useEffect(() => {
    if (newInvAmountTouched) return;
    if (!newInvoiceModal) return;
    if (newInvStudentId === '') return;
    const h = currentNewInvoiceHours();
    (async () => {
      const rate = await getStudentRate(Number(newInvStudentId));
      if (rate == null) return;
      const euro = ((rate * h) / 100).toFixed(2).replace('.', ',');
      setNewInvAmountEuro(euro);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newInvStudentId, newInvHoursPreset, newInvHoursCustom, newInvoiceModal]);

  const submitNewInvoice = async () => {
    if (newInvStudentId === '' || !newInvDate) {
      alert('Bitte Schüler und Datum angeben');
      return;
    }
    const hours = currentNewInvoiceHours();
    if (hours <= 0) { alert('Stundenzahl ungültig'); return; }
    const euroNum = Number(newInvAmountEuro.replace(',', '.'));
    if (!Number.isFinite(euroNum) || euroNum < 0) { alert('Betrag ungültig'); return; }
    const amountCents = Math.round(euroNum * 100);

    setNewInvSaving(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: Number(newInvStudentId),
          lesson_date: newInvDate,
          hours,
          amount_cents: amountCents,
          invoice_number: newInvNumber.trim() || null,
        }),
      });
      if (!res.ok) throw new Error('create failed');
      const created: Invoice = await res.json();
      if (newInvFile) {
        await handleInvoiceFileUpload(created.id, newInvFile);
      }
      await refreshInvoices();
      setNewInvoiceModal(false);
    } catch {
      alert('Rechnung konnte nicht erstellt werden');
    } finally {
      setNewInvSaving(false);
    }
  };

  const handleSaveBillingInfo = async () => {
    if (!profileModal) return;
    setProfileBillingSaving(true);
    try {
      const res = await fetch(`/api/students/${profileModal.id}/billing-info`, {
        method: 'PATCH', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient_name: profileRecipientName.trim() || null,
          recipient_address: profileRecipientAddress.trim() || null,
          grade: profileGrade.trim() || null,
        }),
      });
      if (!res.ok) throw new Error();
      alert('Rechnungs-Daten gespeichert');
    } catch {
      alert('Fehler beim Speichern');
    } finally {
      setProfileBillingSaving(false);
    }
  };

  const handleSaveHourlyRate = async () => {
    if (!profileModal) return;
    setProfileHourlyRateSaving(true);
    try {
      const euro = profileHourlyRateEuro.trim();
      let cents: number | null = null;
      if (euro !== '') {
        const n = Number(euro.replace(',', '.'));
        if (!Number.isFinite(n) || n < 0) { alert('Ungültiger Stundensatz'); return; }
        cents = Math.round(n * 100);
      }
      const res = await fetch(`/api/students/${profileModal.id}/hourly-rate`, {
        method: 'PATCH', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hourly_rate_cents: cents }),
      });
      if (!res.ok) throw new Error();
      setHourlyRates((prev) => ({ ...prev, [profileModal.id]: cents }));
      alert('Stundensatz gespeichert');
    } catch {
      alert('Fehler beim Speichern');
    } finally {
      setProfileHourlyRateSaving(false);
    }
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
          <button onClick={handleLogout} className="w-10 h-10 grid place-items-center rounded-full text-[var(--muted)] hover:text-[var(--ink)]" aria-label="Abmelden" title="Abmelden">
            <Ico d={IC.logout} />
          </button>
        </div>
      </nav>
      {lessonStarter && <LessonStarter students={students} onClose={() => setLessonStarter(false)} />}

      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 relative z-10">
        {/* Tab-Leiste: Bereiche links, Stunde starten rechts */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {([['schedule', IC.cal, 'Kalender'], ['students', IC.users, 'Schüler'], ['invoices', IC.receipt, 'Rechnungen'], ['tafel', IC.image, 'Tafelbilder']] as const).map(([k, d, l]) => (
              <button
                key={k}
                onClick={() => toggleSection(k)}
                aria-label={l}
                title={l}
                className={`h-11 px-3.5 rounded-xl border flex items-center gap-2 text-sm font-medium transition ${openSection === k ? 'bg-[var(--ink)] !text-white border-[var(--ink)] [&_svg]:!stroke-white' : 'bg-white text-[var(--ink)] border-[var(--line)]'}`}
                style={openSection === k ? { color: '#fff' } : undefined}
              >
                <Ico d={d} />
                <span className="hidden sm:inline">{l}</span>
              </button>
            ))}
          </div>
          <button
            onClick={() => setLessonStarter(true)}
            aria-label="Stunde starten"
            title="Stunde starten"
            className="okto-dark h-11 px-4 rounded-xl flex items-center gap-2 text-sm font-medium [&_svg]:!stroke-white"
            style={{ color: '#fff' }}
          >
            <Ico d={IC.play} size={18} />
            <span className="hidden sm:inline">Stunde starten</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="space-y-4">
          <AnimatePresence>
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
            {openSection === 'students' && (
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
                    const sc = schedules.find((x: any) => x.student_id === s.id);
                    const DAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
                    const openTodos = todoCounts[s.id] || 0;
                    const ib = 'w-10 h-10 grid place-items-center rounded-lg border border-[var(--line)] text-[var(--ink)] bg-white hover:border-[var(--ink)]';
                    return (
                      <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl border border-[var(--line)] bg-[var(--soft)]">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[var(--ink)] truncate flex items-center gap-2">
                            {s.name}
                            {openTodos > 0 && <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--err)] text-white">{openTodos}</span>}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {sc ? `${DAYS[sc.day_of_week]} · ${sc.start_time} · ${sc.duration_minutes} min` : 'Keine Grundstunde'}
                          </p>
                        </div>
                        <button onClick={() => openProfileModal(s)} className={ib} aria-label="Profil" title="Profil"><Ico d={IC.user} /></button>
                        <button onClick={() => openFilesModal(s)} className={ib} aria-label="Dateien" title="Dateien"><Ico d={IC.clip} /></button>
                        <button onClick={() => handleDeleteStudent(s.id, s.name)} className={`${ib} !text-[var(--err)]`} aria-label="Löschen" title="Löschen"><Ico d={IC.trash} /></button>
                      </div>
                    );
                  })}
                  <button
                    onClick={() => setNewStudentModal(true)}
                    className="w-full h-11 rounded-xl border border-dashed border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] flex items-center justify-center gap-2 text-sm"
                  >
                    <Ico d={IC.plus} size={18} /> Schüler
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {openSection === 'schedule' && (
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

          <AnimatePresence>
            {openSection === 'invoices' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: 'hidden', background: 'var(--okto-panel)' }}
                className="rounded-2xl shadow-2xl p-6"
              >
                <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                  <div>
                    <h2 className="text-xl text-[var(--ink)]">Rechnungen</h2>
                  </div>
                  <button
                    onClick={openNewInvoiceModal}
                    className="bg-white text-[#032e65] px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
                  >
                    + Rechnung
                  </button>
                </div>

                {invoices.length === 0 ? (
                  <p className="text-center text-white/60 py-6 rounded-xl bg-white/5 border border-white/10">
                    Keine Rechnungen
                  </p>
                ) : (
                  <div className="space-y-2">
                    {invoices.map((inv) => {
                      const dateObj = new Date(inv.lesson_date + 'T00:00:00');
                      const dateLabel = isNaN(dateObj.valueOf())
                        ? inv.lesson_date
                        : dateObj.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
                      const allDone = inv.status_created && inv.status_sent && inv.status_paid;
                      const hoursNum = Number(inv.hours);
                      const hoursLabel = Number.isFinite(hoursNum)
                        ? (hoursNum % 1 === 0 ? String(hoursNum) : hoursNum.toFixed(2).replace('.', ',').replace(/,?0+$/, ''))
                        : String(inv.hours);
                      const amountEuro = (inv.amount_cents / 100).toFixed(2).replace('.', ',');
                      return (
                        <div
                          key={inv.id}
                          className={`rounded-xl p-4 border-2 transition-colors ${
                            allDone
                              ? 'bg-green-500/25 border-green-400/60'
                              : 'bg-white/10 border-white/25'
                          }`}
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                            {/* Linke Spalte: Nummer + Löschen */}
                            <div className="flex items-center gap-2 lg:w-40 lg:flex-shrink-0">
                              <input
                                type="text"
                                defaultValue={inv.invoice_number || ''}
                                onBlur={(e) => {
                                  const val = e.target.value.trim();
                                  if ((val || null) !== (inv.invoice_number || null)) {
                                    patchInvoice(inv.id, { invoice_number: val || null });
                                  }
                                }}
                                placeholder="Nr."
                                className="w-24 px-2 py-1.5 rounded-lg text-sm bg-white/20 border border-white/40 text-white placeholder-white/50 focus:outline-none focus:border-white/80"
                              />
                              <button
                                onClick={() => handleInvoiceDelete(inv.id)}
                                className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 hover:bg-red-500/70 text-white transition"
                                title="Rechnung löschen"
                              >
                                🗑
                              </button>
                            </div>

                            {/* Mitte: Schüler + Datum + Stunden + Betrag */}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-white">{inv.student_name}</p>
                              <p className="text-sm text-white/80">
                                {dateLabel} · {hoursLabel} h · {amountEuro} €
                              </p>
                            </div>

                            {/* PDF */}
                            <div className="flex items-center gap-2">
                              {inv.file_key ? (
                                <>
                                  <a
                                    href={inv.file_key}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition"
                                    title={inv.file_name || 'PDF öffnen'}
                                  >
                                    📎 PDF
                                  </a>
                                  <button
                                    onClick={() => handleInvoiceFileDelete(inv.id)}
                                    className="w-7 h-7 flex items-center justify-center rounded bg-white/15 hover:bg-red-500/60 text-white text-xs transition"
                                    title="PDF entfernen"
                                  >
                                    ×
                                  </button>
                                </>
                              ) : (
                                <label className="text-sm px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer transition">
                                  📎 PDF hochladen
                                  <input
                                    type="file"
                                    accept=".pdf"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleInvoiceFileUpload(inv.id, f);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                              )}
                            </div>

                            {/* Status-Chips */}
                            <div className="flex gap-2 flex-wrap items-center">
                              {([
                                { field: 'status_created' as const, label: 'Erstellt' },
                                { field: 'status_sent' as const, label: 'Geschickt' },
                                { field: 'status_paid' as const, label: 'Bezahlt' },
                              ]).map(({ field, label }) => {
                                const checked = inv[field];
                                return (
                                  <button
                                    key={field}
                                    onClick={() => patchInvoice(inv.id, { [field]: !checked })}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition ${
                                      checked
                                        ? 'bg-green-500 border-green-400 text-white'
                                        : 'bg-white/15 border-white/30 text-white/80 hover:bg-white/25'
                                    }`}
                                  >
                                    <span className={`w-4 h-4 rounded border flex items-center justify-center text-xs flex-shrink-0 ${
                                      checked ? 'bg-white border-white text-green-700' : 'border-white/50'
                                    }`}>
                                      {checked ? '✓' : ''}
                                    </span>
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Alte Zeilen-View (optional für Referenz) */}
          <AnimatePresence>
            {openSection === 'schedule' && false && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: "hidden", background: 'var(--okto-panel)' }}
                className="rounded-2xl shadow-2xl p-6"
              >
              <h2 className="text-2xl font-bold mb-6 text-[#032e65]">📅 Stundenplan – nächste 2 Wochen (Zeilen-Ansicht)</h2>
        {calendarDays.length === 0 ? (
          <p className="text-gray-500 text-sm">Noch keine Grundstunden eingetragen. Klicke bei einem Schüler auf <strong>⏰ Stunde</strong>.</p>
        ) : (
          <div className="space-y-4">
            {calendarDays.map(({ dateStr, label, lessons }) => (
              <div key={dateStr}>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">{label}</p>
                {lessons.length === 0 ? (
                  <div className="p-3 rounded-lg border border-red-300 bg-red-50">
                    <p className="text-sm text-red-600 font-medium">Keine Termine</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {lessons.sort((a, b) => a.startTime.localeCompare(b.startTime)).map((lesson: any) => {
                      const lessonKey = `${dateStr}-${lesson.studentId}`;
                      const selectedActivity = completedSessions.get(lessonKey);
                      const activityCount = selectedActivity?.size || 0;
                      const isFullyCompleted = activityCount === ACTIVITY_TYPES.length;
                      const isPartiallyCompleted = activityCount > 0 && activityCount < ACTIVITY_TYPES.length;
                      const isPast = isPastLesson(dateStr, lesson.startTime);

                      return (
                        <div key={lessonKey} className="space-y-2">
                          <div
                            className={`flex items-center justify-between p-3 rounded-lg border ${
                              isFullyCompleted
                                ? 'bg-green-50 border-green-300'
                                : isPartiallyCompleted
                                ? 'bg-orange-50 border-orange-300'
                                : 'bg-red-50 border-red-300'
                            }`}
                          >
                            <div>
                              <p className={`font-semibold text-sm ${
                                isFullyCompleted ? 'text-green-700' : isPartiallyCompleted ? 'text-orange-700' : 'text-gray-800'
                              }`}>
                                {isFullyCompleted && '✓ '}{lesson.studentName}
                              </p>
                              <p className={`text-sm ${
                                isFullyCompleted ? 'text-green-600 font-medium' : isPartiallyCompleted ? 'text-orange-600 font-medium' : 'text-red-600 font-medium'
                              }`}>
                                {lesson.startTime} Uhr · {lesson.durationMinutes} Min.
                                {lesson.isChanged && <span className="ml-1 text-xs">(Standard: {lesson.standardTime})</span>}
                              </p>
                              {lesson.notes && (
                                <p className="text-xs text-gray-600 mt-0.5 italic">📝 {lesson.notes.slice(0, 60)}{lesson.notes.length > 60 ? '…' : ''}</p>
                              )}
                            </div>
                            <div className="flex gap-2 flex-shrink-0 ml-3">
                              <button
                                onClick={() => openSessionModal(lesson)}
                                className="text-xs bg-[#032e65] text-white px-3 py-1.5 rounded-lg hover:bg-[#021d40] transition"
                              >
                                ✏️ Bearbeiten
                              </button>
                              <button
                                onClick={() => {
                                  setActivityModal({ lessonKey, studentName: lesson.studentName });
                                  setSelectedActivities(new Set(completedSessions.get(lessonKey) || []));
                                }}
                                className={`text-xs px-3 py-1.5 rounded-lg transition font-medium ${
                                  isFullyCompleted
                                    ? 'bg-green-500 text-white hover:bg-green-600'
                                    : isPartiallyCompleted
                                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                                    : 'bg-red-500 text-white hover:bg-red-600'
                                }`}
                              >
                                {isFullyCompleted ? '✓ Erledigt' : `${activityCount}/${ACTIVITY_TYPES.length}`}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="mt-3">
                  <button
                    onClick={() => setExtraSessionModal({ studentIds: [], date: dateStr })}
                    className="w-full text-xs bg-indigo-100 text-indigo-700 px-3 py-2 rounded-lg border border-indigo-300 hover:bg-indigo-200 transition font-medium"
                  >
                    ➕ Stunde hinzufügen
                  </button>
                </div>
              </div>
            ))}
              </div>
            )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Profil-Modal (To-Dos + Anki) */}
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
              className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              style={{ background: 'var(--okto-panel)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-2xl">📋</span> {profileModal.name}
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
                  <>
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
                            onKeyDown={(e) => e.key === 'Enter' && handleProfileSaveName()}
                            className="dark-bg-input flex-1 px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                          />
                          <button
                            onClick={handleProfileSaveName}
                            disabled={profileNameSaving || !profileNewName.trim()}
                            className="bg-white text-[#032e65] px-3 py-2 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 transition text-sm"
                          >
                            {profileNameSaving ? '...' : '💾'}
                          </button>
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
                            placeholder="Neuer PIN"
                            className="dark-bg-input flex-1 px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                          />
                          <button
                            onClick={handleProfileSavePin}
                            disabled={profilePinSaving || !profileNewPin.trim()}
                            className="bg-white text-[#032e65] px-3 py-2 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 transition text-sm"
                          >
                            {profilePinSaving ? '...' : '💾'}
                          </button>
                        </div>
                      </div>

                      {/* Grundstunde */}
                      <div>
                        <label className="block text-xs text-white/80 mb-1">
                          ⏰ Grundstunde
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
                          <button
                            onClick={handleProfileSaveSchedule}
                            disabled={profileSchedSaving}
                            className="bg-white text-[#032e65] px-3 py-2 rounded-lg font-medium hover:bg-gray-100 disabled:opacity-50 transition text-sm"
                          >
                            {profileSchedSaving ? '...' : '💾'}
                          </button>
                          {profileSchedule && (
                            <button
                              onClick={handleProfileDeleteSchedule}
                              className="bg-red-500/30 text-white px-3 py-2 rounded-lg hover:bg-red-500/50 transition text-sm"
                              title="Grundstunde löschen"
                            >
                              🗑
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-white/30 mb-6" />

                    {/* Vorbereitungs-Optionen verwalten */}
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-3">✓ Vorbereitungs-Aufgaben</h3>
                      {profilePrepOptions.length === 0 && (
                        <p className="text-xs text-white/50 mb-2 italic">Keine eigenen Optionen – Standard wird angezeigt (Arbeitsblätter, Materialien).</p>
                      )}
                      <div className="space-y-1 mb-3">
                        {profilePrepOptions.map((opt) => (
                          <div key={opt.id} className="flex items-center gap-2">
                            {editingPrepOption?.id === opt.id ? (
                              <>
                                <input
                                  type="text"
                                  value={editingPrepOption.label}
                                  onChange={(e) => setEditingPrepOption({ id: opt.id, label: e.target.value })}
                                  onKeyDown={(e) => e.key === 'Enter' && handleRenamePrepOption()}
                                  className="dark-bg-input flex-1 px-2 py-1 bg-white/15 border border-white/40 rounded text-white text-sm focus:outline-none"
                                  autoFocus
                                />
                                <button onClick={handleRenamePrepOption} className="text-green-300 hover:text-green-100 text-sm px-1">✓</button>
                                <button onClick={() => setEditingPrepOption(null)} className="text-white/50 hover:text-white text-sm px-1">✕</button>
                              </>
                            ) : (
                              <>
                                <span className="text-sm text-white flex-1">{opt.label}</span>
                                <button
                                  onClick={() => setEditingPrepOption({ id: opt.id, label: opt.label })}
                                  className="text-white/50 hover:text-white text-xs px-1"
                                  title="Umbenennen"
                                >✏</button>
                                <button
                                  onClick={() => handleDeletePrepOption(opt.id)}
                                  className="text-red-400/70 hover:text-red-300 text-xs px-1"
                                  title="Löschen"
                                >🗑</button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newPrepLabel}
                          onChange={(e) => setNewPrepLabel(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddPrepOption()}
                          placeholder="Neue Aufgabe hinzufügen..."
                          className="dark-bg-input flex-1 px-3 py-1.5 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/60 text-sm"
                        />
                        <button
                          onClick={handleAddPrepOption}
                          disabled={prepOptionSaving || !newPrepLabel.trim()}
                          className="bg-white text-[#032e65] px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 transition"
                        >
                          {prepOptionSaving ? '...' : '+ Hinzufügen'}
                        </button>
                      </div>
                    </div>

                    {/* Nächste Stunde + Vorbereitungs-Status */}
                    {profileNextLesson && (
                      <div
                        className={`rounded-xl p-4 mb-6 border-l-4 ${profileNextLesson.is_changed ? 'border-red-300' : 'border-white/50'} bg-white/10`}
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide text-white/80 mb-1">📅 Nächste Stunde</p>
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
                          <p className="text-sm text-white/90 mt-2"><span className="font-semibold">🎓 </span>{profileNextLesson.theme}</p>
                        )}
                        <div className="mt-3 pt-3 border-t border-white/30">
                          <p className="text-xs font-semibold text-white/80 mb-2">Vorbereitung des Schülers:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {(profilePrepOptions.length > 0
                              ? profilePrepOptions.map((o) => ({ key: String(o.id), label: o.label }))
                              : [
                                                                    { key: 'worksheets', label: 'Arbeitsblätter' },
                                  { key: 'prepare', label: 'Materialien' },
                                ]
                            ).map((t) => {
                              const done = !!profileNextLesson.completed_tasks?.[t.key];
                              return (
                                <span
                                  key={t.key}
                                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                                    done
                                      ? 'bg-green-500/80 text-white'
                                      : 'bg-white/15 text-white/50'
                                  }`}
                                >
                                  {done ? '✅' : '⬜'} {t.label}
                                </span>
                              );
                            })}
                          </div>
                        </div>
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
                                🗑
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

                    {/* Rechnungs-Stammdaten */}
                    <div className="pt-5 border-t border-white/30">
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-3 flex items-center gap-2">
                        <span className="text-lg">📇</span> Rechnungs-Stammdaten
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-white/80 mb-1">Empfänger</label>
                          <input
                            type="text"
                            value={profileRecipientName}
                            onChange={(e) => setProfileRecipientName(e.target.value)}
                            placeholder="Frau Mustermann"
                            className="dark-bg-input w-full px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-white/80 mb-1">Adresse</label>
                          <textarea
                            value={profileRecipientAddress}
                            onChange={(e) => setProfileRecipientAddress(e.target.value)}
                            placeholder="Straße, PLZ Ort"
                            rows={2}
                            className="dark-bg-input w-full px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60 resize-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-white/80 mb-1">Klasse</label>
                          <input
                            type="text"
                            value={profileGrade}
                            onChange={(e) => setProfileGrade(e.target.value)}
                            placeholder="z. B. Kl. 10"
                            className="dark-bg-input w-full px-3 py-2 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                          />
                        </div>
                        <button
                          onClick={handleSaveBillingInfo}
                          disabled={profileBillingSaving}
                          className="w-full bg-white text-[#032e65] py-2 rounded-lg font-semibold hover:bg-gray-100 disabled:opacity-50 transition"
                        >
                          {profileBillingSaving ? 'Speichert…' : '💾 Rechnungs-Daten speichern'}
                        </button>
                      </div>
                    </div>

                    {/* Stundensatz */}
                    <div className="pt-5 border-t border-white/30">
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-3 flex items-center gap-2">
                        <span className="text-lg">💶</span> Stundensatz
                      </h3>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={profileHourlyRateEuro}
                            onChange={(e) => setProfileHourlyRateEuro(e.target.value)}
                            placeholder="z. B. 25,00"
                            className="dark-bg-input w-full px-3 py-2 pr-12 bg-white/15 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/60"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 text-sm">€/h</span>
                        </div>
                        <button
                          onClick={handleSaveHourlyRate}
                          disabled={profileHourlyRateSaving}
                          className="bg-white text-[#032e65] px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 disabled:opacity-50 transition"
                        >
                          {profileHourlyRateSaving ? '...' : '💾'}
                        </button>
                      </div>
                      <p className="text-xs text-white/60 mt-1">Wird in Rechnungen als Vorschlag für den Betrag verwendet.</p>
                    </div>

                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Neue-Rechnung-Modal */}
      <AnimatePresence>
        {newInvoiceModal && (
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => !newInvSaving && setNewInvoiceModal(false)}
          >
            <motion.div
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-bold text-[#032e65]">🧾 Neue Rechnung</h2>
                  <button onClick={() => !newInvSaving && setNewInvoiceModal(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Rechnungsnummer</label>
                    <input
                      type="text"
                      value={newInvNumber}
                      onChange={(e) => setNewInvNumber(e.target.value)}
                      placeholder="z. B. 76"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Schüler</label>
                    <select
                      value={newInvStudentId === '' ? '' : String(newInvStudentId)}
                      onChange={(e) => {
                        const v = e.target.value;
                        setNewInvStudentId(v === '' ? '' : Number(v));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#032e65]"
                    >
                      <option value="">— auswählen —</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Datum</label>
                    <input
                      type="date"
                      value={newInvDate}
                      onChange={(e) => setNewInvDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Stunden</label>
                    <div className="flex gap-2 flex-wrap">
                      {(['1', '1.5', '2', 'custom'] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNewInvHoursPreset(p)}
                          className={`px-3 py-1.5 rounded-lg border text-sm transition ${
                            newInvHoursPreset === p
                              ? 'bg-[#032e65] text-white border-[#032e65]'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-[#032e65]'
                          }`}
                        >
                          {p === 'custom' ? 'anders…' : `${p.replace('.', ',')} h`}
                        </button>
                      ))}
                    </div>
                    {newInvHoursPreset === 'custom' && (
                      <input
                        type="text"
                        inputMode="decimal"
                        value={newInvHoursCustom}
                        onChange={(e) => setNewInvHoursCustom(e.target.value)}
                        placeholder="z. B. 1,25"
                        className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Betrag (€)</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={newInvAmountEuro}
                      onChange={(e) => { setNewInvAmountEuro(e.target.value); setNewInvAmountTouched(true); }}
                      placeholder="z. B. 25,00"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#032e65]"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Vorschlag aus Stundensatz × Stunden, überschreibbar.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">PDF (optional)</label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setNewInvFile(e.target.files?.[0] || null)}
                      className="w-full text-sm"
                    />
                    {newInvFile && <p className="text-xs text-gray-500 mt-1">📎 {newInvFile.name}</p>}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setNewInvoiceModal(false)}
                      disabled={newInvSaving}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                      Abbrechen
                    </button>
                    <button
                      onClick={submitNewInvoice}
                      disabled={newInvSaving}
                      className="flex-1 bg-[#032e65] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#021d40] disabled:opacity-50 transition"
                    >
                      {newInvSaving ? 'Speichert…' : 'Anlegen'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dateien-Modal */}
      <AnimatePresence>
        {filesModal && (
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setFilesModal(null)}
          >
            <motion.div
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold text-[#032e65]">
                  📎 Dateien für {filesModal.name}
                </h2>
                <button onClick={() => setFilesModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
              </div>

              {/* Upload-Formular */}
              <form onSubmit={handlePdfUpload} className="flex gap-2 mb-6">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-lg"
                  required
                />
                <button
                  type="submit"
                  disabled={pdfUploading || !pdfFile}
                  className="bg-[#032e65] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#021d40] disabled:opacity-50 whitespace-nowrap"
                >
                  {pdfUploading ? '...' : 'PDF hochladen'}
                </button>
              </form>

              {/* Dateiliste */}
              {filesLoading ? (
                <Loading size={44} />
              ) : studentFiles.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">Noch keine Dateien hinterlegt</p>
              ) : (
                <div className="space-y-2">
                  {studentFiles.map((f) => (
                    <div key={f.id} className="p-3 bg-[#eef3fb] rounded-lg border border-[#dce8f7]">
                      <div className="flex items-start gap-3">
                        <span className="text-red-500 text-lg flex-shrink-0 mt-0.5">📄</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 break-words">
                            {f.display_name || f.filename}
                          </p>
                          {f.note && (
                            <p className="text-xs text-gray-500 mt-0.5 break-words">{f.note}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                              f.uploaded_by === 'teacher'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {f.uploaded_by === 'teacher' ? '🎓 Lehrer' : '👤 Schüler'}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(f.uploaded_at).toLocaleDateString('de-DE')}
                            </span>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${f.seen ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'}`}
                            >
                              {f.seen ? '👁 Gesehen' : '👁 –'}
                            </span>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${f.completed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}
                            >
                              {f.completed ? '✓ Erledigt' : '✓ –'}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 flex-shrink-0">
                          <a
                            href={`/api/files/${f.id}/download`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-700 text-sm"
                            title="Öffnen / Herunterladen"
                          >
                            📥
                          </a>
                          <button
                            onClick={() => handleDeleteFile(f.id)}
                            className="text-red-400 hover:text-red-600 text-sm"
                            title="Löschen"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Name-bearbeiten-Modal */}
      <AnimatePresence>
        {renameModal && (
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setRenameModal(null)}
          >
            <motion.div
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Name bearbeiten</h2>
              <button onClick={() => setRenameModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Neuer Name für <span className="font-semibold">{renameModal.name}</span>
            </p>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              placeholder="Neuer Name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setRenameModal(null)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Abbrechen
              </button>
              <button
                onClick={handleSaveName}
                disabled={!newName.trim() || nameSaving}
                className="flex-1 bg-amber-500 text-white py-2 rounded-lg hover:bg-amber-600 disabled:opacity-50"
              >
                {nameSaving ? 'Speichert...' : 'Speichern'}
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grundstunde-Modal */}
      <AnimatePresence>
        {scheduleModal && (
          <motion.div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" variants={modalVariants} initial="hidden" animate="visible" exit="exit" onClick={() => setScheduleModal(null)}>
            <motion.div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6" variants={modalContentVariants} initial="hidden" animate="visible" exit="exit" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">⏰ Grundstunde – {scheduleModal.student.name}</h2>
              <button onClick={() => setScheduleModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
            </div>
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wochentag</label>
                <select value={schedDay} onChange={(e) => setSchedDay(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                  {['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'].map((d, i) => (
                    <option key={i} value={i}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Uhrzeit</label>
                <input type="time" value={schedTime} onChange={(e) => setSchedTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dauer (Minuten)</label>
                <input type="number" min={15} max={240} step={5} value={schedDuration} onChange={(e) => setSchedDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
            </div>
            <div className="flex gap-3">
              {schedules.find((x: any) => x.student_id === scheduleModal.student.id) && (
                <button onClick={() => { handleDeleteSchedule(scheduleModal.student.id); setScheduleModal(null); }}
                  className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 text-sm">
                  Löschen
                </button>
              )}
              <button onClick={() => setScheduleModal(null)} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300">Abbrechen</button>
              <button onClick={handleSaveSchedule} disabled={schedSaving}
                className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50">
                {schedSaving ? 'Speichert...' : 'Speichern'}
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Session-bearbeiten-Modal */}
      <AnimatePresence>
        {sessionModal && (
          <motion.div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" variants={modalVariants} initial="hidden" animate="visible" exit="exit" onClick={() => setSessionModal(null)}>
            <motion.div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" variants={modalContentVariants} initial="hidden" animate="visible" exit="exit" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex justify-between items-center mb-1">
                <h2 className="text-lg font-bold text-gray-800">✏️ Stunde bearbeiten</h2>
                <button onClick={() => setSessionModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
              </div>
              <p className="text-sm text-gray-500">
                {sessionModal.studentName}
              </p>
            </div>

            <div className="p-6 space-y-4">
              {/* Datums-Kalender – flexibles Fenster für vergangene & zukünftige Stunden */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">📅 Datum wählen</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">📚 Thema / Kapitel</label>
                <input type="text" value={sessTheme} onChange={(e) => setSessTheme(e.target.value)}
                  placeholder="z.B. Pythagoras, Quadratische Gleichungen"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
              </div>

              {/* Notizen */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">📝 Notizen / Aufgaben für den Schüler</label>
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
                🗑 Grundstunde löschen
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

      {/* Activity Modal */}
      <AnimatePresence>
        {activityModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setActivityModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Stunde erledigt</h2>
              <button onClick={() => setActivityModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              Was wurde in der Stunde mit <span className="font-semibold">{activityModal.studentName}</span> erledigt?
            </p>

            <div className="space-y-2 mb-6">
              {ACTIVITY_TYPES.map(activity => {
                const isSelected = selectedActivities.has(activity.id);
                return (
                  <button
                    key={activity.id}
                    onClick={() => {
                      const newSet = new Set(selectedActivities);
                      if (isSelected) {
                        newSet.delete(activity.id);
                      } else {
                        newSet.add(activity.id);
                      }
                      setSelectedActivities(newSet);
                    }}
                    className={`w-full p-3 rounded-lg border-2 transition text-left font-medium ${
                      isSelected
                        ? 'border-green-500 bg-green-50 text-green-800'
                        : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400'
                    }`}
                  >
                    <span className="text-lg mr-2">{activity.emoji}</span>
                    {activity.label}
                    {isSelected && <span className="ml-2 float-right">✓</span>}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setActivityModal(null)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 font-medium"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  if (activityModal) {
                    const newMap = new Map(completedSessions);
                    if (selectedActivities.size > 0) {
                      newMap.set(activityModal.lessonKey, selectedActivities);
                    } else {
                      newMap.delete(activityModal.lessonKey);
                    }
                    setCompletedSessions(newMap);
                  }
                  setActivityModal(null);
                }}
                className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-medium"
              >
                Bestätigen
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PIN-Modal */}
      <AnimatePresence>
        {pinModal && (
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setPinModal(null)}
          >
            <motion.div
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800">PIN ändern</h2>
                <button onClick={() => setPinModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Neue PIN für <span className="font-semibold">{pinModal.name}</span>
              </p>
              <input
                type="text"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Neue PIN eingeben"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65] mb-4"
                autoFocus
              />
              <p className="text-xs text-gray-400 mb-4">
                PINs sind verschlüsselt gespeichert — die alte PIN kann nicht eingesehen werden.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setPinModal(null)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleSavePin}
                  disabled={!newPin.trim() || pinSaving}
                  className="flex-1 bg-[#032e65] text-white py-2 rounded-lg hover:bg-[#021d40] disabled:opacity-50"
                >
                  {pinSaving ? 'Speichert...' : 'Speichern'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Extrastunde hinzufügen Modal */}
      <AnimatePresence>
        {extraSessionModal && (
          <motion.div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" variants={modalVariants} initial="hidden" animate="visible" exit="exit" onClick={() => setExtraSessionModal(null)}>
            <motion.div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" variants={modalContentVariants} initial="hidden" animate="visible" exit="exit" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex justify-between items-center mb-1">
                <h2 className="text-lg font-bold text-gray-800">➕ Stunde hinzufügen</h2>
                <button onClick={() => setExtraSessionModal(null)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Schüler-Auswahl (Multi-Select) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">👤 Schüler (mehrfach wählbar)</label>
                <div className="space-y-2 border border-gray-300 rounded-lg p-3 max-h-40 overflow-y-auto">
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
                <label className="block text-sm font-medium text-gray-700 mb-2">📅 Datum</label>
                <p className="text-sm text-gray-600 font-medium">{new Date(extraSessionModal.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
              </div>

              {/* Uhrzeit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">🕐 Uhrzeit</label>
                <input type="time" value={extraTime} onChange={(e) => setExtraTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
              </div>

              {/* Dauer */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">⏱️ Dauer in Min.</label>
                <input type="number" min={15} max={240} step={5} value={extraDuration} onChange={(e) => setExtraDuration(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
              </div>

              {/* Thema */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">📚 Thema / Kapitel (optional)</label>
                <input type="text" value={extraTheme} onChange={(e) => setExtraTheme(e.target.value)}
                  placeholder="z.B. Quadratische Gleichungen"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]" />
              </div>

              {/* Notizen */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">📝 Notizen / Grund</label>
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

      {/* Detail-Modal */}
      <AnimatePresence>
        {(detailLoading || detailResult) && (
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setDetailResult(null)}
          >
            <motion.div
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {detailLoading ? (
                <Loading size={48} label="Details werden geladen …" />
              ) : detailResult && (
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">{detailResult.quiz_title}</h2>
                      <p className="text-gray-500 text-sm">{detailResult.student_name}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDeleteResult(detailResult.id)}
                        className="text-red-500 hover:text-red-700 text-lg"
                        title="Ergebnis löschen"
                      >
                        🗑
                      </button>
                      <button
                        onClick={() => setDetailResult(null)}
                        className="text-gray-400 hover:text-gray-700 text-2xl leading-none"
                      >
                        ×
                      </button>
                    </div>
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
                        const isCorrect = studentAnswer === q.correctAnswer;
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
                              Antwort: {formatAnswer(studentAnswer, q.type)}
                              {isCorrect ? ' ✓' : ''}
                            </p>
                            {!isCorrect && (
                              <>
                                <p className="text-sm text-green-700 mt-1">
                                  Richtig: {formatAnswer(q.correctAnswer, q.type)}
                                </p>
                                {q.explanation && (
                                  <div className="text-sm text-gray-500 mt-1.5 pl-1 border-l-2 border-gray-300">
                                    <RichContent html={`💡 ${q.explanation}`} />
                                  </div>
                                )}
                              </>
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

      {/* Neuer Schüler Modal */}
      <AnimatePresence>
        {newStudentModal && (
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setNewStudentModal(false)}
          >
            <motion.div
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-2xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-[#032e65]">➕ Neuer Schüler</h2>
                  <button onClick={() => setNewStudentModal(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">×</button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      placeholder="z.B. Max Müller"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">PIN</label>
                    <input
                      type="text"
                      value={newStudentPin}
                      onChange={(e) => setNewStudentPin(e.target.value)}
                      placeholder="z.B. 1234"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Grundstunde - Wochentag</label>
                    <select
                      value={newStudentDay}
                      onChange={(e) => setNewStudentDay(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]"
                    >
                      <option value={0}>Keine Grundstunde</option>
                      <option value={1}>Montag</option>
                      <option value={2}>Dienstag</option>
                      <option value={3}>Mittwoch</option>
                      <option value={4}>Donnerstag</option>
                      <option value={5}>Freitag</option>
                      <option value={6}>Samstag</option>
                      <option value={0}>Sonntag</option>
                    </select>
                  </div>

                  {newStudentDay > 0 && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Uhrzeit</label>
                        <input
                          type="time"
                          value={newStudentTime}
                          onChange={(e) => setNewStudentTime(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dauer (Minuten)</label>
                        <input
                          type="number"
                          value={newStudentDuration}
                          onChange={(e) => setNewStudentDuration(parseInt(e.target.value) || 60)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#032e65]"
                        />
                      </div>
                    </>
                  )}

                  <button
                    onClick={handleAddStudent}
                    disabled={newStudentSaving || !newStudentName.trim() || !newStudentPin.trim()}
                    className="w-full bg-[#032e65] text-white py-2 rounded-lg font-medium hover:bg-[#021d40] transition disabled:opacity-50"
                  >
                    {newStudentSaving ? 'Speichert...' : 'Schüler hinzufügen'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
