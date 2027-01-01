"use client";

import React from "react";
import type { LandingSectionBlock } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { callout, coverImage, flexBox, heading, pill, surface, text } from "@/components/ui/recipes";
import { landingSection as landingSectionStyles } from "./LandingSectionCard.styles";
import { padStart } from "lodash-es";
import { Box, Paragraph, Section } from "@/components/ui/Blocks";
import { TopicImage } from "@/components/preview/TopicImage";

const { analogyLabel } = formatsUi.landing;
const CLASS_NAMES = {
  root: surface({ padding: "md" }),
  formula: callout({ tone: "formula", size: "formula" }),
  formulaCaption: landingSectionStyles.caption({ place: "formula" }),
  image: coverImage({ height: "lg", rounded: "xl" }),
  badgeRow: flexBox(),
  badge: pill({ tone: "accent", size: "sm" }),
  number: text({ tone: "muted", size: "xs", leading: "none", className: "font-mono-code" }),
  title: heading({ level: "card" }),
  analogy: callout({ tone: "gold" }),
  explanation: text({ className: "whitespace-pre-line" }),
} as const;
/** The section's formula stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

interface SectionFormulaProps {
  readonly formula?: string;
  readonly formulaCaption?: string;
}

/** The formula and, under it, what it says, when the section has one. */
function SectionFormula({ formula, formulaCaption }: SectionFormulaProps) {
  if (!formula) return null;
  return (
    <div className={CLASS_NAMES.formula}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
      <FormulaCaption caption={formulaCaption} />
    </div>
  );
}

interface FormulaCaptionProps {
  readonly caption?: string;
}

function FormulaCaption({ caption }: FormulaCaptionProps) {
  if (!caption) return null;
  return (
    <p className={CLASS_NAMES.formulaCaption}>
      <RichMathText text={caption} />
    </p>
  );
}

function ImageCaption({ caption }: FormulaCaptionProps) {
  if (!caption) return null;
  return (
    <figcaption className={landingSectionStyles.caption()}>
      <RichMathText text={caption} />
    </figcaption>
  );
}

interface SectionFigureProps {
  readonly image?: string;
  readonly title: string;
  readonly imageCaption?: string;
  readonly isReversed: boolean;
}

/** The section's picture, on the side opposite the text, when it has one. */
function SectionFigure({ image, title, imageCaption, isReversed }: SectionFigureProps) {
  if (!image) return null;
  return (
    <div className={landingSectionStyles.figureColumn({ reversed: isReversed })}>
      <figure className={landingSectionStyles.figure()}>
        <TopicImage source={image} fallbackAlt={title} className={CLASS_NAMES.image} />
        <ImageCaption caption={imageCaption} />
      </figure>
    </div>
  );
}

interface LandingSectionCardProps {
  readonly section: LandingSectionBlock;
  readonly index: number;
}

/** The section's badge and number, over its title. */
function SectionHead({ section: { badge, title }, index }: LandingSectionCardProps) {
  const sectionNumber = padStart(String(index + 1), 2, "0");
  return (
    <>
      <div className={CLASS_NAMES.badgeRow}>
        <span className={CLASS_NAMES.badge}>{badge}</span>
        <span className={CLASS_NAMES.number}>{sectionNumber}</span>
      </div>
      <h3 className={CLASS_NAMES.title}>
        <RichMathText text={title} />
      </h3>
    </>
  );
}

/** An everyday picture of the idea, before it is explained. */
const Analogy = ({ analogy }: Pick<LandingSectionBlock, "analogy">) => (
  <div className={CLASS_NAMES.analogy}>
    <strong className={landingSectionStyles.analogyLabel()}>{analogyLabel}</strong>
    <RichMathText text={analogy} />
  </div>
);

/** One section of the landing page; every other one puts its picture on the left. */
export function LandingSectionCard({ section: otherSection, index }: LandingSectionCardProps) {
  const { title, analogy, explanation, formula, formulaCaption, image, imageCaption } = otherSection;
  const isReversed = index % 2 === 1;
  const withImage = Boolean(image);

  return (
    <Section className={CLASS_NAMES.root}>
      <Box className={landingSectionStyles.grid({ withImage })}>
        <Box className={landingSectionStyles.copy({ withImage, reversed: isReversed })}>
          <SectionHead section={otherSection} index={index} />
          <Analogy analogy={analogy} />
          <Paragraph className={CLASS_NAMES.explanation}>
            <RichMathText text={explanation} />
          </Paragraph>
          <SectionFormula formula={formula} formulaCaption={formulaCaption} />
        </Box>

        <SectionFigure image={image} title={title} imageCaption={imageCaption} isReversed={isReversed} />
      </Box>
    </Section>
  );
}
