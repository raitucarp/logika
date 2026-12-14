"use client";

import React, { useState } from "react";
import { GiSpellBook } from "react-icons/gi";
import { PiArrowSquareOutBold, PiCodeBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { learnMore as s } from "./LearnMoreFormat.styles";

function ExcerptText({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith("$") && part.endsWith("$") ? (
          <MathTex key={idx} tex={part.slice(1, -1)} />
        ) : (
          <RichMathText key={idx} text={part} />
        )
      )}
    </>
  );
}

export function LearnMoreFormat({ topic }: { topic: TopicContent }) {
  const { learnMore } = topic;
  const ui = formatsUi.learnMore;
  const badges = ui.badges as Record<string, string>;
  const tags = ui.tags as Record<string, string>;
  const [showSource, setShowSource] = useState(false);

  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <header className={s.header()}>
        <div className={s.headerRow()}>
          <div>
            <span className={eyebrow()}>
              <GiSpellBook className="h-4 w-4" /> {ui.eyebrow}
            </span>
            <h1 className={heading({ level: "format", spacing: "normal" })}>{topic.title}</h1>
            <p className={text({ leading: "none", className: "mt-2" })}>
              <ExcerptText text={learnMore.introNote} />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {learnMore.sourceExcerpts && learnMore.sourceExcerpts.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSource((v) => !v)}
                className={s.toggle()}
              >
                <PiCodeBold className="h-3.5 w-3.5" />
                {showSource ? ui.hideSourceLabel : ui.showSourceLabel}
              </button>
            )}
            <a
              href={topic.githubUrl}
              target="_blank"
              rel="noreferrer"
              className={s.external()}
            >
              {ui.externalSourceLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ui.image} alt={ui.imageAlt} className={coverImage({ height: "banner", rounded: "2xl" })} />
        </div>
      </header>

      {showSource && learnMore.sourceExcerpts && learnMore.sourceExcerpts.length > 0 && (
        <section className={surface({ variant: "inset", radius: "2xl", padding: "compact", className: "mt-6 space-y-4" })}>
          <h2 className={s.sourceTitle()}>
            {ui.sourceSectionTitle}
          </h2>
          {learnMore.sourceExcerpts.map((ex, idx) => (
            <div key={idx} className={surface({ variant: "plain", radius: "xl", padding: "sm", className: "space-y-2" })}>
              <h3 className="font-display text-base font-bold">{ex.heading}</h3>
              <p className={text()}>
                <ExcerptText text={ex.text} />
              </p>
              {ex.formula && (
                <div className={s.formula({ tone: "compact" })}>
                  <MathTex tex={ex.formula} display />
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      <div className="mt-8 space-y-5">
        {learnMore.blocks.map((block, idx) => {
          if (block.kind === "paragraph") {
            return (
              <div key={idx} className="space-y-2">
                <p className={s.paragraph()}><RichMathText text={block.body} /></p>
                {block.formula && (
                  <div className={s.formula({ tone: "surface" })}>
                    <MathTex tex={block.formula} display />
                  </div>
                )}
              </div>
            );
          }

          const badge = badges[block.kind] ?? block.kind;
          const showTitle = block.title && block.title.toLowerCase() !== badge.toLowerCase();

          return (
            <div key={idx} className={surface({ radius: "2xl", padding: "compact", className: "space-y-2.5" })}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={s.badge({ highlight: block.kind === "defn" || block.kind === "prop" })}>{badge}</span>
                {showTitle && <span className="font-display text-lg font-bold"><RichMathText text={block.title!} /></span>}
                {block.tag && (
                  <span className={s.tag()}>
                    {tags[block.tag] ?? block.tag}
                  </span>
                )}
              </div>
              <p className={text({ className: "sm:text-base" })}><RichMathText text={block.body} /></p>
              {block.formula && (
                <div className={s.formula()}>
                  <MathTex tex={block.formula} display />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
