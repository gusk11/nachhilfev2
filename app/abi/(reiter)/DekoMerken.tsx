'use client';

import { useEffect } from 'react';
import { setDeko } from '@/lib/sumi-deko';

/** Jeder Sumi auf der Seite (auch das Logo) trägt, was der Spieler angezogen hat. */
export function DekoMerken({ deko }: { deko: Record<string, string> }) {
  useEffect(() => setDeko(deko), [deko]);
  return null;
}
