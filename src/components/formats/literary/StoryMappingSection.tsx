"use client";

import React from "react";
import type { ShortStoryMapping } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { surface, text } from "@/components/ui/recipes";
import { storyMapping as s } from "./StoryMappingSection.styles";

export function StoryMappingSection({
  topicTitle,
  mappings,
}: {
  topicTitle: string;
  mappings: ShortStoryMapping[];
}) {
  const ui = formatsUi.storyMapping;
  return (
    <section className={surface({ padding: "lg", className: "mt-16 font-sans" })}>
      <h2 className="font-display text-2xl font-bold">{ui.heading}</h2>
      <p className={text({ leading: "none", className: "mt-2" })}>
        {ui.leadPrefix} {topicTitle}.
      </p>

      <div className="mt-6 space-y-4">
        {mappings.map((m, i) => (
          <div key={i} className={surface({ variant: "canvas", radius: "2xl", className: "space-y-3 p-5" })}>
            <div className={s.pair()}>
              <div>
                <div className={s.label()}>
                  {ui.storyLabel}
                </div>
                <div className={s.value()}><RichMathText text={m.storyElement} /></div>
              </div>
              <div>
                <div className={s.label({ tone: "secondary" })}>
                  {ui.ideaLabel}
                </div>
                <div className={s.value()}><RichMathText text={m.texConcept} /></div>
              </div>
            </div>
            {m.formula && (
              <div className={s.formula()}>
                <MathTex tex={m.formula} display />
              </div>
            )}
            <p className={text({ size: "sm", className: "sm:text-sm" })}>
              <RichMathText text={m.explanation} />
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
