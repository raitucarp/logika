import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { StyleSheetView } from "@/components/style-sheet/StyleSheetView";
import { Header, Heading, Paragraph, Span } from "@/components/ui/Blocks";
import { PageMain } from "@/components/ui/PageMain";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import styleSheetCopy from "@/data/copy/style-sheet.json";

const { metadata: pageMetadata, eyebrow: eyebrowText, heading: headingText, lead } = styleSheetCopy;
const CLASS_NAMES = {
  main: container({ pad: "page", className: "flex-1" }),
  intro: "mb-8 max-w-3xl",
  eyebrow: eyebrow({ layout: "text", weight: "bold" }),
  heading: heading({ level: "display", spacing: "normal" }),
  lead: text({ size: "base", className: "mt-3" }),
} as const;

/** A working page for reviewing the 3D look before any game is rebuilt; search engines leave it out. */
export const metadata: Metadata = {
  title: pageMetadata.title,
  description: pageMetadata.description,
  robots: { index: false, follow: false },
};

const StyleSheetIntro = () => (
  <Header className={CLASS_NAMES.intro}>
    <Span className={CLASS_NAMES.eyebrow}>{eyebrowText}</Span>
    <Heading className={CLASS_NAMES.heading}>{headingText}</Heading>
    <Paragraph className={CLASS_NAMES.lead}>{lead}</Paragraph>
  </Header>
);

export default function StyleSheetPage() {
  return (
    <PageFrame>
      <PageMain className={CLASS_NAMES.main}>
        <StyleSheetIntro />
        <StyleSheetView />
      </PageMain>
    </PageFrame>
  );
}
