import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";

const { baseUrl } = siteCopy;
const { og } = seoCopy;
const TRAILING_SLASH = /\/$/;
const MARKDOWN_FILE_NAME = "index.md";

export interface OgImage {
  readonly url: string;
  readonly width: number;
  readonly height: number;
}

/** Absolute URL on the production domain for a root-relative path. */
export function absoluteUrl(path: string): string {
  const pageUrl = new URL(path, baseUrl);
  return pageUrl.toString();
}

/**
 * Social preview image rendered by scripts/brand/render-og.mjs.
 * `imageKey` is a part or section slug; omit it for the site-wide image.
 */
export function ogImageFor(imageKey?: string): OgImage {
  const { dir, width, height, siteImage } = og;
  const imageName = imageKey ?? siteImage;
  const url = `${dir}/${imageName}.jpg`;
  return { url, width, height };
}

/** Markdown twin of a topic page (served for LLMs, see llms.txt). */
export function markdownPathFor(sectionPath: string): string {
  const pathWithoutTrailingSlash = sectionPath.replace(TRAILING_SLASH, "");
  return `${pathWithoutTrailingSlash}/${MARKDOWN_FILE_NAME}`;
}
