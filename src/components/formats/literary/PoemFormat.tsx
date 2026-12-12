"use client";

import React from "react";
import { GiQuillInk } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { poem as s } from "./PoemFormat.styles";

export function PoemFormat({ topic }: { topic: TopicContent }) {
  const { poem } = topic;
  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <div className={s.layout()}>
        <div className="space-y-8 md:col-span-7">
          <header>
            <span className={eyebrow({ size: "wide" })}>
              <GiQuillInk className="h-4 w-4" /> {formatsUi.poem.eyebrow}
            </span>
            <h1 className={heading({ level: "page", className: "mt-3" })}>{poem.title}</h1>
            <p className={s.subtitle()}>{poem.subtitle}</p>
          </header>

          <div className={s.stanzas()}>
            {poem.stanzas.map((stanza, sIdx) => (
              <div key={sIdx} className="space-y-1">
                {stanza.lines.map((line, lIdx) => <p key={lIdx}>{line}</p>)}
              </div>
            ))}
          </div>

          <div className={surface({ variant: "inset", radius: "2xl", className: "p-5 text-sm leading-relaxed text-ink-soft" })}>
            <strong className={s.noteLabel()}>
              {formatsUi.poem.noteHeading}
            </strong>
            <RichMathText text={poem.literaryNote} />
          </div>
        </div>

        <aside className={s.aside()}>
          <div className={surface({ clip: true, className: "relative p-3" })}>
            <div className="relative overflow-hidden rounded-2xl">
              <img src={poem.image} alt={poem.title} className={cn(coverImage(), "h-80 object-bottom sm:h-96")} />
              <div className={s.vignette()} />
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
