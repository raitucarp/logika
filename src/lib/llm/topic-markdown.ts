import { flatMap } from "lodash-es";
import type { SectionNode } from "@/data/catalog/types";
import type { TopicContent } from "@/data/topic-schema";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import seoCopy from "@/data/copy/seo.json";
import { absoluteUrl } from "@/lib/seo/urls";

const md = seoCopy.markdown;
const formula = (tex?: string) => (tex ? `\n$$\n${tex}\n$$\n` : "");
const oneLine = (s: string) => s.replace(/\s*\n+\s*/g, " ").trim();

/**
 * Plain-Markdown rendering of one topic for language models: the core
 * explanation, key concepts, Q&A and the full reading, with LaTeX formulas.
 * Served at <topic>/index.md and concatenated into /llms-full.txt.
 */
export function topicToMarkdown(section: SectionNode, topic: TopicContent): string {
  const { landing } = topic;
  const lines = [
    `# ${topic.title}`,
    "",
    `> ${oneLine(landing.subheadline)}`,
    "",
    `${md.pageLinkLabel}: ${absoluteUrl(`${getSectionUrl(section)}/`)}  `,
    `${md.sourcePrefix}: [${topic.originalTitle}](${topic.githubUrl}) (${seoCopy.learningResource.sourceName}, CC BY 4.0)`,
    "",
    `## ${md.takeawaysHeading}`,
    "",
    ...landing.takeaways.map((t) => `- **${t.title}** — ${oneLine(t.detail)}`),
    "",
    `## ${md.sectionsHeading}`,
    ...flatMap(landing.sections, (block) => [
      "",
      `### ${block.title}`,
      "",
      `*${md.analogyLabel}:* ${oneLine(block.analogy)}`,
      "",
      block.explanation.trim(),
      formula(block.formula),
      ...(block.formulaCaption ? [`*${oneLine(block.formulaCaption)}*`] : []),
    ]),
    "",
    `## ${md.conceptsHeading}`,
    "",
    ...flatMap(topic.concepts, (c) => [`### ${c.label}`, "", oneLine(c.summary), formula(c.formula)]),
    `## ${md.faqHeading}`,
    "",
    ...flatMap(topic.faq.items, (item) => [`### ${oneLine(item.question)}`, "", item.answer.trim(), formula(item.formula)]),
    `## ${md.learnMoreHeading}`,
    "",
    oneLine(topic.learnMore.introNote),
    "",
    ...flatMap(topic.learnMore.blocks, (block) => [
      ...(block.title ? [`### ${block.title}`, ""] : []),
      block.body.trim(),
      formula(block.formula),
    ]),
    `## ${md.formatsHeading}`,
    "",
    ...FORMAT_SEQUENCE.map(
      (f) => `- [${f.title}](${absoluteUrl(`${getSectionUrl(section, f.slug)}/`)}): ${oneLine(f.description)}`
    ),
  ];
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
