"use client";

import React from "react";
import { GiWaves } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { stream as s } from "./StreamFormat.styles";

const ui = formatsUi.stream;
const ROMAN_NUMERALS = ["I", "II", "III", "IV"];

/** One movement of the stream, headed by its roman numeral (or plain number past the fourth). */
function StreamParagraph({ paragraph, idx }: { readonly paragraph: string; readonly idx: number }) {
  const numeral = ROMAN_NUMERALS[idx] ?? idx + 1;
  return (
    <section className={surface({ ambient: true, padding: "xl", className: "space-y-4" })}>
      <div className="flex items-center gap-3">
        <span className={s.numeral()}>{numeral}</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <p className="text-left sm:text-justify">
        <RichMathText text={paragraph} />
      </p>
    </section>
  );
}

export function StreamOfConsciousnessFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, streamOfConsciousness } = topic;
  const { title, subtitle, paragraphs } = streamOfConsciousness;
  const ornamentImage = topicOrnament(slug, "kesadaran");
  const streamParagraphs = paragraphs.map((paragraph, idx) => <StreamParagraph key={idx} paragraph={paragraph} idx={idx} />);

  return (
    <article className={container({ width: "3xl", pad: "top" })}>
      <header className={s.header()}>
        <div>
          <span className={eyebrow({ tone: "secondary", size: "wide" })}>
            <GiWaves className="h-4 w-4" /> {ui.eyebrow}
          </span>
          <h1 className={heading({ level: "page", className: "mt-3" })}>{title}</h1>
          <p className={s.subtitle()}>{subtitle}</p>
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ornamentImage} alt={ui.imageAlt} className={coverImage({ height: "banner", rounded: "2xl" })} />
        </div>
      </header>

      <div className={s.paragraphs()}>{streamParagraphs}</div>
    </article>
  );
}
