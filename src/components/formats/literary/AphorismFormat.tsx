"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiCrystalBall } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { aphorism as s } from "./AphorismFormat.styles";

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
  banner: cn(coverImage({ rounded: "2xl" }), "h-40 sm:h-48"),
  stage: surface({ ambient: true, radius: "hero", className: "editorial-dots-bg mb-8 p-8 text-center sm:p-12" }),
  resonance: text({ leading: "none", className: "mx-auto mt-4 max-w-xl" }),
  turns: "mt-8 flex items-center justify-center gap-3",
  nextButton: s.nav({ variant: "primary" }),
  numbers: "flex flex-wrap items-center justify-center gap-2",
} as const;

type AphorismItem = TopicContent["aphorisms"]["items"][number];

interface AphorismNumbersProps {
  readonly items: readonly AphorismItem[];
  readonly featuredIdx: number;
  readonly onFeature: (idx: number) => void;
}

/** Every aphorism's number, to jump straight to one. */
function AphorismNumbers({ items, featuredIdx, onFeature }: AphorismNumbersProps) {
  const numberButtons = items.map(({ number }, idx) => {
    const featureThis = () => onFeature(idx);
    const isFeatured = idx === featuredIdx;
    return (
      <button key={number} type={BUTTON_TYPE} onClick={featureThis} className={s.number({ active: isFeatured })}>
        {number}
      </button>
    );
  });
  return <div className={CLASS_NAMES.numbers}>{numberButtons}</div>;
}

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
      <img src={ornamentImage} alt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  </>
);

interface QuoteProps {
  readonly item: AphorismItem;
  readonly itemCount: number;
}

/** The featured aphorism: its place in the set, its words, and what they echo. */
function FeaturedQuote({ item: { number, text: quote, resonance }, itemCount }: QuoteProps) {
  const paddedCount = String(itemCount).padStart(2, "0");
  return (
    <AnimatePresence mode={PRESENCE_MODE}>
      <motion.div key={number} {...QUOTE_MOTION}>
        <div className={s.counter()}>
          {ui.counterPrefix} {number} {ui.counterMiddle} {paddedCount}
        </div>
        <blockquote className={s.quote()}>
          “<RichMathText text={quote} />”
        </blockquote>
        <p className={CLASS_NAMES.resonance}>
          <RichMathText text={resonance} />
        </p>
      </motion.div>
    </AnimatePresence>
  );
}

interface QuoteTurnsProps {
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

const QuoteTurns = ({ onPrevious, onNext }: QuoteTurnsProps) => (
  <div className={CLASS_NAMES.turns}>
    <button type={BUTTON_TYPE} onClick={onPrevious} className={s.nav()}>
      <PiCaretLeftBold className={ICON_SIZES.sm} /> {ui.prevLabel}
    </button>
    <button type={BUTTON_TYPE} onClick={onNext} className={CLASS_NAMES.nextButton}>
      {ui.nextLabel} <PiCaretRightBold className={ICON_SIZES.sm} />
    </button>
  </div>
);

/** The topic in short sayings, one at a time. */
export function AphorismFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, title, aphorisms } = topic;
  const ornamentImage = topicOrnament(slug, "aforisme");
  const { items, intro } = aphorisms;
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const current = items[featuredIdx];
  const itemCount = items.length;
  const showPrevious = () => setFeaturedIdx((idx) => (idx - 1 + itemCount) % itemCount);
  const showNext = () => setFeaturedIdx((idx) => (idx + 1) % itemCount);

  return (
    <article className={CLASS_NAMES.root}>
      <AphorismHeader title={title} intro={intro} ornamentImage={ornamentImage} />
      <div className={CLASS_NAMES.stage}>
        <FeaturedQuote item={current} itemCount={itemCount} />
        <QuoteTurns onPrevious={showPrevious} onNext={showNext} />
      </div>
      <AphorismNumbers items={items} featuredIdx={featuredIdx} onFeature={setFeaturedIdx} />
    </article>
  );
}
