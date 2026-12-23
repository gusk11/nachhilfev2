'use client';

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mascot } from '@/app/components/Mascot';

export const ANFRAGEN = 'https://nachhilfev2.vercel.app/landing#kontakt';
export const ANGEBOT = 'https://nachhilfev2.vercel.app/landing#angebot';

export const Muenze = ({ s = 18 }: { s?: number }) => <img src="/learnsum/shop/muenze.webp" alt="" width={s} height={s} className="inline-block" />;

export function Kopf({ titel, sums, kuerzel }: { titel: string; sums: number; kuerzel: string }) {
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-[var(--line)]">
      <div className="px-4 h-14 flex items-center gap-3">
        <Mascot size={30} />
        <span className="flex-1 text-[19px]" style={{ fontFamily: 'var(--f-head)' }}>
          {titel}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1 rounded-full bg-[#fdf3dc] text-[#8a5a12]">
          <Muenze /> {sums}
        </span>
        <Link href="/abi/freunde" aria-label="Freunde und Profil" className="w-9 h-9 rounded-full bg-[#eef6f8] grid place-items-center text-[#2f6f84] font-bold text-sm">
          {kuerzel}
        </Link>
      </div>
    </header>
  );
}

const REITER: [string, string, React.ReactNode][] = [
  ['/abi/heute', 'Start', <path key="h" d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />],
  ['/abi/pfade', 'Pfade', <path key="p" d="M5 19c3-6 11-2 14-12M5 19h.01M19 7h.01" />],
  ['/abi/ueben', 'Üben', <path key="u" d="M4 5h16M4 12h16M4 19h10" />],
  ['/abi/karten', 'Karten', <path key="k" d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />],
  ['/abi/stand', 'Stand', <path key="s" d="M5 20V10M12 20V4M19 20v-7" />],
];

export function Leiste() {
  const pfad = usePathname();
  return (
    <nav className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-[var(--line)] grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
      {REITER.map(([href, name, ic]) => {
        const an = pfad.startsWith(href);
        return (
          <Link key={href} href={href} className={`py-2.5 flex flex-col items-center gap-0.5 text-xs font-medium ${an ? 'text-[#2f6f84]' : 'text-[var(--muted)]'}`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {ic}
            </svg>
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

export function Werbung({ klein = false, text }: { klein?: boolean; text?: React.ReactNode }) {
  return klein ? (
    <a href={ANFRAGEN} target="_blank" rel="noopener" className="rounded-2xl border border-[#f1dfb5] bg-[#fdf6e7] px-4 py-3 flex items-center gap-3">
      <Mascot size={40} expression="idea" />
      <div className="flex-1 text-sm">{text ?? <><b>Hier hakt’s noch?</b> In der Nachhilfe mit Gustav klärst du das in einer Stunde.</>}</div>
      <span className="text-sm font-semibold text-[#2f6f84] whitespace-nowrap">Anfragen →</span>
    </a>
  ) : (
    <div className="rounded-2xl bg-[#16323d] p-5 relative overflow-hidden">
      <div className="text-xs font-bold uppercase tracking-widest text-[#f3cd70]">New Year Sale · −20 %</div>
      <div className="text-2xl mt-1" style={{ fontFamily: 'var(--f-head)', color: '#fff' }}>
        Ich erkläre es dir.
        <br />
        Sumi sorgt dafür, dass es bleibt.
      </div>
      <p className="text-sm mt-2 pr-16" style={{ color: 'rgba(255,255,255,.82)' }}>
        Nachhilfe in Mathe und Chemie in kleinen Gruppen, online oder vor Ort in Dresden-Pieschen.
      </p>
      <div className="mt-4 flex gap-2 relative z-[1]">
        <a href={ANFRAGEN} target="_blank" rel="noopener" className="bg-[#f3cd70] text-[#16323d] font-semibold text-sm px-4 py-2 rounded-xl">
          Kostenlos anfragen
        </a>
        <a href={ANGEBOT} target="_blank" rel="noopener" className="text-sm px-3 py-2" style={{ color: 'rgba(255,255,255,.8)' }}>
          Zum Angebot
        </a>
      </div>
      <div className="absolute -right-3 -bottom-3 opacity-90">
        <Mascot size={92} expression="joy" />
      </div>
    </div>
  );
}
