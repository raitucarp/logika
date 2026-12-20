import type { APIRequestContext } from "@playwright/test";
import siteCopy from "@/data/copy/site.json";
import { LIVE_SECTIONS, pageUrlOf } from "./support/routes";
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
