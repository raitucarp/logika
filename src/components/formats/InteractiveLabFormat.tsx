"use client";

import React, { createElement } from "react";
import { Gamepad2 } from "lucide-react";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import { getTopicModule } from "./topic-modules";

const ui = formatsUi.interactive;
const CLASS_NAMES = {
  root: container({ width: "5xl", pad: "top" }),
  header: "mb-10",
  eyebrow: eyebrow(),
  title: heading({ level: "format", spacing: "normal" }),
  intro: text({ size: "base", className: "mt-3 max-w-3xl" }),
} as const;

interface LabsHeaderProps {
  readonly topic: TopicContent;
}

const LabsHeader = ({ topic: { title, interactive } }: LabsHeaderProps) => (
  <header className={CLASS_NAMES.header}>
    <span className={CLASS_NAMES.eyebrow}>
      <Gamepad2 className={ICON_SIZES.md} /> {ui.eyebrow}
    </span>
    <h1 className={CLASS_NAMES.title}>
      {title} {ui.titleSuffix}
    </h1>
    <p className={CLASS_NAMES.intro}>
      <RichMathText text={interactive.intro} />
    </p>
  </header>
);

export function InteractiveLabFormat({ topic }: LabsHeaderProps) {
  const { slug, interactive } = topic;
  const topicLabs = getTopicModule(slug)?.Labs;
  const labs = topicLabs ? createElement(topicLabs, { interactive }) : null;

  return (
    <article className={CLASS_NAMES.root}>
      <LabsHeader topic={topic} />
      {labs}
    </article>
  );
}
