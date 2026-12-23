import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Der Entwickler-Knopf unten links verdeckt sonst den Reiter „Start“ der Lernwelt
  devIndicators: false,
  // LearnSum-Inhalte (content/learnsome/**) werden zur Laufzeit gelesen, also mitliefern
  outputFileTracingIncludes: {
    '/api/learnsome': ['./content/learnsome/**/*'],
    '/api/learnsome/review': ['./content/learnsome/**/*'],
  },
  // Landingpage (statisches HTML in public/landing) unter /landing
  async rewrites() {
    return [{ source: '/landing', destination: '/landing/index.html' }];
  },
};

export default nextConfig;
