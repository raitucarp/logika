"use client";

import React from "react";
import { Gamepad2 } from "lucide-react";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { ExtensionalityLabs } from "./labs/ExtensionalityLabs";
import { SubsetsLabs } from "./labs/SubsetsLabs";
import { ImportantSetsLabs } from "./labs/ImportantSetsLabs";
import { UnionsIntersectionsLabs } from "./labs/UnionsIntersectionsLabs";

export function InteractiveLabFormat({ topic }: { topic: TopicContent }) {
  const ui = formatsUi.interactive;
  const { interactive } = topic;

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-10">
      <header className="mb-10">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]"
          style={{ color: "var(--accent-primary)" }}
        >
          <Gamepad2 className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
          {topic.title} {ui.titleSuffix}
        </h1>
        <p className="text-base mt-3 max-w-3xl leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          <RichMathText text={interactive.intro} />
        </p>
      </header>

      {topic.slug === "ekstensionalitas" ? (
        <ExtensionalityLabs config={interactive.extensionality} challenge={interactive.challenge} />
      ) : topic.slug === "himpunan-penting" ? (
        <ImportantSetsLabs config={interactive.importantSets} challenge={interactive.challenge} />
      ) : topic.slug === "gabungan-dan-irisan" ? (
        <UnionsIntersectionsLabs config={interactive.unions} challenge={interactive.challenge} />
      ) : (
        <SubsetsLabs config={interactive.subsets} challenge={interactive.challenge} />
      )}
    </article>
  );
}
