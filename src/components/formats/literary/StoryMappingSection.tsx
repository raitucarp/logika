"use client";

import React from "react";
import type { ShortStoryMapping } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { heading, surface, text } from "@/components/ui/recipes";
import { storyMapping as storyMappingStyles } from "./StoryMappingSection.styles";
import { map } from "lodash-es";
import { Box, Paragraph, Section, SectionHeading } from "@/components/ui/Blocks";

const ui = formatsUi.storyMapping;
const CLASS_NAMES = {
  root: surface({ padding: "lg", className: "mt-16 font-sans" }),
  title: heading({ level: "2xl" }),
  lead: text({ leading: "none", className: "mt-2" }),
  cards: "mt-6 space-y-4",
  card: surface({ variant: "canvas", radius: "2xl", className: "space-y-3 p-5" }),
  ideaLabel: storyMappingStyles.label({ tone: "secondary" }),
  explanation: text({ size: "sm", className: "sm:text-sm" }),
} as const;
/** The formula stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

interface MappingFormulaProps {
  readonly formula?: string;
}

function MappingFormula({ formula }: MappingFormulaProps) {
  if (!formula) return null;
  return (
    <div className={storyMappingStyles.formula()}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
    </div>
  );
}

interface PairSideProps {
  readonly label: string;
  readonly labelClassName: string;
  readonly value: string;
}

const PairSide = ({ label, labelClassName, value }: PairSideProps) => (
  <div>
    <div className={labelClassName}>{label}</div>
    <div className={storyMappingStyles.value()}>
      <RichMathText text={value} />
    </div>
  </div>
);

interface MappingCardProps {
  readonly mapping: ShortStoryMapping;
}

/** One element of the story beside the idea it stands for. */
function MappingCard({ mapping: { storyElement, texConcept, formula, explanation } }: MappingCardProps) {
  return (
    <div className={CLASS_NAMES.card}>
      <div className={storyMappingStyles.pair()}>
        <PairSide label={ui.storyLabel} labelClassName={storyMappingStyles.label()} value={storyElement} />
        <PairSide label={ui.ideaLabel} labelClassName={CLASS_NAMES.ideaLabel} value={texConcept} />
      </div>
      <MappingFormula formula={formula} />
      <p className={CLASS_NAMES.explanation}>
        <RichMathText text={explanation} />
      </p>
    </div>
  );
}

interface StoryMappingSectionProps {
  readonly topicTitle: string;
  readonly mappings: readonly ShortStoryMapping[];
}

/** What the story's people, places and things stand for in the topic. */
export function StoryMappingSection({ topicTitle, mappings }: StoryMappingSectionProps) {
  const renderMappingCard = (mapping: ShortStoryMapping, index: number) => (
    <MappingCard key={index} mapping={mapping} />
  );
  const mappingCards = map(mappings, renderMappingCard);
  return (
    <Section className={CLASS_NAMES.root}>
      <SectionHeading className={CLASS_NAMES.title}>{ui.heading}</SectionHeading>
      <Paragraph className={CLASS_NAMES.lead}>
        {ui.leadPrefix} {topicTitle}.
      </Paragraph>

      <Box className={CLASS_NAMES.cards}>{mappingCards}</Box>
    </Section>
  );
}
