"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GiCrystalBall } from "react-icons/gi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { joinClassNames } from "@/lib/class-names";
import { AphorismNumbers, QuoteTurns } from "./AphorismControls";
import { aphorism as aphorismStyles } from "./AphorismFormat.styles";
import { padStart } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

const ui = formatsUi.aphorisms;
/** One quote leaves upward before the next rises into its place. */
const PRESENCE_MODE = "wait";
const QUOTE_MOTION = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.22 },
} as const;
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "top" }),
  header: "mx-auto mb-8 max-w-2xl text-center",
  eyebrow: eyebrow({ size: "wide" }),
  title: "mt-2 font-display text-4xl font-bold",
  intro: text({ leading: "none", className: "mt-2" }),
  bannerFrame: surface({ padding: "frame", clip: true, className: "mb-6" }),
  banner: joinClassNames(coverImage({ rounded: "2xl" }), "h-40 sm:h-48"),
  stage: surface({
    ambient: true,
    radius: "hero",
    className: "editorial-dots-bg mb-8 p-8 text-center sm:p-12",
  }),
  resonance: text({ leading: "none", className: "mx-auto mt-4 max-w-xl" }),
} as const;

type AphorismItem = TopicContent["aphorisms"]["items"][number];

interface AphorismHeaderProps {
  readonly title: string;
  readonly intro: string;
  readonly ornamentImage: string;
}

/** The page's title and its picture. */
const AphorismHeader = ({ title, intro, ornamentImage }: AphorismHeaderProps) => (
  <>
    <header className={CLASS_NAMES.header}>
      <span className={CLASS_NAMES.eyebrow}>
        <GiCrystalBall className={ICON_SIZES.md} /> {ui.eyebrow}
      </span>
      <h1 className={CLASS_NAMES.title}>{title}</h1>
      <p className={CLASS_NAMES.intro}>{intro}</p>
    </header>

    <div className={CLASS_NAMES.bannerFrame}>
      <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  </>
);

interface QuoteProps {
  readonly item: AphorismItem;
  readonly itemCount: number;
}

/** The featured aphorism: its place in the set, its words, and what they echo. */
function FeaturedQuote({ item: { number, text: quote, resonance }, itemCount }: QuoteProps) {
  const paddedCount = padStart(String(itemCount), 2, "0");
  return (
    <AnimatePresence mode={PRESENCE_MODE}>
      <motion.div key={number} {...QUOTE_MOTION}>
        <div className={aphorismStyles.counter()}>
          {ui.counterPrefix} {number} {ui.counterMiddle} {paddedCount}
        </div>
        <blockquote className={aphorismStyles.quote()}>
          “<RichMathText text={quote} />”
        </blockquote>
        <p className={CLASS_NAMES.resonance}>
          <RichMathText text={resonance} />
        </p>
      </motion.div>
    </AnimatePresence>
  );
}

interface AphorismFormatProps {
  readonly topic: TopicFor<"aphorisms">;
}

/** The topic in short sayings, one at a time. */
export function AphorismFormat({ topic }: AphorismFormatProps) {
  const { slug, title, aphorisms } = topic;
  const ornamentImage = topicOrnament(slug, "aforisme");
  const { items, intro } = aphorisms;
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const current = items[featuredIndex];
  const itemCount = items.length;
  const feature = (index: number) => {
    trackActivity("saying_open", {
      saying_number: index + 1,
      saying_count: itemCount,
    });
    setFeaturedIndex(index);
  };
  const showPrevious = () => feature((featuredIndex - 1 + itemCount) % itemCount);
  const showNext = () => feature((featuredIndex + 1) % itemCount);

  return (
    <Article className={CLASS_NAMES.root}>
      <AphorismHeader title={title} intro={intro} ornamentImage={ornamentImage} />
      <Box className={CLASS_NAMES.stage}>
        <FeaturedQuote item={current} itemCount={itemCount} />
        <QuoteTurns onPrevious={showPrevious} onNext={showNext} />
      </Box>
      <AphorismNumbers items={items} featuredIndex={featuredIndex} onFeature={feature} />
    </Article>
  );
}
