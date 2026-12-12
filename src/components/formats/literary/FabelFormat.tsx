"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiFairyWand } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, heading, surface, text } from "@/components/ui/recipes";
import { fabel as s } from "./FabelFormat.styles";

export function FabelFormat({ topic }: { topic: TopicContent }) {
  const { fabel } = topic;
  const ui = formatsUi.fabel;
  const [pageIdx, setPageIdx] = useState(0);
  const page = fabel.pages[pageIdx];
  const isLastPage = pageIdx === fabel.pages.length - 1;

  return (
    <article className={container({ width: "5xl", className: "pt-6" })}>
      <header className="mx-auto mb-5 max-w-2xl text-center">
        <span className={s.badge()}>
          <GiFairyWand className="h-3.5 w-3.5" /> {ui.badgePrefix} {fabel.ageLabel}
        </span>
        <h1 className={heading({ level: "section", spacing: "normal" })}>{fabel.title}</h1>
        <p className={text({ leading: "none", className: "mt-1.5" })}>{fabel.subtitle}</p>
      </header>

      <div className={surface({ ambient: true, radius: "hero", className: "p-4 sm:p-6" })}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page.pageNumber}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
            className={s.page()}
          >
            <div className="lg:col-span-6">
              <div className={s.imageFrame()}>
                <img src={page.image} alt={page.title} className={s.image()} />
              </div>
            </div>
            <div className={s.textCol()}>
              <div>
                <div className={s.label()}>
                  {ui.pagePrefix} {page.pageNumber} {ui.pageMiddle} {fabel.pages.length}
                </div>
                <h2 className={heading({ className: "mt-1.5" })}>{page.title}</h2>
                <p className={s.pageText()}><RichMathText text={page.text} /></p>
              </div>
              <div className={surface({ variant: "inset", radius: "2xl", className: "p-3.5 text-xs leading-relaxed text-ink-soft" })}>
                <strong className="mb-1 block text-secondary">{ui.parentTipLabel}</strong>
                <RichMathText text={page.parentTip} />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className={s.footer()}>
          <button type="button" disabled={pageIdx === 0} onClick={() => setPageIdx((i) => Math.max(0, i - 1))} className={s.nav()}>
            <PiCaretLeftBold className="h-4 w-4" /> {ui.prevLabel}
          </button>
          <div className="flex items-center gap-2">
            {fabel.pages.map((p, idx) => (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => setPageIdx(idx)}
                className={s.dot({ active: idx === pageIdx })}
                aria-label={`${ui.pageAriaPrefix}${p.pageNumber}`}
              />
            ))}
          </div>
          <button type="button" disabled={isLastPage} onClick={() => setPageIdx((i) => Math.min(fabel.pages.length - 1, i + 1))} className={s.nav({ variant: "primary" })}>
            {ui.nextLabel} <PiCaretRightBold className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLastPage && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={surface({ variant: "inset", padding: "base", className: "mx-auto mt-6 max-w-3xl text-center" })}>
          <div className={s.label({ tone: "secondary" })}>{ui.moralHeading}</div>
          <p className={s.moral()}><RichMathText text={fabel.moral} /></p>
        </motion.div>
      )}
    </article>
  );
}
