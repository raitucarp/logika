import type { NextConfig } from "next";

const nextConfiguration: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Thousands of formula-heavy pages: on a busy machine one page can pass the 60-second default without being stuck.
  staticPageGenerationTimeout: 300,
  images: {
    unoptimized: true,
  },
  typescript: {
    /*
     * The build checks types again, minutes after `npx tsc --noEmit` did the same. LOGIKA_TYPES_CHECKED=1 says that
     * check has just passed, so a local build skips the repeat; CI never sets it, so the deploy still checks.
     */
    ignoreBuildErrors: process.env.LOGIKA_TYPES_CHECKED === "1",
  },
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    /*
     * The 404 page lives in src/app/global-not-found.tsx. A root not-found.tsx would be sent inside every page's
     * payload, full header and footer included; the global one is rendered only for addresses that do not exist.
     */
    globalNotFound: true,
  },
};

export default nextConfiguration;
