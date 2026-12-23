import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { buildSampleLayout } from "@/components/skilltree/sample/sample-layout";
import { SkillTreeSample } from "@/components/skilltree/sample/SkillTreeSample";
import { Header, Heading, Paragraph, Span } from "@/components/ui/Blocks";
import { PageMain } from "@/components/ui/PageMain";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import { loadEverySkillChapter } from "@/lib/skills/skill-source";

const { metadata: pageMetadata, eyebrow: eyebrowText, heading: headingText, lead } = sampleCopy;
/** The first part of the curriculum, where every reader starts: its chapters feed thirteen other parts. */
const SAMPLE_PART = "sfr";
const CLASS_NAMES = {
  main: container({ pad: "page", className: "flex-1" }),
  intro: "mb-8 max-w-3xl",
  eyebrow: eyebrow({ layout: "text", weight: "bold" }),
  heading: heading({ level: "display", spacing: "normal" }),
  lead: text({ size: "base", className: "mt-3" }),
} as const;

/** A working page for judging the redesigned skill tree before it replaces the live one; search engines leave it out. */
export const metadata: Metadata = {
  title: pageMetadata.title,
  description: pageMetadata.description,
  robots: { index: false, follow: false },
};

const SampleIntro = () => (
  <Header className={CLASS_NAMES.intro}>
    <Span className={CLASS_NAMES.eyebrow}>{eyebrowText}</Span>
    <Heading className={CLASS_NAMES.heading}>{headingText}</Heading>
    <Paragraph className={CLASS_NAMES.lead}>{lead}</Paragraph>
  </Header>
);

/** The layout is computed here, while the static page is built, and reaches the browser as finished coordinates. */
export default async function SkillTreeSamplePage() {
  const chapters = await loadEverySkillChapter();
  const layout = buildSampleLayout(chapters, SAMPLE_PART);
  return (
    <PageFrame>
      <PageMain className={CLASS_NAMES.main}>
        <SampleIntro />
        <SkillTreeSample layout={layout} />
      </PageMain>
    </PageFrame>
  );
}
