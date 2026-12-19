"use client";

import React from "react";
import { GiQuillInk } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { poem as s } from "./PoemFormat.styles";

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
  picture: cn(coverImage(), "h-80 object-bottom sm:h-96"),
} as const;

type Poem = TopicContent["poem"];

const PoemHeader = ({ title, subtitle }: Pick<Poem, "title" | "subtitle">) => (
  <header>
    <span className={CLASS_NAMES.eyebrow}>
      <GiQuillInk className={ICON_SIZES.md} /> {eyebrowText}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={s.subtitle()}>{subtitle}</p>
  </header>
);

function Stanza({ lines }: { readonly lines: readonly string[] }) {
  const stanzaLines = lines.map((line, lineIndex) => <p key={lineIndex}>{line}</p>);
  return <div className={CLASS_NAMES.stanza}>{stanzaLines}</div>;
}

/** What the poem's images stand for in the topic. */
const LiteraryNote = ({ literaryNote }: Pick<Poem, "literaryNote">) => (
  <div className={CLASS_NAMES.note}>
    <strong className={s.noteLabel()}>{noteHeading}</strong>
    <RichMathText text={literaryNote} />
  </div>
);

const PoemPicture = ({ image, title }: Pick<Poem, "image" | "title">) => (
  <aside className={s.aside()}>
    <div className={CLASS_NAMES.pictureCard}>
      <div className={CLASS_NAMES.pictureFrame}>
        <img src={image} alt={title} className={CLASS_NAMES.picture} />
        <div className={s.vignette()} />
      </div>
    </div>
  </aside>
);

/** The topic as a poem, with a note on its images and a picture beside it. */
export function PoemFormat({ topic }: { readonly topic: TopicContent }) {
  const { title, subtitle, stanzas, literaryNote, image } = topic.poem;
  const stanzaBlocks = stanzas.map(({ lines }, stanzaIndex) => <Stanza key={stanzaIndex} lines={lines} />);
  return (
    <article className={CLASS_NAMES.root}>
      <div className={s.layout()}>
        <div className={CLASS_NAMES.words}>
          <PoemHeader title={title} subtitle={subtitle} />
          <div className={s.stanzas()}>{stanzaBlocks}</div>
          <LiteraryNote literaryNote={literaryNote} />
        </div>
        <PoemPicture image={image} title={title} />
      </div>
    </article>
  );
}
