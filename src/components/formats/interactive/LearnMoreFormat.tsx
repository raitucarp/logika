"use client";

import React, { useState } from "react";
import { GiSpellBook } from "react-icons/gi";
import { PiArrowSquareOutBold, PiCodeBold } from "react-icons/pi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { BUTTON_TYPE, ICON_SIZES, NEW_TAB_LINK } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, flexBox, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { ExcerptText, LearnBlock, SourceExcerpts } from "./LearnMoreParts";
import { learnMore as learnMoreStyles } from "./LearnMoreFormat.styles";
import type { LearnMoreBlock } from "@/data/schema/format-items";
import { map } from "lodash-es";
import { Article, Box, Header } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

const ui = formatsUi.learnMore;
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "top" }),
  eyebrow: eyebrow(),
  title: heading({ level: "format", spacing: "normal" }),
  intro: text({ leading: "none", className: "mt-2" }),
  sourceLinks: flexBox({ wrap: true, gap: "2.5" }),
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
    <button type={BUTTON_TYPE} onClick={onToggle} className={learnMoreStyles.toggle()}>
      <PiCodeBold className={ICON_SIZES.sm} />
      {toggleLabel}
    </button>
  );
}

interface LearnMoreTitleProps {
  readonly topic: TopicFor<"learnMore">;
}

const LearnMoreTitle = ({ topic: { title, learnMore } }: LearnMoreTitleProps) => (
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

interface SourceLinkProps {
  readonly href: string;
}

const SourceLink = ({ href }: SourceLinkProps) => (
  <a href={href} {...NEW_TAB_LINK} className={learnMoreStyles.external()}>
    {ui.externalSourceLabel} <PiArrowSquareOutBold className={ICON_SIZES.sm} />
  </a>
);

const LearnMoreBanner = ({ slug }: Pick<TopicContent, "slug">) => {
  const ornamentImage = topicOrnament(slug, "pelajari");
  return (
    <div className={CLASS_NAMES.bannerFrame}>
      <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  );
};

const renderLearnBlock = (block: LearnMoreBlock, index: number) => <LearnBlock key={index} block={block} />;

/** The topic's full reading, with excerpts from its source on request. */
export function LearnMoreFormat({ topic }: LearnMoreTitleProps) {
  const { slug, githubUrl, learnMore } = topic;
  const { blocks, sourceExcerpts = [] } = learnMore;
  const [isSourceShown, setIsSourceShown] = useState(false);
  const toggleSource = () => {
    trackActivity(isSourceShown ? "source_hide" : "source_show");
    setIsSourceShown(!isSourceShown);
  };
  const hasExcerpts = sourceExcerpts.length > 0;
  const learnBlocks = map(blocks, renderLearnBlock);

  return (
    <Article className={CLASS_NAMES.root}>
      <Header className={learnMoreStyles.header()}>
        <Box className={learnMoreStyles.headerRow()}>
          <LearnMoreTitle topic={topic} />
          <Box className={CLASS_NAMES.sourceLinks}>
            <SourceToggle hasExcerpts={hasExcerpts} isShown={isSourceShown} onToggle={toggleSource} />
            <SourceLink href={githubUrl} />
          </Box>
        </Box>
        <LearnMoreBanner slug={slug} />
      </Header>

      <SourceExcerpts excerpts={sourceExcerpts} isShown={isSourceShown} />
      <Box className={CLASS_NAMES.blocks}>{learnBlocks}</Box>
    </Article>
  );
}
