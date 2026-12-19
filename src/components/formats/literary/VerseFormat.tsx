"use client";

import React, { useState } from "react";
import { GiScrollUnfurled } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, heading, surface, text } from "@/components/ui/recipes";
import { verse as s } from "./VerseFormat.styles";

const ui = formatsUi.verse;

type VerseItem = TopicContent["verse"]["verses"][number];

function Gloss({ isShown, gloss }: { readonly isShown: boolean; readonly gloss: string }) {
  if (!isShown) return null;
  return (
    <p className={text({ tone: "muted", size: "sm", className: "ml-12" })}>
      <em>{ui.glossPrefix}</em> <RichMathText text={gloss} />
    </p>
  );
}

function VerseLine({ item: { number, text: verseText, gloss }, isGlossShown }: { readonly item: VerseItem; readonly isGlossShown: boolean }) {
  return (
    <li className="space-y-2">
      <div className="flex items-start gap-4">
        <span className={s.number()}>{number}</span>
        <p className="font-literary text-xl leading-[1.9]">
          <RichMathText text={verseText} />
        </p>
      </div>
      <Gloss isShown={isGlossShown} gloss={gloss} />
    </li>
  );
}

export function VerseFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, verse } = topic;
  const ornamentImage = topicOrnament(slug, "ayat");
  const { surahTitle, subtitle, invocation, verses, closingReflection } = verse;
  const [isGlossShown, setIsGlossShown] = useState(false);
  const toggleGloss = () => setIsGlossShown((wasShown) => !wasShown);
  const glossLabel = isGlossShown ? ui.hideGlossLabel : ui.showGlossLabel;
  const verseLines = verses.map((item) => <VerseLine key={item.number} item={item} isGlossShown={isGlossShown} />);

  return (
    <article className={container({ width: "3xl", pad: "top" })}>
      <div className={surface({ ambient: true, radius: "hero", className: "p-7 sm:p-12" })}>
        <div className="mb-8 overflow-hidden rounded-2xl">
          <img src={ornamentImage} alt={ui.imageAlt} className={coverImage({ height: "banner" })} />
        </div>
        <header className={s.header()}>
          <GiScrollUnfurled className="mx-auto mb-3 h-7 w-7 text-gold" />
          <div className={s.kicker()}>{ui.kicker}</div>
          <h1 className={heading({ level: "format", spacing: "normal" })}>{surahTitle}</h1>
          <p className={text({ tone: "muted", leading: "none", className: "mt-2" })}>{subtitle}</p>
          <p className={s.invocation()}>“{invocation}”</p>
          <button type="button" onClick={toggleGloss} className={s.toggle()}>
            {glossLabel}
          </button>
        </header>

        <ol className="mt-8 space-y-6">{verseLines}</ol>

        <footer className={s.footer()}>{closingReflection}</footer>
      </div>
    </article>
  );
}
