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

const ui = formatsUi.fabel;
const PAGE_ENTER = { opacity: 0, x: 16 };
const PAGE_SHOWN = { opacity: 1, x: 0 };
const PAGE_LEAVING = { opacity: 0, x: -16 };
const PAGE_TRANSITION = { duration: 0.25 };
const MORAL_ENTER = { opacity: 0, y: 10 };
const MORAL_SHOWN = { opacity: 1, y: 0 };

type FabelPage = TopicContent["fabel"]["pages"][number];

interface PageDotsProps {
  readonly pages: readonly FabelPage[];
  readonly pageIdx: number;
  readonly onGoTo: (idx: number) => void;
}

/** One dot per page; the current one is filled. */
function PageDots({ pages, pageIdx, onGoTo }: PageDotsProps) {
  const dots = pages.map(({ pageNumber }, idx) => {
    const goToPage = () => onGoTo(idx);
    return (
      <button
        key={pageNumber}
        type="button"
        onClick={goToPage}
        className={s.dot({ active: idx === pageIdx })}
        aria-label={`${ui.pageAriaPrefix}${pageNumber}`}
      />
    );
  });
  return <div className="flex items-center gap-2">{dots}</div>;
}

/** The fable's moral, revealed on the last page. */
function MoralCard({ isShown, moral }: { readonly isShown: boolean; readonly moral: string }) {
  if (!isShown) return null;
  return (
    <motion.div initial={MORAL_ENTER} animate={MORAL_SHOWN} className={surface({ variant: "inset", padding: "base", className: "mx-auto mt-6 max-w-3xl text-center" })}>
      <div className={s.label({ tone: "secondary" })}>{ui.moralHeading}</div>
      <p className={s.moral()}>
        <RichMathText text={moral} />
      </p>
    </motion.div>
  );
}

export function FabelFormat({ topic }: { readonly topic: TopicContent }) {
  const { fabel } = topic;
  const { pages, ageLabel, title, subtitle, moral } = fabel;
  const [pageIdx, setPageIdx] = useState(0);
  const page = pages[pageIdx];
  const lastPageIdx = pages.length - 1;
  const isLastPage = pageIdx === lastPageIdx;
  const goBack = () => setPageIdx((idx) => Math.max(0, idx - 1));
  const goForward = () => setPageIdx((idx) => Math.min(lastPageIdx, idx + 1));

  return (
    <article className={container({ width: "5xl", className: "pt-6" })}>
      <header className="mx-auto mb-5 max-w-2xl text-center">
        <span className={s.badge()}>
          <GiFairyWand className="h-3.5 w-3.5" /> {ui.badgePrefix} {ageLabel}
        </span>
        <h1 className={heading({ level: "section", spacing: "normal" })}>{title}</h1>
        <p className={text({ leading: "none", className: "mt-1.5" })}>{subtitle}</p>
      </header>

      <div className={surface({ ambient: true, radius: "hero", className: "p-4 sm:p-6" })}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page.pageNumber}
            initial={PAGE_ENTER}
            animate={PAGE_SHOWN}
            exit={PAGE_LEAVING}
            transition={PAGE_TRANSITION}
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
                  {ui.pagePrefix} {page.pageNumber} {ui.pageMiddle} {pages.length}
                </div>
                <h2 className={heading({ className: "mt-1.5" })}>{page.title}</h2>
                <p className={s.pageText()}>
                  <RichMathText text={page.text} />
                </p>
              </div>
              <div className={surface({ variant: "inset", radius: "2xl", className: "p-3.5 text-xs leading-relaxed text-ink-soft" })}>
                <strong className="mb-1 block text-secondary">{ui.parentTipLabel}</strong>
                <RichMathText text={page.parentTip} />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className={s.footer()}>
          <button type="button" disabled={pageIdx === 0} onClick={goBack} className={s.nav()}>
            <PiCaretLeftBold className="h-4 w-4" /> {ui.prevLabel}
          </button>
          <PageDots pages={pages} pageIdx={pageIdx} onGoTo={setPageIdx} />
          <button type="button" disabled={isLastPage} onClick={goForward} className={s.nav({ variant: "primary" })}>
            {ui.nextLabel} <PiCaretRightBold className="h-4 w-4" />
          </button>
        </div>
      </div>

      <MoralCard isShown={isLastPage} moral={moral} />
    </article>
  );
}
