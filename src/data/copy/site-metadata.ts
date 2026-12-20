import type { Metadata, Viewport } from "next";
import siteCopy from "./site.json";
import seoCopy from "./seo.json";
import { openGraphImageFor } from "@/lib/seo/urls";

const defaultImage = { ...openGraphImageFor(), alt: seoCopy.og.siteImageAlt };

export const SITE_METADATA: Metadata = {
  metadataBase: new URL(siteCopy.baseUrl),
  title: {
    default: siteCopy.titleDefault,
    template: siteCopy.titleTemplate,
  },
  description: siteCopy.description,
  keywords: siteCopy.keywords,
  authors: [{ name: siteCopy.authorName }],
  openGraph: {
    type: "website",
    locale: siteCopy.locale,
    url: siteCopy.baseUrl,
    siteName: siteCopy.siteName,
    title: siteCopy.openGraphTitle,
    description: siteCopy.openGraphDescription,
    images: [defaultImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteCopy.twitterTitle,
    description: siteCopy.twitterDescription,
    images: [defaultImage],
  },
  // Search Console ownership: renders <meta name="google-site-verification"> on every page.
  verification: { google: siteCopy.googleSiteVerification },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const SITE_VIEWPORT: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: siteCopy.themeColors.light },
    { media: "(prefers-color-scheme: dark)", color: siteCopy.themeColors.dark },
  ],
};
