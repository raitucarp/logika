"use client";

import React from "react";
import { GiWaves } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { stream as s } from "./StreamFormat.styles";

export function StreamOfConsciousnessFormat({ topic }: { topic: TopicContent }) {
  const { streamOfConsciousness: soc } = topic;
  const numerals = ["I", "II", "III", "IV"];

  return (
    <article className={container({ width: "3xl", pad: "top" })}>
      <header className={s.header()}>
        <div>
          <span className={eyebrow({ tone: "secondary", size: "wide" })}>
            <GiWaves className="h-4 w-4" /> {formatsUi.stream.eyebrow}
          </span>
          <h1 className={heading({ level: "page", className: "mt-3" })}>{soc.title}</h1>
          <p className={s.subtitle()}>{soc.subtitle}</p>
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={formatsUi.stream.image} alt={formatsUi.stream.imageAlt} className={coverImage({ height: "banner", rounded: "2xl" })} />
        </div>
      </header>

      <div className={s.paragraphs()}>
        {soc.paragraphs.map((p, idx) => (
          <section key={idx} className={surface({ ambient: true, padding: "xl", className: "space-y-4" })}>
            <div className="flex items-center gap-3">
              <span className={s.numeral()}>{numerals[idx] ?? idx + 1}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <p className="text-left sm:text-justify">
              <RichMathText text={p} />
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
