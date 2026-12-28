import "./globals.css";
import { SITE_METADATA, SITE_VIEWPORT } from "@/data/copy/site-metadata";
import { RootDocument } from "./root-document";

export const metadata = SITE_METADATA;
export const viewport = SITE_VIEWPORT;

interface RootLayoutProps {
  children: React.ReactNode;
}

/*
 * There is no root not-found.tsx on purpose: Next.js sends the root not-found UI inside every page's payload, and
 * ours carries the full header and footer, so every page paid for its footer twice. The 404 page lives in
 * global-not-found.tsx, which Next.js renders only for addresses that do not exist.
 */
export default function RootLayout({ children }: Readonly<RootLayoutProps>) {
  return <RootDocument>{children}</RootDocument>;
}
