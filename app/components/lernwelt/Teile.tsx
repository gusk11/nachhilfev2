'use client';

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GlassIcon } from '@/app/components/GlassEffect';
import { Mascot } from '@/app/components/Mascot';

export const ANFRAGEN = 'https://nachhilfev2.vercel.app/landing#kontakt';
export const ANGEBOT = 'https://nachhilfev2.vercel.app/landing#angebot';

export const Muenze = ({ s = 18 }: { s?: number }) => <img src="/learnsum/shop/muenze.webp" alt="" width={s} height={s} className="inline-block" />;

export function Kopf({ titel, sums, kuerzel }: { titel: string; sums: number; kuerzel: string }) {
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-[var(--line)]">
      <div className="px-4 md:px-6 h-14 md:h-16 flex items-center gap-3">
        <span className="md:hidden"><Mascot size={30} /></span>
        <span className="flex-1 text-[19px]" style={{ fontFamily: 'var(--f-head)' }}>
          {titel}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1 rounded-full bg-[#fdf3dc] text-[#8a5a12]">
          <Muenze /> {sums}<span className="sr-only"> Sums</span>
        </span>
        <span className="w-9 h-9 rounded-full bg-[#eef6f8] grid place-items-center text-[#2f6f84] font-bold text-sm">
          {kuerzel}
        </span>
      </div>
    </header>
  );
}

const REITER: { href: string; name: string; icon: string }[] = [
  { href: '/abi/heute', name: 'Start', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  { href: '/abi/pfade', name: 'Pfade', icon: 'M5 19c3-6 11-2 14-12M5 19h.01M19 7h.01' },
  { href: '/abi/ueben', name: 'Üben', icon: 'M5 20h4L20 9l-4-4L5 16ZM14 7l4 4' },
  { href: '/abi/karten', name: 'Karten', icon: 'M8 7h11q1 0 1 1v11q0 1-1 1H8q-1 0-1-1V8q0-1 1-1ZM4 16V5q0-1 1-1h11' },
  { href: '/abi/stand', name: 'Stand', icon: 'M5 20V10M12 20V4M19 20v-7' },
  { href: '/abi/freunde', name: 'Freunde', icon: 'M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20q0-5 6.5-5t6.5 5M16 5.3a3.5 3.5 0 0 1 0 6.4M18 15.4q3.5.9 3.5 4.6' },
  { href: '/abi/shop', name: 'Shop', icon: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7q-2-4-4.5-3.5T8 7M12 7q2-4 4.5-3.5T16 7' },
];

export function Leiste() {
  const pfad = usePathname();
  return (
    <nav className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-[var(--line)] z-20 grid grid-cols-7 pb-[env(safe-area-inset-bottom)] md:order-1 md:top-0 md:h-[100dvh] md:flex md:flex-col md:gap-1.5 md:p-3 md:border-t-0 md:border-r md:overflow-y-auto">
      <Link href="/abi/heute" className="hidden md:flex items-center gap-3 px-2 pt-4 pb-6 text-[21px]" style={{ fontFamily: 'var(--f-head)' }}><Mascot size={40} /> LearnSum</Link>
      {REITER.map(({ href, name, icon }) => {
        const an = pfad.startsWith(href);
        return (
          <Link key={href} href={href} data-tour={name} aria-current={an ? 'page' : undefined} className={`flex py-2 flex-col items-center gap-1 text-[11px] font-medium md:flex-row md:gap-3 md:px-2.5 md:rounded-2xl md:text-[15px] ${an ? 'text-[#2f6f84] font-semibold md:bg-[#e9f3f6]' : 'text-[var(--muted)] md:text-[var(--ink)] md:hover:bg-[#f6f5f1]'}`}>
            <GlassIcon
              size="sm"
              active={an}
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>}
            />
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
