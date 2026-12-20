"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiLightBulb, GiSparkles } from "react-icons/gi";
import { PiCheckBold, PiQuotesDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { coverImage, surface, text } from "@/components/ui/recipes";
import formatsUi from "@/data/copy/formats-ui.json";
import { landing as landingStyles } from "../LandingFormat.styles";
import { QuickDemoSwap } from "./QuickDemoSwap";

type Landing = TopicContent["landing"];
type Takeaway = Landing["takeaways"][number];

const { summaryHeading, storyKicker } = formatsUi.landing;
const CLASS_NAMES = {
  heroCopy: "space-y-3.5 lg:col-span-7",
  heroLead: text({ className: "sm:text-base" }),
  heroMedia: "lg:col-span-5",
  heroFrame: surface({ radius: "2xl", padding: "frame", clip: true }),
  heroImage: coverImage({ height: "lg", rounded: "xl" }),
  summary: surface({ ambient: true, padding: "compact" }),
  summaryHead: "mb-4 flex items-center gap-2",
  summaryIcon: "h-4 w-4 text-gold",
  summaryTitle: "font-display text-xl font-bold",
  takeawayBody: "min-w-0",
  takeawayTitle: "text-xs font-semibold leading-snug",
  takeawayDetail: text({ size: "sm", className: "mt-1" }),
  story: surface({ variant: "inset", padding: "compact", className: "space-y-4" }),
  storyTitle: "mt-1 font-display text-xl font-bold",
  storyBody: text({ className: "mt-2 whitespace-pre-line" }),
} as const;
/** The picture fades in and settles upward once the page is ready. */
const HERO_MOTION = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.38 },
} as const;

interface LandingHeroProps {
  readonly landing: Landing;
}

/** The page's headline beside its picture. */
export const LandingHero = ({ landing: { eyebrow, headline, subheadline, heroImage } }: LandingHeroProps) => (
  <header className={landingStyles.hero()}>
    <div className={CLASS_NAMES.heroCopy}>
      <span className={landingStyles.kicker()}>
        <GiSparkles className={ICON_SIZES.sm} /> {eyebrow}
      </span>
      <h1 className={landingStyles.headline()}>{headline}</h1>
      <p className={CLASS_NAMES.heroLead}>{subheadline}</p>
    </div>
    <motion.div {...HERO_MOTION} className={CLASS_NAMES.heroMedia}>
      <div className={CLASS_NAMES.heroFrame}>
        <img src={heroImage} alt={headline} className={CLASS_NAMES.heroImage} />
      </div>
    </motion.div>
  </header>
);

interface TakeawayItemProps {
  readonly takeaway: Takeaway;
}

const TakeawayItem = ({ takeaway: { title, detail } }: TakeawayItemProps) => (
  <li className={landingStyles.takeaway()}>
    <span className={landingStyles.check()}>
      <PiCheckBold className={ICON_SIZES.xs} />
    </span>
    <div className={CLASS_NAMES.takeawayBody}>
      <div className={CLASS_NAMES.takeawayTitle}>
        <RichMathText text={title} />
      </div>
      <p className={CLASS_NAMES.takeawayDetail}>
        <RichMathText text={detail} />
      </p>
    </div>
  </li>
);

const renderTakeawayItem = (takeaway: Takeaway, index: number) => <TakeawayItem key={index} takeaway={takeaway} />;

/** The few things to carry away from the topic. */
export function TakeawaySummary({ takeaways }: Pick<Landing, "takeaways">) {
  const takeawayItems = takeaways.map(renderTakeawayItem);
  return (
    <section className={CLASS_NAMES.summary}>
      <div className={CLASS_NAMES.summaryHead}>
        <GiLightBulb className={CLASS_NAMES.summaryIcon} />
        <h2 className={CLASS_NAMES.summaryTitle}>{summaryHeading}</h2>
      </div>
      <ul className={landingStyles.takeaways()}>{takeawayItems}</ul>
    </section>
  );
}

interface OpeningStoryProps {
  readonly anecdote: Landing["openingAnecdote"];
  readonly quickDemo: Landing["quickDemo"];
}

/** A short story that leads into the topic, with a formula to play with when there is one. */
export const OpeningStory = ({ anecdote, quickDemo }: OpeningStoryProps) => (
  <section className={CLASS_NAMES.story}>
    <div>
      <div className={landingStyles.storyKicker()}>
        <PiQuotesDuotone className={ICON_SIZES.sm} /> {storyKicker}
      </div>
      <h3 className={CLASS_NAMES.storyTitle}>{anecdote.title}</h3>
      <p className={CLASS_NAMES.storyBody}>
        <RichMathText text={anecdote.body} />
      </p>
    </div>
    <QuickDemoSwap quickDemo={quickDemo} />
  </section>
);
