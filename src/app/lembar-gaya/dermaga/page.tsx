import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { HarbourStyleTrial } from "@/components/games/harbour/HarbourStyleTrial";
import { Header, Heading, Paragraph, Span } from "@/components/ui/Blocks";
import { PageMain } from "@/components/ui/PageMain";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import harbourCopy from "@/data/copy/harbour-diorama.json";

const { metadata: pageMetadata, eyebrow: eyebrowText, heading: headingText, lead } = harbourCopy;
const CLASS_NAMES = {
  main: container({ pad: "page", className: "flex-1" }),
  intro: "mb-8 max-w-3xl",
  eyebrow: eyebrow({ layout: "text", weight: "bold" }),
  heading: heading({ level: "display", spacing: "normal" }),
  lead: text({ size: "base", className: "mt-3" }),
} as const;

/** A working page for reviewing the harbour before its game is wired up; search engines leave it out. */
export const metadata: Metadata = {
  title: pageMetadata.title,
  description: pageMetadata.description,
  robots: { index: false, follow: false },
};

const HarbourIntro = () => (
  <Header className={CLASS_NAMES.intro}>
    <Span className={CLASS_NAMES.eyebrow}>{eyebrowText}</Span>
    <Heading className={CLASS_NAMES.heading}>{headingText}</Heading>
    <Paragraph className={CLASS_NAMES.lead}>{lead}</Paragraph>
  </Header>
);

export default function HarbourDioramaPage() {
  return (
    <PageFrame>
      <PageMain className={CLASS_NAMES.main}>
        <HarbourIntro />
        <HarbourStyleTrial />
      </PageMain>
    </PageFrame>
  );
}
