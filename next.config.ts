import type { NextConfig } from "next";

// Zweite App „LearnSum Lernpfade“ (eigenes Vercel-Projekt) wird unter unserer Adresse eingebunden:
// Labor, Lernpfade und Animationen laufen dann gleich-originig (Anmeldung per Cookie, Fenster in der Live-Stunde).
// Die Adresse wird beim Build gelesen: nach einer Änderung von LERNPFADE_URL neu deployen.
const LERNPFADE = (process.env.LERNPFADE_URL || 'https://learnsum-lernpfade.vercel.app').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  // LearnSum-Inhalte (content/learnsome/**) werden zur Laufzeit gelesen, also mitliefern
  outputFileTracingIncludes: {
    '/api/learnsome': ['./content/learnsome/**/*'],
    '/api/learnsome/review': ['./content/learnsome/**/*'],
  },
  async rewrites() {
    return {
      beforeFiles: [],
      // afterFiles: eigene Seiten und Dateien (public, _next/static) haben immer Vorrang
      afterFiles: [
        // Landingpage (statisches HTML in public/landing) unter /landing
        { source: '/landing', destination: '/landing/index.html' },
        // Seiten und API der Lernpfade-App (deren Startseite / und /test bleiben draußen)
        { source: '/labor', destination: `${LERNPFADE}/labor` },
        { source: '/abi', destination: `${LERNPFADE}/abi` },
        { source: '/abi/:path*', destination: `${LERNPFADE}/abi/:path*` },
        { source: '/api/abi/:path*', destination: `${LERNPFADE}/api/abi/:path*` },
        { source: '/lernwelt-vorschau', destination: `${LERNPFADE}/lernwelt-vorschau` },
        { source: '/lernwelt-vorschau/:path*', destination: `${LERNPFADE}/lernwelt-vorschau/:path*` },
        // Bilder der Lernpfade-App, die es bei uns nicht gibt (gleichnamige Dateien sind identisch)
        { source: '/learnsum/:path*', destination: `${LERNPFADE}/learnsum/:path*` },
        { source: '/lernwelt/:path*', destination: `${LERNPFADE}/lernwelt/:path*` },
        // Skripte, Stile und Schriften der Lernpfade-App: Dateinamen tragen einen Hash, es gibt keine Überschneidung
        { source: '/_next/static/:path*', destination: `${LERNPFADE}/_next/static/:path*` },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
