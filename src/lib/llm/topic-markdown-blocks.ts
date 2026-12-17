/** Markdown lines for each part of a topic; topic-markdown.ts puts them in order. */
import { flatMap } from "lodash-es";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog/types";
import seoCopy from "@/data/copy/seo.json";
import type { FaqItem, LandingSectionBlock, LearnMoreBlock, TexConceptItem } from "@/data/topic-schema";
import { absoluteUrl } from "@/lib/seo/urls";

type TopicTakeaway = { readonly title: string; readonly detail: string };
type FormatDefinition = (typeof FORMAT_SEQUENCE)[number];

const { analogyLabel } = seoCopy.markdown;
const LINE_BREAKS = /\s*\n+\s*/g;

/** A display formula as its own LaTeX block; nothing when the item has none. */
export const formulaBlock = (tex?: string) => (tex ? `\n$$\n${tex}\n$$\n` : "");

export const oneLine = (text: string) => text.replace(LINE_BREAKS, " ").trim();

export const takeawayLines = (takeaways: readonly TopicTakeaway[]) =>
  takeaways.map(({ title, detail }) => `- **${title}** — ${oneLine(detail)}`);

export const sectionBlockLines = (sectionBlocks: readonly LandingSectionBlock[]) =>
  flatMap(sectionBlocks, (sectionBlock) => {
    const { title, analogy, explanation, formula, formulaCaption } = sectionBlock;
    const captionLines = formulaCaption ? [`*${oneLine(formulaCaption)}*`] : [];
    return [
      "",
      `### ${title}`,
      "",
      `*${analogyLabel}:* ${oneLine(analogy)}`,
      "",
      explanation.trim(),
      formulaBlock(formula),
      ...captionLines,
    ];
  });

export const conceptLines = (concepts: readonly TexConceptItem[]) =>
  flatMap(concepts, ({ label, summary, formula }) => [`### ${label}`, "", oneLine(summary), formulaBlock(formula)]);

export const faqLines = (faqItems: readonly FaqItem[]) =>
  flatMap(faqItems, ({ question, answer, formula }) => [
    `### ${oneLine(question)}`,
    "",
    answer.trim(),
    formulaBlock(formula),
  ]);

export const learnMoreLines = (learnMoreBlocks: readonly LearnMoreBlock[]) =>
  flatMap(learnMoreBlocks, ({ title, body, formula }) => {
    const titleLines = title ? [`### ${title}`, ""] : [];
    return [...titleLines, body.trim(), formulaBlock(formula)];
  });

export const pageUrlOf = (section: SectionNode, formatSlug?: FormatSlug) => {
  const sectionUrl = getSectionUrl(section, formatSlug);
  return absoluteUrl(`${sectionUrl}/`);
};

export const formatLinkLines = (section: SectionNode) =>
  FORMAT_SEQUENCE.map((formatDefinition: FormatDefinition) => {
    const { slug, title, description } = formatDefinition;
    const formatUrl = pageUrlOf(section, slug);
    return `- [${title}](${formatUrl}): ${oneLine(description)}`;
  });
