import { redirect } from 'next/navigation';

// Direktlink zum Teilen: erst der LearnSum-Film, danach die Klick-Tour.
export default function VideoPage() {
  redirect('/tour?film=1');
}
