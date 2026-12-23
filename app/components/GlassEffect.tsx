'use client';

import React from 'react';

interface GlassEffectProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const GlassEffect: React.FC<GlassEffectProps> = ({
  children,
  className = '',
  style = {},
}) => {
  const glassStyle = {
    background: '#ffffff',
    border: '1px solid var(--line, #deddd8)',
    color: 'var(--ink, #161719)',
    ...style,
  };

  return (
    <div
      className={`relative flex font-semibold overflow-hidden cursor-pointer transition-colors duration-200 ${className}`}
      style={glassStyle}
    >
      {/* Content */}
      <div className="relative z-30 w-full">{children}</div>
    </div>
  );
};

export const GlassButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  emoji?: string;
  label?: string;
  isOpen?: boolean;
}> = ({ children, onClick, emoji, label, isOpen }) => (
  <div
    onClick={onClick}
    className="group relative w-full"
  >
    <GlassEffect
      className={`rounded-2xl px-6 py-4 hover:px-7 hover:py-5 hover:rounded-3xl overflow-hidden transition-all duration-500 ${
        isOpen ? 'bg-white/20' : 'hover:bg-white/15'
      }`}
    >
      <div className="flex items-center justify-between transition-all duration-700">
        <div className="flex items-center gap-4">
          <span className="text-2xl transition-transform duration-500 group-hover:scale-110">
            {emoji}
          </span>
          <span className="text-lg font-semibold text-[#032e65]">{children}</span>
        </div>
        <span
          className={`text-xl text-[#032e65] transition-transform duration-500 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          ▼
        </span>
      </div>
    </GlassEffect>

    {/* Hover Tooltip */}
    <div className="absolute left-0 right-0 -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
      <div className="text-center text-xs font-semibold text-white bg-[#032e65] px-3 py-1 rounded-full mx-auto w-fit">
        {label}
      </div>
    </div>
  </div>
);

export type GlassTone = 'petrol' | 'hell' | 'gold' | 'rot' | 'grau';

/**
 * Glass-Icon im iOS-Stil (LearnSum-Farben): farbige Kachel mit Glanzkante, weißes Icon.
 * Reagiert auf die Maus (neigt sich, Lichtreflex folgt), beim Drücken (gibt nach) und beim Tippen (ploppt auf).
 */
export function GlassIcon({ icon, tone = 'petrol', size = 'lg', active = false, delay = 0, ruf = false }: { icon: React.ReactNode; tone?: GlassTone; size?: 'lg' | 'sm'; active?: boolean; delay?: number; ruf?: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--ry', `${((x - 0.5) * 22).toFixed(1)}deg`);
    el.style.setProperty('--rx', `${((0.5 - y) * 22).toFixed(1)}deg`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  const pop = () => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove('pop');
    void el.offsetWidth; // Animation neu starten
    el.classList.add('pop');
  };
  return (
    <span
      ref={ref}
      className={`glass-ico ${size} t-${tone}${active ? ' an' : ''}${ruf ? ' ruf' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerDown={pop}
      aria-hidden
    >
      <span className="g-back" />
      <span className="g-front">
        <span className="g-glanz" />
        {icon}
      </span>
    </span>
  );
}

/** Kleiner Glass-Icon-Knopf für die Kopfzeile (Shop, Tutorial, Abmelden). */
export function GlassIconHeaderButton({ icon, tone = 'petrol', label, text, onClick, disabled, title, ...rest }: { icon: React.ReactNode; tone?: GlassTone; label: string; text?: string; onClick?: () => void; disabled?: boolean; title?: string } & Record<`data-${string}`, string>) {
  return (
    <button {...rest} onClick={onClick} disabled={disabled} aria-label={label} title={title ?? label} className="glass-ico-btn inline-flex items-center gap-2 rounded-xl text-sm font-medium text-[var(--ink)] disabled:opacity-40">
      <GlassIcon icon={icon} tone={tone} size="sm" />
      {text && <span className="hidden sm:inline pr-1">{text}</span>}
    </button>
  );
}

/**
 * Glass-Icon-Knopf für die Tab-Leiste, mit Beschriftung darunter.
 */
export const GlassIconButton: React.FC<{
  emoji?: string;
  icon?: React.ReactNode;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
  tone?: GlassTone;
  delay?: number;
  disabled?: boolean;
  title?: string;
  ruf?: boolean;
}> = ({ emoji, icon, label, onClick, isActive, tone = 'petrol', delay = 0, disabled = false, title, ruf = false }) => (
  <div
    onClick={disabled ? undefined : onClick}
    title={title}
    aria-disabled={disabled || undefined}
    onKeyDown={(e) => {
      if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClick?.();
      }
    }}
    tabIndex={0}
    className={`group glass-ico-tab relative flex flex-col items-center outline-none ${disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
    role="button"
    aria-label={label}
    aria-pressed={isActive}
  >
    <GlassIcon icon={icon ?? <span className="text-3xl">{emoji}</span>} tone={tone} active={isActive} delay={delay} ruf={ruf} />
    <div className={`mt-2.5 text-center text-xs sm:text-[13px] whitespace-nowrap transition-colors ${isActive ? 'text-[#2f6f84] font-semibold' : 'text-[var(--ink,#161719)] font-medium'}`}>{label}</div>
  </div>
);
