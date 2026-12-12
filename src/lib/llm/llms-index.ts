import { getLiveSections, getSectionUrl } from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";
import { absoluteUrl, markdownPathFor } from "@/lib/seo/urls";
import { topicToMarkdown } from "./topic-markdown";

const { llms } = seoCopy;

/** Live topics that have written content, in catalog order. */
function liveTopics() {
  return getLiveSections().flatMap((section) => {
    const topic = getTopicContentBySlug(section.slug);
    return topic ? [{ section, topic }] : [];
  });
}

/** /llms.txt following the llmstxt.org format (H1, summary, Base URL, H2 link lists). */
export function buildLlmsTxt(): string {
  const lines = [
    `# ${siteCopy.siteName}`,
    "",
    `> ${llms.summary}`,
    "",
    `Base URL: ${absoluteUrl("/")}`,
    "",
    llms.details,
    "",
    `## ${llms.topicsHeading}`,
    "",
    ...liveTopics().map(
      ({ section }) => `- [${section.title}](${absoluteUrl(markdownPathFor(getSectionUrl(section)))}): ${section.summary}`
    ),
    `- [${llms.fullTextLabel}](${absoluteUrl("/llms-full.txt")}): ${llms.fullTextNote}`,
    "",
    `## ${llms.pagesHeading}`,
    "",
    ...llms.pages.map((p) => `- [${p.label}](${absoluteUrl(p.path)}): ${p.note}`),
  ];
  return `${lines.join("\n")}\n`;
}

/** /llms-full.txt — every topic's Markdown in one file. */
export function buildLlmsFullTxt(): string {
  const header = `# ${siteCopy.siteName}\n\n> ${llms.summary}\n\n${llms.details}\n`;
  return [header, ...liveTopics().map(({ section, topic }) => topicToMarkdown(section, topic))].join("\n---\n\n");
}

export function topicMarkdownResponse(sectionSlug: string): Response {
  const entry = liveTopics().find(({ section }) => section.slug === sectionSlug);
  if (!entry) return new Response("Not found", { status: 404 });
  return markdownResponse(topicToMarkdown(entry.section, entry.topic));
}

export function markdownResponse(body: string, type = "text/markdown"): Response {
  return new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8` } });
}
