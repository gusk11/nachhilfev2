import type { Metadata } from 'next';
import Lernreise from './Lernreise';

export const metadata: Metadata = {
  title: 'Die Chemie des Lebkuchens · Nachhilfe Next LVL',
  description: 'Weihnachts-Abschlussstunde: interaktive Lernreise durch Chemie, Physik und Mathe.',
};

export default function Page() {
  return <Lernreise />;
}
