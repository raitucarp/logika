import type { Metadata } from "next";
import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";
import { ogImageFor } from "./urls";

interface PageMetadataInput {
  title: string;
  description: string;
  /** Root-relative canonical path, with trailing slash (the site uses trailingSlash). */
  path: string;
  /** Part/section slug whose OG image to use; defaults to the site image. */
  imageKey?: string;
  imageAlt?: string;
  type?: "website" | "article";
  /** Root-relative path of a Markdown alternate (topic pages). */
  markdownPath?: string;
  /** Use the title as-is instead of the "%s · Logika" template (home page). */
  absoluteTitle?: boolean;
}

/**
 * Per-page metadata: canonical URL, Open Graph and Twitter cards with an image.
 * Next.js replaces (not merges) nested objects like `openGraph`, so every page
 * repeats the site-level fields here.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  imageKey,
  imageAlt,
  type = "website",
  markdownPath,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const image = { ...ogImageFor(imageKey), alt: imageAlt ?? seoCopy.og.siteImageAlt };
  const socialTitle = absoluteTitle ? title : siteCopy.titleTemplate.replace("%s", title);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      ...(markdownPath ? { types: { "text/markdown": markdownPath } } : {}),
    },
    openGraph: {
      type,
      locale: siteCopy.locale,
      siteName: siteCopy.siteName,
      url: path,
      title: socialTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}
