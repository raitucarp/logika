"use client";

import React from "react";
import { PiGameControllerBold } from "react-icons/pi";
import type { TopicInteractive, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import { TopicLabs } from "./topic-labs";

const ui = formatsUi.interactive;
const CLASS_NAMES = {
  root: container({ width: "5xl", pad: "top" }),
  header: "mb-10",
  eyebrow: eyebrow(),
  title: heading({ level: "format", spacing: "normal" }),
  intro: text({ size: "base", className: "mt-3 max-w-3xl" }),
} as const;

interface LabsHeaderProps {
  readonly title: string;
  readonly interactive: TopicInteractive;
}

const LabsHeader = ({ title, interactive }: LabsHeaderProps) => (
  <header className={CLASS_NAMES.header}>
    <span className={CLASS_NAMES.eyebrow}>
      <PiGameControllerBold className={ICON_SIZES.md} /> {ui.eyebrow}
    </span>
    <h1 className={CLASS_NAMES.title}>
      {title} {ui.titleSuffix}
    </h1>
    <p className={CLASS_NAMES.intro}>
      <RichMathText text={interactive.intro} />
    </p>
  </header>
);

interface InteractiveLabFormatProps {
  readonly topic: TopicFor<"interactive">;
  /** The chapter of the topic: labs are downloaded a chapter at a time. */
  readonly chapterSlug: string;
}

export function InteractiveLabFormat({ topic, chapterSlug }: InteractiveLabFormatProps) {
  const { slug, title, interactive } = topic;
  if (!interactive) return null;

  return (
    <article className={CLASS_NAMES.root}>
      <LabsHeader title={title} interactive={interactive} />
      <TopicLabs chapterSlug={chapterSlug} slug={slug} interactive={interactive} />
    </article>
  );
}
