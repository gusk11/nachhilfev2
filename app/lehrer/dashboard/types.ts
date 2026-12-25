// Gemeinsame Typen des Lehrer-Dashboards
export interface Student {
  id: number;
  name: string;
  created_at: string;
}

export interface StudentFile {
  id: number;
  filename: string;
  display_name: string | null;
  note: string | null;
  uploaded_by: 'teacher' | 'student';
  uploaded_at: string;
  seen: boolean;
  completed: boolean;
}

export interface Todo {
  id: number;
  text: string;
  created_at: string;
}

export interface Invoice {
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

// Grundstunden, Einzelstunden und Kalender-Einträge kommen ungetypt aus der API (wie bisher any)
export type Schedule = any;
export type Session = any;
export type Lesson = any;
