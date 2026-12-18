"use client";

import React from "react";
import type { LandingSectionBlock } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { callout, coverImage, heading, pill, surface, text } from "@/components/ui/recipes";
import { landingSection as s } from "./LandingSectionCard.styles";

/** The formula and, under it, what it says, when the section has one. */
function SectionFormula({ formula, formulaCaption }: { readonly formula?: string; readonly formulaCaption?: string }) {
  if (!formula) return null;
  return (
    <div className={callout({ tone: "formula", size: "formula" })}>
      <MathTex tex={formula} display />
      <FormulaCaption caption={formulaCaption} />
    </div>
  );
}

function FormulaCaption({ caption }: { readonly caption?: string }) {
  if (!caption) return null;
  return (
    <p className={s.caption({ place: "formula" })}>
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
        <img src={image} alt={title} className={coverImage({ height: "lg", rounded: "xl" })} />
        <ImageCaption caption={imageCaption} />
      </figure>
    </div>
  );
}

interface LandingSectionCardProps {
  readonly sec: LandingSectionBlock;
  readonly idx: number;
}

/** One section of the landing page; every other one puts its picture on the left. */
export function LandingSectionCard({ sec, idx }: LandingSectionCardProps) {
  const { badge, title, analogy, explanation, formula, formulaCaption, image, imageCaption } = sec;
  const isReversed = idx % 2 === 1;
  const withImage = Boolean(image);
  const sectionNumber = String(idx + 1).padStart(2, "0");

  return (
    <section className={surface({ padding: "md" })}>
      <div className={s.grid({ withImage })}>
        <div className={s.copy({ withImage, reversed: isReversed })}>
          <div className="flex items-center gap-2">
            <span className={pill({ tone: "accent", size: "sm" })}>{badge}</span>
            <span className="font-mono-code text-[11px] text-ink-muted">{sectionNumber}</span>
          </div>

          <h3 className={heading({ level: "card" })}>
            <RichMathText text={title} />
          </h3>

          <div className={callout({ tone: "gold" })}>
            <strong className={s.analogyLabel()}>{formatsUi.landing.analogyLabel}</strong>
            <RichMathText text={analogy} />
          </div>

          <p className={text({ className: "whitespace-pre-line" })}>
            <RichMathText text={explanation} />
          </p>

          <SectionFormula formula={formula} formulaCaption={formulaCaption} />
        </div>

        <SectionFigure image={image} title={title} imageCaption={imageCaption} isReversed={isReversed} />
      </div>
    </section>
  );
}
