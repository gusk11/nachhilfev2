// Schlichte Strich-Icons (wie im Lehrer-Dashboard), statt Emojis.
const P = {
  cal: 'M5 5h14q1 0 1 1v13q0 1-1 1H5q-1 0-1-1V6q0-1 1-1ZM4 10h16M8 3v4m8-4v4',
  books: 'M4 19V5q0-1 1-1h3q1 0 1 1v14q0 1-1 1H5q-1 0-1-1ZM9 8h4M10 19V7q0-1 1-1h2q1 0 1 1v12q0 1-1 1h-2q-1 0-1-1ZM15.5 7.5l2.6-.7q1-.3 1.2.7l2.6 10.2q.2 1-.7 1.2l-2.6.7q-1 .3-1.2-.7Z',
  upload: 'M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v3q0 2 2 2h12q2 0 2-2v-3',
  image: 'M4 5h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01',
  sparkle: 'M12 3q.8 5 2.4 6.6T21 12q-5 .8-6.6 2.4T12 21q-.8-5-2.4-6.6T3 12q5-.8 6.6-2.4T12 3ZM19 3v3m-1.5-1.5h3',
  file: 'M14 3H7q-1 0-1 1v16q0 1 1 1h10q1 0 1-1V7ZM14 3v4h4M9 13h6M9 17h4',
  note: 'M5 20h4L20 9l-4-4L5 16ZM14 7l4 4',
  brain: 'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V6a2 2 0 0 0-3-2ZM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1',
  flame: 'M12 21c-4 0-6.5-2.7-6.5-6 0-4 3.5-5.5 4-10 3 2 6 5 5.5 9 1-1 1.5-2.2 1.6-3.5 1.4 1.4 1.9 3 1.9 4.5 0 3.3-2.5 6-6.5 6Z',
} as const;

export type IconName = keyof typeof P;

export function Icon({ name, size = 20, stroke = 1.8, className = '' }: { name: IconName; size?: number; stroke?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d={P[name]} />
    </svg>
  );
}
