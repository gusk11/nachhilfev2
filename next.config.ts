import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Die Startseite lädt direkt die Weihnachts-Lernreise.
        // Zum Zurückschalten auf das alte Login: diesen Eintrag entfernen.
        { source: '/', destination: '/lernreise' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
