import type { Metadata, Viewport } from "next";
import siteCopy from "./site.json";

export const SITE_METADATA: Metadata = {
  metadataBase: new URL(siteCopy.baseUrl),
  title: {
    default: siteCopy.titleDefault,
    template: siteCopy.titleTemplate,
  },
  description: siteCopy.description,
  keywords: siteCopy.keywords,
  authors: [{ name: siteCopy.authorName }],
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: siteCopy.locale,
    url: siteCopy.baseUrl,
    siteName: siteCopy.siteName,
    title: siteCopy.openGraphTitle,
    description: siteCopy.openGraphDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteCopy.twitterTitle,
    description: siteCopy.twitterDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const SITE_VIEWPORT: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: siteCopy.themeColors.light },
    { media: "(prefers-color-scheme: dark)", color: siteCopy.themeColors.dark },
  ],
};

export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteCopy.siteName,
  url: siteCopy.baseUrl,
  inLanguage: "id",
  description: siteCopy.jsonLdDescription,
};
