"use client";

import React from "react";
import { GiQuillInk } from "react-icons/gi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import { poem as poemStyles } from "./PoemFormat.styles";
import type { PoemStanza } from "@/data/schema/format-items";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";
import { TopicImage } from "@/components/preview/TopicImage";

const { eyebrow: eyebrowText, noteHeading } = formatsUi.poem;
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "top" }),
  words: "space-y-8 md:col-span-7",
  eyebrow: eyebrow({ size: "wide" }),
  title: heading({ level: "page", className: "mt-3" }),
  stanza: "space-y-1",
  note: surface({ variant: "inset", radius: "2xl", className: "p-5 text-sm leading-relaxed text-ink-soft" }),
  pictureCard: surface({ clip: true, className: "relative p-3" }),
  pictureFrame: "relative overflow-hidden rounded-2xl",
  picture: joinClassNames(coverImage(), "h-80 object-bottom sm:h-96"),
} as const;

type Poem = TopicContent["poem"];

type PoemHeaderProps = Pick<Poem, "title" | "subtitle">;

const PoemHeader = ({ title, subtitle }: PoemHeaderProps) => (
  <header>
    <span className={CLASS_NAMES.eyebrow}>
      <GiQuillInk className={ICON_SIZES.md} /> {eyebrowText}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={poemStyles.subtitle()}>{subtitle}</p>
  </header>
);

const renderStanzaLine = (line: string, lineIndex: number) => <p key={lineIndex}>{line}</p>;

function Stanza({ lines }: PoemStanza) {
  const stanzaLines = map(lines, renderStanzaLine);
  return <div className={CLASS_NAMES.stanza}>{stanzaLines}</div>;
}

/** What the poem's images stand for in the topic. */
const LiteraryNote = ({ literaryNote }: Pick<Poem, "literaryNote">) => (
  <div className={CLASS_NAMES.note}>
    <strong className={poemStyles.noteLabel()}>{noteHeading}</strong>
    <RichMathText text={literaryNote} />
  </div>
);

type PoemPictureProps = Pick<Poem, "image" | "title">;

const PoemPicture = ({ image, title }: PoemPictureProps) => (
  <aside className={poemStyles.aside()}>
    <div className={CLASS_NAMES.pictureCard}>
      <div className={CLASS_NAMES.pictureFrame}>
        <TopicImage source={image} fallbackAlt={title} className={CLASS_NAMES.picture} />
        <div className={poemStyles.vignette()} />
      </div>
    </div>
  </aside>
);

const renderStanzaBlock = ({ lines }: PoemStanza, stanzaIndex: number) => <Stanza key={stanzaIndex} lines={lines} />;

interface PoemFormatProps {
  readonly topic: TopicFor<"poem">;
}

/** The topic as a poem, with a note on its images and a picture beside it. */
export function PoemFormat({ topic }: PoemFormatProps) {
  const { title, subtitle, stanzas, literaryNote, image } = topic.poem;
  const stanzaBlocks = map(stanzas, renderStanzaBlock);
  return (
    <Article className={CLASS_NAMES.root}>
      <Box className={poemStyles.layout()}>
        <Box className={CLASS_NAMES.words}>
          <PoemHeader title={title} subtitle={subtitle} />
          <Box className={poemStyles.stanzas()}>{stanzaBlocks}</Box>
          <LiteraryNote literaryNote={literaryNote} />
        </Box>
        <PoemPicture image={image} title={title} />
      </Box>
    </Article>
  );
}
