"use client";

import React, { createElement } from "react";
import { Gamepad2 } from "lucide-react";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import { getTopicModule } from "./topic-modules";

const ui = formatsUi.interactive;

export function InteractiveLabFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, title, interactive } = topic;
  const topicLabs = getTopicModule(slug)?.Labs;
  const labs = topicLabs ? createElement(topicLabs, { interactive }) : null;

  return (
    <article className={container({ width: "5xl", pad: "top" })}>
      <header className="mb-10">
        <span className={eyebrow()}>
          <Gamepad2 className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className={heading({ level: "format", spacing: "normal" })}>
          {title} {ui.titleSuffix}
        </h1>
        <p className={text({ size: "base", className: "mt-3 max-w-3xl" })}>
          <RichMathText text={interactive.intro} />
        </p>
      </header>

      {labs}
    </article>
  );
}
