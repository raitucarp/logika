"use client";

import React from "react";
import type { ShortStoryMapping } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { surface, text } from "@/components/ui/recipes";
import { storyMapping as s } from "./StoryMappingSection.styles";

const ui = formatsUi.storyMapping;

function MappingFormula({ formula }: { readonly formula?: string }) {
  if (!formula) return null;
  return (
    <div className={s.formula()}>
      <MathTex tex={formula} display />
    </div>
  );
}

/** One element of the story beside the idea it stands for. */
function MappingCard({ mapping: { storyElement, texConcept, formula, explanation } }: { readonly mapping: ShortStoryMapping }) {
  return (
    <div className={surface({ variant: "canvas", radius: "2xl", className: "space-y-3 p-5" })}>
      <div className={s.pair()}>
        <div>
          <div className={s.label()}>{ui.storyLabel}</div>
          <div className={s.value()}>
            <RichMathText text={storyElement} />
          </div>
        </div>
        <div>
          <div className={s.label({ tone: "secondary" })}>{ui.ideaLabel}</div>
          <div className={s.value()}>
            <RichMathText text={texConcept} />
          </div>
        </div>
      </div>
      <MappingFormula formula={formula} />
      <p className={text({ size: "sm", className: "sm:text-sm" })}>
        <RichMathText text={explanation} />
      </p>
    </div>
  );
}

interface StoryMappingSectionProps {
  readonly topicTitle: string;
  readonly mappings: readonly ShortStoryMapping[];
}

export function StoryMappingSection({ topicTitle, mappings }: StoryMappingSectionProps) {
  const mappingCards = mappings.map((mapping, i) => <MappingCard key={i} mapping={mapping} />);
  return (
    <section className={surface({ padding: "lg", className: "mt-16 font-sans" })}>
      <h2 className="font-display text-2xl font-bold">{ui.heading}</h2>
      <p className={text({ leading: "none", className: "mt-2" })}>
        {ui.leadPrefix} {topicTitle}.
      </p>

      <div className="mt-6 space-y-4">{mappingCards}</div>
    </section>
  );
}
