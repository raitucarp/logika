"use client";

import React from "react";
import { GiOpenBook } from "react-icons/gi";
import type { ShortStoryIntermezzo, TopicContent, TopicFor } from "@/data/topic-schema";
import { ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, heading, surface } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import { ShortStoryBar, useScrollPercent } from "./ShortStoryBar";
import { StoryMappingSection } from "./StoryMappingSection";
import { shortStory as shortStoryStyles } from "./ShortStoryFormat.styles";
import { join, split, filter, map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";
import { TopicImage } from "@/components/preview/TopicImage";
import { previewStandInOf } from "@/data/section-preview";

const ui = formatsUi.shortStory;
const WORDS_PER_MINUTE = 185;
/** A preview topic's backdrop is not painted yet: the page keeps its plain paper colour. */
const PAPER_BACKDROP = {};
const CLASS_NAMES = {
  root: "relative",
  story: container({ width: "3xl", pad: "top" }),
  title: heading({ level: "page", className: "mt-4" }),
  intermezzo: "my-10 py-3",
  intermezzoFrame: surface({ clip: true, className: "p-2.5" }),
  intermezzoImage: joinClassNames(coverImage({ rounded: "2xl" }), "h-60 sm:h-72"),
} as const;

const readingMinutesOf = (paragraphs: readonly string[]) => {
  const wordCount = filter(split(join(paragraphs, " "), /\s+/), Boolean).length;
  return Math.max(2, Math.round(wordCount / WORDS_PER_MINUTE));
};

interface IntermezzoProps {
  readonly intermezzo?: ShortStoryIntermezzo;
}

/** A picture and a quote set between paragraphs. */
function Intermezzo({ intermezzo }: IntermezzoProps) {
  if (!intermezzo) return null;
  const { image, caption, quote } = intermezzo;
  return (
    <figure className={CLASS_NAMES.intermezzo}>
      <div className={CLASS_NAMES.intermezzoFrame}>
        <TopicImage source={image} fallbackAlt={caption} className={CLASS_NAMES.intermezzoImage} />
      </div>
      <blockquote className={shortStoryStyles.quote()}>“{quote}”</blockquote>
      <figcaption className={shortStoryStyles.caption()}>{caption}</figcaption>
    </figure>
  );
}

type ShortStory = TopicContent["shortStory"];

interface StoryHeaderProps {
  readonly story: ShortStory;
  readonly totalMinutes: number;
}

/** How long the story takes, its title, and where it happens. */
const StoryHeader = ({ story: { title, subtitle, setting }, totalMinutes }: StoryHeaderProps) => (
  <header className={shortStoryStyles.header()}>
    <span className={shortStoryStyles.badge()}>
      <GiOpenBook className={ICON_SIZES.sm} /> {ui.badgePrefix}
      {totalMinutes}
      {ui.badgeSuffix}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={shortStoryStyles.subtitle()}>{subtitle}</p>
    <p className={shortStoryStyles.setting()}>
      {ui.settingPrefix} {setting}
    </p>
  </header>
);

/** The story itself, with its pictures between the paragraphs they follow. */
function StoryProse({ story: { paragraphs, intermezzos } }: Pick<StoryHeaderProps, "story">) {
  const toParagraphEntry = (intermezzo: ShortStoryIntermezzo): [number, ShortStoryIntermezzo] => [
    intermezzo.afterParagraphIndex,
    intermezzo,
  ];
  const intermezzoByParagraph = new Map(map(intermezzos, toParagraphEntry));
  const renderStoryParagraph = (paragraph: string, index: number) => {
    const isOpening = index === 0;
    return (
      <React.Fragment key={index}>
        <p className={shortStoryStyles.para({ dropcap: isOpening })}>{paragraph}</p>
        <Intermezzo intermezzo={intermezzoByParagraph.get(index)} />
      </React.Fragment>
    );
  };
  const storyParagraphs = map(paragraphs, renderStoryParagraph);
  return <div className={shortStoryStyles.prose()}>{storyParagraphs}</div>;
}

interface ShortStoryFormatProps {
  readonly topic: TopicFor<"shortStory">;
}

/** The topic as a short story, with a reading bar on top and a key to its symbols at the end. */
export function ShortStoryFormat({ topic }: ShortStoryFormatProps) {
  const { title: topicTitle, shortStory } = topic;
  const { paragraphs, backgroundImage, mappings } = shortStory;
  const scrollPercent = useScrollPercent();
  const totalMinutes = readingMinutesOf(paragraphs);
  const isBackdropPainted = previewStandInOf(backgroundImage) === undefined;
  const backdropStyle = isBackdropPainted ? { backgroundImage: `url('${backgroundImage}')` } : PAPER_BACKDROP;

  return (
    <Box className={CLASS_NAMES.root}>
      <ShortStoryBar scrollPercent={scrollPercent} totalMinutes={totalMinutes} />
      <Box className={shortStoryStyles.backdrop()} style={backdropStyle} />
      <Article className={CLASS_NAMES.story}>
        <StoryHeader story={shortStory} totalMinutes={totalMinutes} />
        <StoryProse story={shortStory} />
        <StoryMappingSection topicTitle={topicTitle} mappings={mappings} />
      </Article>
    </Box>
  );
}
