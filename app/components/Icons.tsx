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
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 12q.1 1 1 1h8q1 0 1-1l1-12M9 7V4h6v3',
  clip: 'M20 11.5 12 19.5a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.7 17.2a1.7 1.7 0 0 1-2.4-2.4L15 7',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM12 7v5l3 2',
  timer: 'M12 5a8 8 0 1 1 0 16 8 8 0 0 1 0-16ZM12 9v4M10 2h4M18.5 6.5 20 5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21q0-6 8-6t8 6',
  save: 'M5 4h11l4 4v11q0 1-1 1H5q-1 0-1-1V5q0-1 1-1ZM8 4v5h7V4M8 20v-6h8v6',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5 10 17 19 7',
  checked: 'M5 4h14q1 0 1 1v14q0 1-1 1H5q-1 0-1-1V5q0-1 1-1ZM8 12l3 3 5-6',
  unchecked: 'M5 4h14q1 0 1 1v14q0 1-1 1H5q-1 0-1-1V5q0-1 1-1Z',
  eye: 'M2 12q4-7 10-7t10 7q-4 7-10 7T2 12ZM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  download: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M4 15v3q0 2 2 2h12q2 0 2-2v-3',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6M9 16h3',
  idcard: 'M4 5h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5.5 16q.5-3 3.5-3t3.5 3M15 9h3M15 13h3',
  euro: 'M18 6.5A7 7 0 1 0 18 17.5M4 10h9M4 14h9',
  cap: 'M2 9l10-5 10 5-10 5ZM6 11v5q3 3 6 3t6-3v-5M22 9v6',
  refresh: 'M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4',
  alert: 'M12 3 2 20h20ZM12 10v4M12 17h.01',
  clipboard: 'M9 3h6v3H9ZM9 4.5H6q-1 0-1 1V20q0 1 1 1h12q1 0 1-1V5.5q0-1-1-1h-3M8.5 11h7M8.5 15h5',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9Q9 15 9 16h6q0-1 .5-2.1A6 6 0 0 0 12 3Z',
  party: 'M4 20 8 8l8 8ZM13 4q1 2-1 4M17 7l3-1M16 11q2-1 4 0M14 3h.01M20 3h.01',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7q-2-4-4.5-3.5T8 7M12 7q2-4 4.5-3.5T16 7',
} as const;

export type IconName = keyof typeof P;

export function Icon({ name, size = 20, stroke = 1.8, className = '' }: { name: IconName; size?: number; stroke?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block shrink-0 ${className}`}>
      <path d={P[name]} />
    </svg>
  );
}
