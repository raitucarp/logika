import { replace } from "lodash-es";
import type { Metadata } from "next";
import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";
import { openGraphImageFor } from "./urls";

export type PageType = "website" | "article";

interface PageMetadataInput {
  readonly title: string;
  /** Longer headline for share cards, which have room for it; defaults to the title. */
  readonly socialTitle?: string;
  readonly description: string;
  /** Root-relative canonical path, with trailing slash (the site uses trailingSlash). */
  readonly path: string;
  /** Part/section slug whose OG image to use; defaults to the site image. */
  readonly imageKey?: string;
  readonly imageAlt?: string;
  readonly type?: PageType;
  /** Root-relative path of a Markdown alternate (topic pages). */
  readonly markdownPath?: string;
  /** Use the title as-is instead of the "%s · Logika" template (home page). */
  readonly absoluteTitle?: boolean;
}

interface SocialCardInput {
  readonly headline: string;
  readonly absoluteTitle: boolean;
  readonly description: string;
  readonly path: string;
  readonly image: ReturnType<typeof openGraphImageFor> & { readonly alt: string };
  readonly type: PageType;
}

const { titleTemplate, locale, siteName } = siteCopy;
const { siteImageAlt } = seoCopy.og;
const TITLE_PLACEHOLDER = "%s";
const TWITTER_CARD = "summary_large_image";
const MARKDOWN_MIME_TYPE = "text/markdown";

/** Open Graph and Twitter cards share one title, description and image. */
const socialCardsOf = (socialCardInput: SocialCardInput) => {
  const { headline, absoluteTitle, description, path, image, type } = socialCardInput;
  const title = absoluteTitle ? headline : replace(titleTemplate, TITLE_PLACEHOLDER, headline);
  const url = path;
  const images = [image];
  const card = TWITTER_CARD;
  const openGraph = { type, locale, siteName, url, title, description, images };
  const twitter = { card, title, description, images };
  return { openGraph, twitter };
};

const alternatesOf = (canonical: string, markdownPath: string | undefined) => {
  if (!markdownPath) return { canonical };
  const types = { [MARKDOWN_MIME_TYPE]: markdownPath };
  return { canonical, types };
};

/**
 * Per-page metadata: canonical URL, Open Graph and Twitter cards with an image.
 * Next.js replaces (not merges) nested objects like `openGraph`, so every page
 * repeats the site-level fields here.
 */
export function buildPageMetadata(pageMetadataInput: PageMetadataInput): Metadata {
  const {
    title: headline,
    socialTitle = headline,
    description,
    path,
    imageKey,
    imageAlt,
    type = "website",
    markdownPath,
    absoluteTitle = false,
  } = pageMetadataInput;
  const openGraphImage = openGraphImageFor(imageKey);
  const alt = imageAlt ?? siteImageAlt;
  const image = { ...openGraphImage, alt };
  const socialCardInput = { headline: socialTitle, absoluteTitle, description, path, image, type };
  const { openGraph, twitter } = socialCardsOf(socialCardInput);
  const absolute = headline;
  const title = absoluteTitle ? { absolute } : headline;
  const alternates = alternatesOf(path, markdownPath);
  return { title, description, alternates, openGraph, twitter };
}
