'use client';

import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';

// Seitenwechsel: neue Seite blendet kurz und weich ein (kein Warten auf eine Ausblendung davor).
export default function MotionPageWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}
