"use client";

import React from "react";
import type { LandingSectionBlock } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { callout, coverImage, heading, pill, surface, text } from "@/components/ui/recipes";
import { landingSection as s } from "./LandingSectionCard.styles";

const { analogyLabel } = formatsUi.landing;
const CLASS_NAMES = {
  root: surface({ padding: "md" }),
  formula: callout({ tone: "formula", size: "formula" }),
  formulaCaption: s.caption({ place: "formula" }),
  image: coverImage({ height: "lg", rounded: "xl" }),
  badgeRow: "flex items-center gap-2",
  badge: pill({ tone: "accent", size: "sm" }),
  number: "font-mono-code text-[11px] text-ink-muted",
  title: heading({ level: "card" }),
  analogy: callout({ tone: "gold" }),
  explanation: text({ className: "whitespace-pre-line" }),
} as const;
/** The section's formula stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

/** The formula and, under it, what it says, when the section has one. */
function SectionFormula({ formula, formulaCaption }: { readonly formula?: string; readonly formulaCaption?: string }) {
  if (!formula) return null;
  return (
    <div className={CLASS_NAMES.formula}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
      <FormulaCaption caption={formulaCaption} />
    </div>
  );
}

function FormulaCaption({ caption }: { readonly caption?: string }) {
  if (!caption) return null;
  return (
    <p className={CLASS_NAMES.formulaCaption}>
      <RichMathText text={caption} />
    </p>
  );
}

function ImageCaption({ caption }: { readonly caption?: string }) {
  if (!caption) return null;
  return (
    <figcaption className={s.caption()}>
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
    <div className={s.figureCol({ reversed: isReversed })}>
      <figure className={s.figure()}>
        <img src={image} alt={title} className={CLASS_NAMES.image} />
        <ImageCaption caption={imageCaption} />
      </figure>
    </div>
  );
}

interface LandingSectionCardProps {
  readonly sec: LandingSectionBlock;
  readonly idx: number;
}

/** The section's badge and number, over its title. */
function SectionHead({ sec: { badge, title }, idx }: LandingSectionCardProps) {
  const sectionNumber = String(idx + 1).padStart(2, "0");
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
    <strong className={s.analogyLabel()}>{analogyLabel}</strong>
    <RichMathText text={analogy} />
  </div>
);

/** One section of the landing page; every other one puts its picture on the left. */
export function LandingSectionCard({ sec, idx }: LandingSectionCardProps) {
  const { title, analogy, explanation, formula, formulaCaption, image, imageCaption } = sec;
  const isReversed = idx % 2 === 1;
  const withImage = Boolean(image);

  return (
    <section className={CLASS_NAMES.root}>
      <div className={s.grid({ withImage })}>
        <div className={s.copy({ withImage, reversed: isReversed })}>
          <SectionHead sec={sec} idx={idx} />
          <Analogy analogy={analogy} />
          <p className={CLASS_NAMES.explanation}>
            <RichMathText text={explanation} />
          </p>
          <SectionFormula formula={formula} formulaCaption={formulaCaption} />
        </div>

        <SectionFigure image={image} title={title} imageCaption={imageCaption} isReversed={isReversed} />
      </div>
    </section>
  );
}
