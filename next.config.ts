import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Learn-Some-Inhalte (content/learnsome/**) werden zur Laufzeit gelesen, also mitliefern
  outputFileTracingIncludes: { '/api/learnsome': ['./content/learnsome/**/*'] },
};

export default nextConfig;
