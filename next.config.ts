import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // LearnSum-Inhalte (content/learnsome/**) werden zur Laufzeit gelesen, also mitliefern
  outputFileTracingIncludes: {
    '/api/learnsome': ['./content/learnsome/**/*'],
    '/api/learnsome/review': ['./content/learnsome/**/*'],
  },
};

export default nextConfig;
