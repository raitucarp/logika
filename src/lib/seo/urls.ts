import { replace } from "lodash-es";
import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";

const { baseUrl } = siteCopy;
const { og: openGraph } = seoCopy;
const TRAILING_SLASH = /\/$/;
const MARKDOWN_FILE_NAME = "index.md";

export interface OpenGraphImage {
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
 * Social preview image rendered by scripts/brand/render-open-graph.mjs.
 * `imageKey` is a part or section slug; omit it for the site-wide image.
 */
export function openGraphImageFor(imageKey?: string): OpenGraphImage {
  const { dir: directory, width, height, siteImage } = openGraph;
  const imageName = imageKey ?? siteImage;
  const url = `${directory}/${imageName}.jpg`;
  return { url, width, height };
}

/** Markdown twin of a topic page (served for LLMs, see llms.txt). */
export function markdownPathFor(sectionPath: string): string {
  const pathWithoutTrailingSlash = replace(sectionPath, TRAILING_SLASH, "");
  return `${pathWithoutTrailingSlash}/${MARKDOWN_FILE_NAME}`;
}
