"use client";

import React, { useState } from "react";
import { GiSpellBook } from "react-icons/gi";
import { PiArrowSquareOutBold, PiCodeBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { BUTTON_TYPE, ICON_SIZES, NEW_TAB_LINK } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { ExcerptText, LearnBlock, SourceExcerpts } from "./LearnMoreParts";
import { learnMore as s } from "./LearnMoreFormat.styles";

const ui = formatsUi.learnMore;
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "top" }),
  eyebrow: eyebrow(),
  title: heading({ level: "format", spacing: "normal" }),
  intro: text({ leading: "none", className: "mt-2" }),
  sourceLinks: "flex flex-wrap items-center gap-2.5",
  bannerFrame: surface({ padding: "frame", clip: true }),
  banner: coverImage({ height: "banner", rounded: "2xl" }),
  blocks: "mt-8 space-y-5",
} as const;

interface SourceToggleProps {
  readonly hasExcerpts: boolean;
  readonly isShown: boolean;
  readonly onToggle: () => void;
}

/** The button that shows or hides the source excerpts, when the topic has any. */
function SourceToggle({ hasExcerpts, isShown, onToggle }: SourceToggleProps) {
  if (!hasExcerpts) return null;
  const toggleLabel = isShown ? ui.hideSourceLabel : ui.showSourceLabel;
  return (
    <button type={BUTTON_TYPE} onClick={onToggle} className={s.toggle()}>
      <PiCodeBold className={ICON_SIZES.sm} />
      {toggleLabel}
    </button>
  );
}

const LearnMoreTitle = ({ topic: { title, learnMore } }: { readonly topic: TopicContent }) => (
  <div>
    <span className={CLASS_NAMES.eyebrow}>
      <GiSpellBook className={ICON_SIZES.md} /> {ui.eyebrow}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={CLASS_NAMES.intro}>
      <ExcerptText text={learnMore.introNote} />
    </p>
  </div>
);

const SourceLink = ({ href }: { readonly href: string }) => (
  <a href={href} {...NEW_TAB_LINK} className={s.external()}>
    {ui.externalSourceLabel} <PiArrowSquareOutBold className={ICON_SIZES.sm} />
  </a>
);

const LearnMoreBanner = ({ slug }: Pick<TopicContent, "slug">) => {
  const ornamentImage = topicOrnament(slug, "pelajari");
  return (
    <div className={CLASS_NAMES.bannerFrame}>
      <img src={ornamentImage} alt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  );
};

/** The topic's full reading, with excerpts from its source on request. */
export function LearnMoreFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, githubUrl, learnMore } = topic;
  const { blocks, sourceExcerpts = [] } = learnMore;
  const [isSourceShown, setIsSourceShown] = useState(false);
  const toggleSource = () => {
    trackActivity(isSourceShown ? "source_hide" : "source_show");
    setIsSourceShown(!isSourceShown);
  };
  const hasExcerpts = sourceExcerpts.length > 0;
  const learnBlocks = blocks.map((block, idx) => <LearnBlock key={idx} block={block} />);

  return (
    <article className={CLASS_NAMES.root}>
      <header className={s.header()}>
        <div className={s.headerRow()}>
          <LearnMoreTitle topic={topic} />
          <div className={CLASS_NAMES.sourceLinks}>
            <SourceToggle hasExcerpts={hasExcerpts} isShown={isSourceShown} onToggle={toggleSource} />
            <SourceLink href={githubUrl} />
          </div>
        </div>
        <LearnMoreBanner slug={slug} />
      </header>

      <SourceExcerpts excerpts={sourceExcerpts} isShown={isSourceShown} />
      <div className={CLASS_NAMES.blocks}>{learnBlocks}</div>
    </article>
  );
}
