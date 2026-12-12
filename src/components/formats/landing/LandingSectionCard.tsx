"use client";

import React from "react";
import type { LandingSectionBlock } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { callout, coverImage, heading, pill, surface, text } from "@/components/ui/recipes";
import { landingSection as s } from "./LandingSectionCard.styles";

export function LandingSectionCard({
  sec,
  idx,
}: {
  sec: LandingSectionBlock;
  idx: number;
}) {
  const reversed = idx % 2 === 1;
  const withImage = Boolean(sec.image);

  return (
    <section className={surface({ padding: "md" })}>
      <div className={s.grid({ withImage })}>
        <div className={s.copy({ withImage, reversed })}>
          <div className="flex items-center gap-2">
            <span className={pill({ tone: "accent", size: "sm" })}>{sec.badge}</span>
            <span className="font-mono-code text-[11px] text-ink-muted">
              {String(idx + 1).padStart(2, "0")}
            </span>
          </div>

          <h3 className={heading({ level: "card" })}>
            <RichMathText text={sec.title} />
          </h3>

          <div className={callout({ tone: "gold" })}>
            <strong className={s.analogyLabel()}>{formatsUi.landing.analogyLabel}</strong>
            <RichMathText text={sec.analogy} />
          </div>

          <p className={text({ className: "whitespace-pre-line" })}>
            <RichMathText text={sec.explanation} />
          </p>

          {sec.formula && (
            <div className={callout({ tone: "formula", size: "formula" })}>
              <MathTex tex={sec.formula} display />
              {sec.formulaCaption && (
                <p className={s.caption({ place: "formula" })}>
                  <RichMathText text={sec.formulaCaption} />
                </p>
              )}
            </div>
          )}
        </div>

        {sec.image && (
          <div className={s.figureCol({ reversed })}>
            <figure className={s.figure()}>
              <img src={sec.image} alt={sec.title} className={coverImage({ height: "lg", rounded: "xl" })} />
              {sec.imageCaption && (
                <figcaption className={s.caption()}>
                  <RichMathText text={sec.imageCaption} />
                </figcaption>
              )}
            </figure>
          </div>
        )}
      </div>
    </section>
  );
}
