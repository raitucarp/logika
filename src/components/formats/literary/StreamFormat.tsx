"use client";

import React from "react";
import { GiWaves } from "react-icons/gi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, eyebrow, flexBox, heading, surface } from "@/components/ui/recipes";
import { stream as streamStyles } from "./StreamFormat.styles";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

const ui = formatsUi.stream;
const ROMAN_NUMERALS = ["I", "II", "III", "IV"];
const CLASS_NAMES = {
  root: container({ width: "3xl", pad: "top" }),
  eyebrow: eyebrow({ tone: "secondary", size: "wide" }),
  title: heading({ level: "page", className: "mt-3" }),
  bannerFrame: surface({ padding: "frame", clip: true }),
  banner: coverImage({ height: "banner", rounded: "2xl" }),
  movement: surface({ ambient: true, padding: "xl", className: "space-y-4" }),
  movementHead: flexBox({ gap: "3" }),
  movementRule: "h-px flex-1 bg-line",
  movementText: "text-left sm:text-justify",
} as const;

interface StreamParagraphProps {
  readonly paragraph: string;
  readonly index: number;
}

/** One movement of the stream, headed by its roman numeral (or plain number past the fourth). */
function StreamParagraph({ paragraph, index }: StreamParagraphProps) {
  const numeral = ROMAN_NUMERALS[index] ?? index + 1;
  return (
    <section className={CLASS_NAMES.movement}>
      <div className={CLASS_NAMES.movementHead}>
        <span className={streamStyles.numeral()}>{numeral}</span>
        <span className={CLASS_NAMES.movementRule} />
      </div>
      <p className={CLASS_NAMES.movementText}>
        <RichMathText text={paragraph} />
      </p>
    </section>
  );
}

type Stream = TopicContent["streamOfConsciousness"];

type StreamHeaderProps = Pick<Stream, "title" | "subtitle"> & { readonly ornamentImage: string };

const StreamHeader = ({ title, subtitle, ornamentImage }: StreamHeaderProps) => (
  <header className={streamStyles.header()}>
    <div>
      <span className={CLASS_NAMES.eyebrow}>
        <GiWaves className={ICON_SIZES.md} /> {ui.eyebrow}
      </span>
      <h1 className={CLASS_NAMES.title}>{title}</h1>
      <p className={streamStyles.subtitle()}>{subtitle}</p>
    </div>
    <div className={CLASS_NAMES.bannerFrame}>
      <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  </header>
);

const renderStreamParagraph = (paragraph: string, index: number) => (
  <StreamParagraph key={index} paragraph={paragraph} index={index} />
);

interface StreamOfConsciousnessFormatProps {
  readonly topic: TopicFor<"streamOfConsciousness">;
}

/** The topic as one mind's flow of thought, in numbered movements. */
export function StreamOfConsciousnessFormat({ topic }: StreamOfConsciousnessFormatProps) {
  const { slug, streamOfConsciousness } = topic;
  const { title, subtitle, paragraphs } = streamOfConsciousness;
  const ornamentImage = topicOrnament(slug, "kesadaran");
  const streamParagraphs = map(paragraphs, renderStreamParagraph);

  return (
    <Article className={CLASS_NAMES.root}>
      <StreamHeader title={title} subtitle={subtitle} ornamentImage={ornamentImage} />
      <Box className={streamStyles.paragraphs()}>{streamParagraphs}</Box>
    </Article>
  );
}
