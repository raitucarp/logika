"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiCrystalBall } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { aphorism as s } from "./AphorismFormat.styles";

const ui = formatsUi.aphorisms;
const QUOTE_ENTER = { opacity: 0, y: 10 };
const QUOTE_SHOWN = { opacity: 1, y: 0 };
const QUOTE_LEAVING = { opacity: 0, y: -10 };
const QUOTE_TRANSITION = { duration: 0.22 };
const BANNER_CLASS_NAME = cn(coverImage({ rounded: "2xl" }), "h-40 sm:h-48");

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
    return (
      <button key={number} type="button" onClick={featureThis} className={s.number({ active: idx === featuredIdx })}>
        {number}
      </button>
    );
  });
  return <div className="flex flex-wrap items-center justify-center gap-2">{numberButtons}</div>;
}

export function AphorismFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, title, aphorisms } = topic;
  const ornamentImage = topicOrnament(slug, "aforisme");
  const { items, intro } = aphorisms;
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const current = items[featuredIdx];
  const itemCount = items.length;
  const paddedCount = String(itemCount).padStart(2, "0");
  const showPrevious = () => setFeaturedIdx((idx) => (idx - 1 + itemCount) % itemCount);
  const showNext = () => setFeaturedIdx((idx) => (idx + 1) % itemCount);

  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <span className={eyebrow({ size: "wide" })}>
          <GiCrystalBall className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold">{title}</h1>
        <p className={text({ leading: "none", className: "mt-2" })}>{intro}</p>
      </header>

      <div className={surface({ padding: "frame", clip: true, className: "mb-6" })}>
        <img src={ornamentImage} alt={ui.imageAlt} className={BANNER_CLASS_NAME} />
      </div>

      <div className={surface({ ambient: true, radius: "hero", className: "editorial-dots-bg mb-8 p-8 text-center sm:p-12" })}>
        <AnimatePresence mode="wait">
          <motion.div key={current.number} initial={QUOTE_ENTER} animate={QUOTE_SHOWN} exit={QUOTE_LEAVING} transition={QUOTE_TRANSITION}>
            <div className={s.counter()}>
              {ui.counterPrefix} {current.number} {ui.counterMiddle} {paddedCount}
            </div>
            <blockquote className={s.quote()}>
              “<RichMathText text={current.text} />”
            </blockquote>
            <p className={text({ leading: "none", className: "mx-auto mt-4 max-w-xl" })}>
              <RichMathText text={current.resonance} />
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button type="button" onClick={showPrevious} className={s.nav()}>
            <PiCaretLeftBold className="h-3.5 w-3.5" /> {ui.prevLabel}
          </button>
          <button type="button" onClick={showNext} className={s.nav({ variant: "primary" })}>
            {ui.nextLabel} <PiCaretRightBold className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <AphorismNumbers items={items} featuredIdx={featuredIdx} onFeature={setFeaturedIdx} />
    </article>
  );
}
