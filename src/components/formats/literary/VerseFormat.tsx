"use client";

import React, { useState } from "react";
import { GiScrollUnfurled } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, heading, surface, text } from "@/components/ui/recipes";
import { verse as s } from "./VerseFormat.styles";

export function VerseFormat({ topic }: { topic: TopicContent }) {
  const { verse } = topic;
  const ui = formatsUi.verse;
  const [showGloss, setShowGloss] = useState(false);

  return (
    <article className={container({ width: "3xl", pad: "top" })}>
      <div className={surface({ ambient: true, radius: "hero", className: "p-7 sm:p-12" })}>
        <div className="mb-8 overflow-hidden rounded-2xl">
          <img src={ui.image} alt={ui.imageAlt} className={coverImage({ height: "banner" })} />
        </div>
        <header className={s.header()}>
          <GiScrollUnfurled className="mx-auto mb-3 h-7 w-7 text-gold" />
          <div className={s.kicker()}>{ui.kicker}</div>
          <h1 className={heading({ level: "format", spacing: "normal" })}>{verse.surahTitle}</h1>
          <p className={text({ tone: "muted", leading: "none", className: "mt-2" })}>{verse.subtitle}</p>
          <p className={s.invocation()}>“{verse.invocation}”</p>
          <button
            type="button"
            onClick={() => setShowGloss((v) => !v)}
            className={s.toggle()}
          >
            {showGloss ? ui.hideGlossLabel : ui.showGlossLabel}
          </button>
        </header>

        <ol className="mt-8 space-y-6">
          {verse.verses.map((v) => (
            <li key={v.number} className="space-y-2">
              <div className="flex items-start gap-4">
                <span className={s.number()}>{v.number}</span>
                <p className="font-literary text-xl leading-[1.9]"><RichMathText text={v.text} /></p>
              </div>
              {showGloss && (
                <p className={text({ tone: "muted", size: "sm", className: "ml-12" })}>
                  <em>{ui.glossPrefix}</em> <RichMathText text={v.gloss} />
                </p>
              )}
            </li>
          ))}
        </ol>

        <footer className={s.footer()}>
          {verse.closingReflection}
        </footer>
      </div>
    </article>
  );
}
