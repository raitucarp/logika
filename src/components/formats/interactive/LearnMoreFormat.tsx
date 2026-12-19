"use client";

import React, { useState } from "react";
import { GiSpellBook } from "react-icons/gi";
import { PiArrowSquareOutBold, PiCodeBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { ExcerptText, LearnBlock, SourceExcerpts } from "./LearnMoreParts";
import { learnMore as s } from "./LearnMoreFormat.styles";

const ui = formatsUi.learnMore;

/** The button that shows or hides the source excerpts, when the topic has any. */
function SourceToggle({ hasExcerpts, isShown, onToggle }: { readonly hasExcerpts: boolean; readonly isShown: boolean; readonly onToggle: () => void }) {
  if (!hasExcerpts) return null;
  const toggleLabel = isShown ? ui.hideSourceLabel : ui.showSourceLabel;
  return (
    <button type="button" onClick={onToggle} className={s.toggle()}>
      <PiCodeBold className="h-3.5 w-3.5" />
      {toggleLabel}
    </button>
  );
}

export function LearnMoreFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, title, githubUrl, learnMore } = topic;
  const ornamentImage = topicOrnament(slug, "pelajari");
  const { introNote, blocks, sourceExcerpts = [] } = learnMore;
  const [isSourceShown, setIsSourceShown] = useState(false);
  const toggleSource = () => setIsSourceShown((wasShown) => !wasShown);
  const hasExcerpts = sourceExcerpts.length > 0;
  const learnBlocks = blocks.map((block, idx) => <LearnBlock key={idx} block={block} />);

  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <header className={s.header()}>
        <div className={s.headerRow()}>
          <div>
            <span className={eyebrow()}>
              <GiSpellBook className="h-4 w-4" /> {ui.eyebrow}
            </span>
            <h1 className={heading({ level: "format", spacing: "normal" })}>{title}</h1>
            <p className={text({ leading: "none", className: "mt-2" })}>
              <ExcerptText text={introNote} />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <SourceToggle hasExcerpts={hasExcerpts} isShown={isSourceShown} onToggle={toggleSource} />
            <a href={githubUrl} target="_blank" rel="noreferrer" className={s.external()}>
              {ui.externalSourceLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ornamentImage} alt={ui.imageAlt} className={coverImage({ height: "banner", rounded: "2xl" })} />
        </div>
      </header>

      <SourceExcerpts excerpts={sourceExcerpts} isShown={isSourceShown} />

      <div className="mt-8 space-y-5">{learnBlocks}</div>
    </article>
  );
}
