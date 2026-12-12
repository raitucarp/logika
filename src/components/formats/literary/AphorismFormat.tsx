"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiCrystalBall } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { aphorism as s } from "./AphorismFormat.styles";

export function AphorismFormat({ topic }: { topic: TopicContent }) {
  const { aphorisms } = topic;
  const ui = formatsUi.aphorisms;
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const current = aphorisms.items[featuredIdx];

  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <span className={eyebrow({ size: "wide" })}>
          <GiCrystalBall className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold">{topic.title}</h1>
        <p className={text({ leading: "none", className: "mt-2" })}>{aphorisms.intro}</p>
      </header>

      <div className={surface({ padding: "frame", clip: true, className: "mb-6" })}>
        <img src={ui.image} alt={ui.imageAlt} className={cn(coverImage({ rounded: "2xl" }), "h-40 sm:h-48")} />
      </div>

      <div className={surface({ ambient: true, radius: "hero", className: "editorial-dots-bg mb-8 p-8 text-center sm:p-12" })}>
        <AnimatePresence mode="wait">
          <motion.div key={current.number} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
            <div className={s.counter()}>
              {ui.counterPrefix} {current.number} {ui.counterMiddle} {String(aphorisms.items.length).padStart(2, "0")}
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
          <button
            type="button"
            onClick={() => setFeaturedIdx((i) => (i - 1 + aphorisms.items.length) % aphorisms.items.length)}
            className={s.nav()}
          >
            <PiCaretLeftBold className="h-3.5 w-3.5" /> {ui.prevLabel}
          </button>
          <button
            type="button"
            onClick={() => setFeaturedIdx((i) => (i + 1) % aphorisms.items.length)}
            className={s.nav({ variant: "primary" })}
          >
            {ui.nextLabel} <PiCaretRightBold className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {aphorisms.items.map((item, idx) => (
          <button
            key={item.number}
            type="button"
            onClick={() => setFeaturedIdx(idx)}
            className={s.number({ active: idx === featuredIdx })}
          >
            {item.number}
          </button>
        ))}
      </div>
    </article>
  );
}
