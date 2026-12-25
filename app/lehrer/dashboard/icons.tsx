// Strich-Icons des Lehrer-Dashboards (Pfade für ein 24er-Raster)
export function Ico({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
export const IC = {
  image: 'M4 5h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01',
  users: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.500V20M10 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM20 20v-1.500a3.500 3.500 0 0 0-2.500-3.300M15.500 4.700a3.500 3.500 0 0 1 0 6.600',
  cal: 'M5 5h14q1 0 1 1v13q0 1-1 1H5q-1 0-1-1V6q0-1 1-1ZM4 10h16M8 3v4m8-4v4',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6',
  play: 'M8 5v14l11-7Z',
  route: 'M6 19.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3ZM18 7.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3ZM7.500 18H14a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6.500',
  logout: 'M10 4H6q-1 0-1 1v14q0 1 1 1h4M15 8l4 4-4 4M19 12H9',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20a7 7 0 0 1 14 0',
  clip: 'M9 12l6-6a2.800 2.800 0 0 1 4 4l-9 9a4.500 4.500 0 0 1-6-6l10-10',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16ZM13 7l4 4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
  move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  close: 'M6 6l12 12M18 6 6 18',
};
