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

/**
 * Kleiner quadratischer Icon-Button für die horizontale Tab-Leiste.
 * Zeigt nur das Emoji. Tooltip mit Label erscheint beim Hover.
 */
export const GlassIconButton: React.FC<{
  emoji?: string;
  icon?: React.ReactNode;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
}> = ({ emoji, icon, label, onClick, isActive }) => (
  <div onClick={onClick} className="group relative cursor-pointer" role="button" aria-label={label}>
    <GlassEffect
      className={`rounded-2xl h-16 w-16 sm:h-20 sm:w-20 flex items-center justify-center transition-all duration-300 ${
        isActive
          ? 'bg-white/40 ring-2 ring-[#032e65]/40 scale-105'
          : 'hover:bg-white/20 hover:scale-105'
      }`}
    >
      <div className="flex items-center justify-center w-full h-full">
        <span
          className={`${icon ? '' : 'text-3xl sm:text-4xl '}transition-transform duration-300 group-hover:scale-110`}
          style={icon ? { color: isActive ? '#2f6f84' : 'var(--ink, #161719)' } : undefined}
        >
          {icon ?? emoji}
        </span>
      </div>
    </GlassEffect>

    {/* Tooltip oben */}
    <div className="absolute left-1/2 -translate-x-1/2 -top-9 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
      <div className="text-xs font-semibold text-white bg-[#032e65] px-3 py-1 rounded-full whitespace-nowrap shadow-lg">
        {label}
      </div>
    </div>
  </div>
);
