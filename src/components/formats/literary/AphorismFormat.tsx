"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiCrystalBall } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";

export function AphorismFormat({ topic }: { topic: TopicContent }) {
  const { aphorisms } = topic;
  const ui = formatsUi.aphorisms;
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const current = aphorisms.items[featuredIdx];

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <header className="text-center max-w-2xl mx-auto mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-primary)" }}>
          <GiCrystalBall className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className="font-display text-4xl font-bold mt-2">{topic.title}</h1>
        <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>{aphorisms.intro}</p>
      </header>

      <div className="mb-6 paper-card rounded-3xl overflow-hidden p-1.5">
        <img src={ui.image} alt={ui.imageAlt} className="w-full h-40 sm:h-48 object-cover rounded-2xl art-adaptive" />
      </div>

      <div className="paper-card ambient-surface-gradient rounded-[2rem] p-8 sm:p-12 text-center mb-8 editorial-dots-bg">
        <AnimatePresence mode="wait">
          <motion.div key={current.number} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
            <div className="text-xs font-mono-code uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              {ui.counterPrefix} {current.number} {ui.counterMiddle} {String(aphorisms.items.length).padStart(2, "0")}
            </div>
            <blockquote className="font-display text-2xl sm:text-4xl font-bold leading-snug mt-4 max-w-2xl mx-auto">
              “<RichMathText text={current.text} />”
            </blockquote>
            <p className="text-sm mt-4 max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
              <RichMathText text={current.resonance} />
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setFeaturedIdx((i) => (i - 1 + aphorisms.items.length) % aphorisms.items.length)}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <PiCaretLeftBold className="h-3.5 w-3.5" /> {ui.prevLabel}
          </button>
          <button
            type="button"
            onClick={() => setFeaturedIdx((i) => (i + 1) % aphorisms.items.length)}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: "var(--accent-primary)" }}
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
            className="h-10 w-10 rounded-full text-xs font-mono-code font-bold cursor-pointer transition-all"
            style={{
              backgroundColor: idx === featuredIdx ? "var(--accent-primary)" : "var(--bg-surface)",
              color: idx === featuredIdx ? "#fff" : "var(--ink-secondary)",
              border: `1px solid ${idx === featuredIdx ? "var(--accent-primary)" : "var(--border-hairline)"}`,
            }}
          >
            {item.number}
          </button>
        ))}
      </div>
    </article>
  );
}
