import type { NextConfig } from "next";

const nextConfiguration: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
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
