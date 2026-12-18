"use client";

import React from "react";
import { GiOpenBook } from "react-icons/gi";
import type { ShortStoryIntermezzo, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, heading, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { ShortStoryBar, useScrollPercent } from "./ShortStoryBar";
import { StoryMappingSection } from "./StoryMappingSection";
import { shortStory as s } from "./ShortStoryFormat.styles";

const ui = formatsUi.shortStory;
const WORDS_PER_MINUTE = 185;
const INTERMEZZO_IMAGE_CLASS_NAME = cn(coverImage({ rounded: "2xl" }), "h-60 sm:h-72");

const readingMinutesOf = (paragraphs: readonly string[]) => {
  const wordCount = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(wordCount / WORDS_PER_MINUTE));
};

/** A picture and a quote set between paragraphs. */
function Intermezzo({ intermezzo }: { readonly intermezzo?: ShortStoryIntermezzo }) {
  if (!intermezzo) return null;
  const { image, caption, quote } = intermezzo;
  return (
    <figure className="my-10 py-3">
      <div className={surface({ clip: true, className: "p-2.5" })}>
        <img src={image} alt={caption} className={INTERMEZZO_IMAGE_CLASS_NAME} />
      </div>
      <blockquote className={s.quote()}>“{quote}”</blockquote>
      <figcaption className={s.caption()}>{caption}</figcaption>
    </figure>
  );
}

export function ShortStoryFormat({ topic }: { readonly topic: TopicContent }) {
  const { title: topicTitle, shortStory } = topic;
  const { paragraphs, intermezzos, bgImage, title, subtitle, setting, mappings } = shortStory;
  const scrollPercent = useScrollPercent();
  const totalMinutes = readingMinutesOf(paragraphs);
  const intermezzoByParagraph = new Map(intermezzos.map((intermezzo) => [intermezzo.afterParagraphIndex, intermezzo]));
  const backdropStyle = { backgroundImage: `url('${bgImage}')` };
  const storyParagraphs = paragraphs.map((paragraph, idx) => (
    <React.Fragment key={idx}>
      <p className={s.para({ dropcap: idx === 0 })}>{paragraph}</p>
      <Intermezzo intermezzo={intermezzoByParagraph.get(idx)} />
    </React.Fragment>
  ));

  return (
    <div className="relative">
      <ShortStoryBar scrollPercent={scrollPercent} totalMinutes={totalMinutes} />

      <div className={s.backdrop()} style={backdropStyle} />

      <article className={container({ width: "3xl", pad: "top" })}>
        <header className={s.header()}>
          <span className={s.badge()}>
            <GiOpenBook className="h-3.5 w-3.5" /> {ui.badgePrefix}
            {totalMinutes}
            {ui.badgeSuffix}
          </span>
          <h1 className={heading({ level: "page", className: "mt-4" })}>{title}</h1>
          <p className={s.subtitle()}>{subtitle}</p>
          <p className={s.setting()}>
            {ui.settingPrefix} {setting}
          </p>
        </header>

        <div className={s.prose()}>{storyParagraphs}</div>

        <StoryMappingSection topicTitle={topicTitle} mappings={mappings} />
      </article>
    </div>
  );
}
