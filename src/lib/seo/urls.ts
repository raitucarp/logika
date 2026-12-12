import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";

/** Absolute URL on the production domain for a root-relative path. */
export function absoluteUrl(path: string): string {
  return new URL(path, siteCopy.baseUrl).toString();
}

/**
 * Social preview image rendered by scripts/brand/render-og.mjs.
 * `key` is a part or section slug; omit it for the site-wide image.
 */
export function ogImageFor(key?: string) {
  const { dir, width, height, siteImage } = seoCopy.og;
  return { url: `${dir}/${key ?? siteImage}.jpg`, width, height };
}

/** Markdown twin of a topic page (served for LLMs, see llms.txt). */
export function markdownPathFor(sectionPath: string): string {
  return `${sectionPath.replace(/\/$/, "")}/index.md`;
}
