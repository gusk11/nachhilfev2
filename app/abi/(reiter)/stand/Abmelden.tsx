'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MIT_ANMELDUNG } from '@/lib/lernwelt/marke';

export function Abmelden() {
  const router = useRouter();
  return (
    <div className="flex justify-center gap-5 text-sm text-[var(--muted)] py-2">
      <Link href="/abi/start">Fächer ändern</Link>
      {/* Ein Gast käme nach dem Abmelden nie wieder an seinen Stand */}
      {MIT_ANMELDUNG && <button
        onClick={async () => {
          await fetch('/api/abi/abmelden', { method: 'POST' });
          router.replace('/abi');
          router.refresh();
        }}
      >
        Abmelden
      </button>}
    </div>
  );
}
