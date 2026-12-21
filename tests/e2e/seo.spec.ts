import type { APIRequestContext } from "@playwright/test";
import siteCopy from "@/data/copy/site.json";
import { FORMAT_SEQUENCE } from "@/data/catalog";
import type { FormatDefinition } from "@/data/catalog/types";
import { CHAPTER_PATHS, LIVE_SECTIONS, pageUrlOf } from "./support/routes";
import { expect, test } from "./support/test";
import type { SectionNode } from "@/data/catalog/types";
import type { APIResponse } from "playwright-core";

const [firstSection] = LIVE_SECTIONS;
const topicPath = pageUrlOf(firstSection);
const faqPath = pageUrlOf(firstSection, "faq");

interface StructuredEntry {
  readonly "@type": string;
}

const readEntryType = (entry: StructuredEntry) => entry["@type"];
const readFormatTitle = ({ title }: FormatDefinition) => title;
const readStructuredTypes = ([, jsonText]: RegExpExecArray) => {
  const structuredData = JSON.parse(jsonText);
  return Array.isArray(structuredData) ? structuredData.map(readEntryType) : structuredData["@type"];
};

const structuredDataTypes = async (pagePath: string, request: APIRequestContext) => {
  const response = await request.get(pagePath);
  const html = await response.text();
  const jsonLinkedDataBlocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  return jsonLinkedDataBlocks.map(readStructuredTypes);
};

test("llms.txt dan llms-full.txt tersaji sebagai teks", async ({ request }) => {
  const llmsResponse = await request.get("/llms.txt");
  expect(llmsResponse.headers()["content-type"]).toBe("text/plain; charset=utf-8");
  expect(await llmsResponse.text()).toContain(`# ${siteCopy.siteName}`);
  const fullResponse = await request.get("/llms-full.txt");
  expect(fullResponse.status()).toBe(200);
});

const expectMarkdownResponse = (markdownResponse: APIResponse) => {
  expect(markdownResponse.status()).toBe(200);
  expect(markdownResponse.headers()["content-type"]).toBe("text/markdown; charset=utf-8");
};

test("setiap topik punya kembaran Markdown", async ({ request }) => {
  const requestTopicMarkdown = (section: SectionNode) => request.get(`${pageUrlOf(section)}index.md`);
  const markdownResponses = await Promise.all(LIVE_SECTIONS.map(requestTopicMarkdown));
  markdownResponses.forEach(expectMarkdownResponse);
});

test("halaman topik dan FAQ membawa data terstruktur dan tautan kanonis", async ({ page, request }) => {
  expect(await structuredDataTypes(topicPath, request)).toEqual(["WebSite", ["BreadcrumbList", "LearningResource"]]);
  expect(await structuredDataTypes(faqPath, request)).toEqual([
    "WebSite",
    ["BreadcrumbList", "LearningResource", "FAQPage"],
  ]);
  await page.goto(topicPath);
  const canonicalHref = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(canonicalHref).toBe(new URL(topicPath, siteCopy.baseUrl).toString());
  const markdownHref = await page.locator('link[type="text/markdown"]').getAttribute("href");
  expect(markdownHref).toBe(new URL(`${topicPath}index.md`, siteCopy.baseUrl).toString());
});

const ENTITIES: Readonly<Record<string, string>> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
};
const decodeEntity = (entity: string) => ENTITIES[entity] ?? entity;
const textOf = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, "")
    .replace(/&[#\w]+;/g, decodeEntity)
    .trim();
const stepTextOf = ([, step]: RegExpExecArray) => textOf(step);

/** The steps of the trail drawn on the page, in order. */
const shownCrumbsOf = (html: string) => {
  const [, trail = ""] = html.match(/<nav aria-label="Letak halaman ini">(.*?)<\/nav>/s) ?? [];
  return [...trail.matchAll(/<li[^>]*>(.*?)<\/li>/gs)].map(stepTextOf);
};

interface StructuredListItem {
  readonly name: string;
}

interface StructuredBreadcrumbs extends StructuredEntry {
  readonly itemListElement?: readonly StructuredListItem[];
}

const entriesOf = ([, jsonText]: RegExpExecArray): StructuredBreadcrumbs[] => [JSON.parse(jsonText)].flat();
const isBreadcrumbList = (entry: StructuredBreadcrumbs) => entry["@type"] === "BreadcrumbList";
const readItemName = ({ name }: StructuredListItem) => name;

/** The steps of the BreadcrumbList that search engines read. */
const readCrumbsOf = (html: string) => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  const breadcrumbList = blocks.flatMap(entriesOf).find(isBreadcrumbList);
  return breadcrumbList?.itemListElement?.map(readItemName) ?? [];
};

interface FetchedPage {
  readonly path: string;
  readonly html: string;
}

const FORMAT_TITLES = FORMAT_SEQUENCE.map(readFormatTitle);
const crumbsDiffer = ({ html }: FetchedPage) =>
  JSON.stringify(shownCrumbsOf(html)) !== JSON.stringify(readCrumbsOf(html));
const endsWithFormatName = ({ html }: FetchedPage) => FORMAT_TITLES.includes(shownCrumbsOf(html).at(-1) ?? "");
const readPath = ({ path }: FetchedPage) => path;
const formatPathOf = ({ slug }: FormatDefinition) => pageUrlOf(firstSection, slug);

test("jejak di layar sama dengan yang dibaca mesin pencari, dan berakhir dengan judul halaman", async ({ request }) => {
  const fetchPage = async (path: string): Promise<FetchedPage> => {
    const response = await request.get(path);
    return { path, html: await response.text() };
  };
  const [firstChapterPath] = CHAPTER_PATHS;
  const paths = [firstChapterPath, topicPath, ...FORMAT_SEQUENCE.map(formatPathOf)];
  const pages = await Promise.all(paths.map(fetchPage));
  expect(pages.filter(crumbsDiffer).map(readPath)).toEqual([]);
  expect(pages.filter(endsWithFormatName).map(readPath)).toEqual([]);
});
