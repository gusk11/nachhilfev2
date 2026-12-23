import type { Aufgabe } from '@/app/components/lernpfad/Aufgaben';

export type Station = { id: string; titel: string; kurz: string; aufgaben: Aufgabe[]; /** Name des Kapitels, das hier beginnt */ kapitel?: string; /** nur im Leistungskurs */ lk?: boolean };
export type Lernpfad = { id: string; fach: string; titel: string; ziel: string; stationen: Station[] };
