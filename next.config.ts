import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  experimental: {
    agentUpgrade: "security",
    // Two root layouts (website and dashboard): an unmatched URL gets app/global-not-found.tsx
    globalNotFound: true,
    // Phosphor's index re-exports ~1,500 icons: compile only the ones imported (faster dev, same bundle)
    optimizePackageImports: ["@phosphor-icons/react", "@phosphor-icons/react/ssr"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
