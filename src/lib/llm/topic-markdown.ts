import type { SectionNode } from "@/data/catalog/types";
import type { TopicContent } from "@/data/topic-schema";
import seoCopy from "@/data/copy/seo.json";
import {
  conceptLines,
  faqLines,
  formatLinkLines,
  learnMoreLines,
  oneLine,
  pageUrlOf,
  sectionBlockLines,
  takeawayLines,
} from "./topic-markdown-blocks";

const { markdown: markdownCopy, learningResource } = seoCopy;
const { pageLinkLabel, sourcePrefix, takeawaysHeading, sectionsHeading } = markdownCopy;
const { conceptsHeading, faqHeading, learnMoreHeading, formatsHeading } = markdownCopy;
const { sourceName } = learningResource;
const CONTENT_LICENSE = "CC BY 4.0";
const LINE_BREAK = "\n";
const EXTRA_BLANK_LINES = /\n{3,}/g;
const SINGLE_BLANK_LINE = "\n\n";

/**
 * Plain-Markdown rendering of one topic for language models: the core
 * explanation, key concepts, Q&A and the full reading, with LaTeX formulas.
 * Served at <topic>/index.md and concatenated into /llms-full.txt.
 */
export function topicToMarkdown(section: SectionNode, topic: TopicContent): string {
  const { title, originalTitle, githubUrl, landing, concepts, faq, learnMore } = topic;
  const { subheadline, takeaways, sections } = landing;
  const { items: faqItems } = faq;
  const { introNote, blocks } = learnMore;
  const pageUrl = pageUrlOf(section);
  const sourceLink = `[${originalTitle}](${githubUrl}) (${sourceName}, ${CONTENT_LICENSE})`;
  const lines = [
    `# ${title}`,
    "",
    `> ${oneLine(subheadline)}`,
    "",
    `${pageLinkLabel}: ${pageUrl}  `,
    `${sourcePrefix}: ${sourceLink}`,
    "",
    `## ${takeawaysHeading}`,
    "",
    ...takeawayLines(takeaways),
    "",
    `## ${sectionsHeading}`,
    ...sectionBlockLines(sections),
    "",
    `## ${conceptsHeading}`,
    "",
    ...conceptLines(concepts),
    `## ${faqHeading}`,
    "",
    ...faqLines(faqItems),
    `## ${learnMoreHeading}`,
    "",
    oneLine(introNote),
    "",
    ...learnMoreLines(blocks),
    `## ${formatsHeading}`,
    "",
    ...formatLinkLines(section),
  ];
  const markdown = lines.join(LINE_BREAK);
  const tidyMarkdown = markdown.replace(EXTRA_BLANK_LINES, SINGLE_BLANK_LINE).trim();
  return `${tidyMarkdown}${LINE_BREAK}`;
}
