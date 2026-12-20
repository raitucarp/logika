import { getLiveSections, getSectionUrl } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog/types";
import { getTopicContentBySlug } from "@/data/topics";
import type { TopicContent } from "@/data/topic-schema";
import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";
import { absoluteUrl, markdownPathFor } from "@/lib/seo/urls";
import { topicToMarkdown } from "./topic-markdown";

interface LiveTopic {
  readonly section: SectionNode;
  readonly topic: TopicContent;
}

type LlmsPage = (typeof seoCopy.llms.pages)[number];

const { siteName } = siteCopy;
const { summary, details, topicsHeading, fullTextLabel, fullTextNote, pagesHeading, pages } = seoCopy.llms;
const LINE_BREAK = "\n";
const TOPIC_SEPARATOR = "\n---\n\n";
const HOME_PATH = "/";
const FULL_TEXT_PATH = "/llms-full.txt";
const MARKDOWN_MIME_TYPE = "text/markdown";
const NOT_FOUND_BODY = "Not found";
const NOT_FOUND_STATUS = 404;

/** Live topics that have written content, in catalog order. */
function liveTopics(): LiveTopic[] {
  const createLiveTopic = (section: SectionNode) => {
    const { slug } = section;
    const topic = getTopicContentBySlug(slug);
    return topic ? [{ section, topic }] : [];
  };
  return getLiveSections().flatMap(createLiveTopic);
}

const topicLinkLine = ({ section }: LiveTopic) => {
  const { title, summary: sectionSummary } = section;
  const sectionUrl = getSectionUrl(section);
  const markdownPath = markdownPathFor(sectionUrl);
  const markdownUrl = absoluteUrl(markdownPath);
  return `- [${title}](${markdownUrl}): ${sectionSummary}`;
};

const pageLinkLine = ({ label, path, note }: LlmsPage) => {
  const pageUrl = absoluteUrl(path);
  return `- [${label}](${pageUrl}): ${note}`;
};

const topicMarkdownOf = ({ section, topic }: LiveTopic) => topicToMarkdown(section, topic);

/** /llms.txt following the llmstxt.org format (H1, summary, Base URL, H2 link lists). */
export function buildLlmsText(): string {
  const baseUrl = absoluteUrl(HOME_PATH);
  const fullTextUrl = absoluteUrl(FULL_TEXT_PATH);
  const topicLinks = liveTopics().map(topicLinkLine);
  const pageLinks = pages.map(pageLinkLine);
  const lines = [
    `# ${siteName}`,
    "",
    `> ${summary}`,
    "",
    `Base URL: ${baseUrl}`,
    "",
    details,
    "",
    `## ${topicsHeading}`,
    "",
    ...topicLinks,
    `- [${fullTextLabel}](${fullTextUrl}): ${fullTextNote}`,
    "",
    `## ${pagesHeading}`,
    "",
    ...pageLinks,
  ];
  return `${lines.join(LINE_BREAK)}${LINE_BREAK}`;
}

/** /llms-full.txt — every topic's Markdown in one file. */
export function buildLlmsFullText(): string {
  const header = `# ${siteName}\n\n> ${summary}\n\n${details}\n`;
  const topicMarkdowns = liveTopics().map(topicMarkdownOf);
  const fullText = [header, ...topicMarkdowns];
  return fullText.join(TOPIC_SEPARATOR);
}

export function markdownResponse(body: string, type = MARKDOWN_MIME_TYPE): Response {
  const headers = { "Content-Type": `${type}; charset=utf-8` };
  const responseInitial = { headers };
  return new Response(body, responseInitial);
}

export function topicMarkdownResponse(sectionSlug: string): Response {
  const isSectionSlug = ({ section }: LiveTopic) => section.slug === sectionSlug;
  const liveTopic = liveTopics().find(isSectionSlug);
  if (!liveTopic) {
    const status = NOT_FOUND_STATUS;
    const notFoundInitial = { status };
    return new Response(NOT_FOUND_BODY, notFoundInitial);
  }
  const topicMarkdown = topicMarkdownOf(liveTopic);
  return markdownResponse(topicMarkdown);
}
