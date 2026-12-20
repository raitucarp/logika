"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GiFairyWand } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { FabelPage, type FabelPageContent } from "./FabelPage";
import { fabel as s } from "./FabelFormat.styles";

const ui = formatsUi.fabel;
const MORAL_MOTION = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } } as const;
const CLASS_NAMES = {
  root: container({ width: "5xl", className: "pt-6" }),
  header: "mx-auto mb-5 max-w-2xl text-center",
  title: heading({ level: "section", spacing: "normal" }),
  subtitle: text({ leading: "none", className: "mt-1.5" }),
  book: surface({ ambient: true, radius: "hero", className: "p-4 sm:p-6" }),
  dots: "flex items-center gap-2",
  nextButton: s.nav({ variant: "primary" }),
  moral: surface({ variant: "inset", padding: "base", className: "mx-auto mt-6 max-w-3xl text-center" }),
  moralLabel: s.label({ tone: "secondary" }),
} as const;

const FabelHeader = ({ fabel: { ageLabel, title, subtitle } }: Pick<TopicContent, "fabel">) => (
  <header className={CLASS_NAMES.header}>
    <span className={s.badge()}>
      <GiFairyWand className={ICON_SIZES.sm} /> {ui.badgePrefix} {ageLabel}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={CLASS_NAMES.subtitle}>{subtitle}</p>
  </header>
);

interface PageTurnsProps {
  readonly pages: readonly FabelPageContent[];
  readonly pageIdx: number;
  readonly onGoTo: (idx: number) => void;
}

/** One dot per page; the current one is filled. */
function PageDots({ pages, pageIdx, onGoTo }: PageTurnsProps) {
  const dots = pages.map(({ pageNumber }, idx) => {
    const isCurrent = idx === pageIdx;
    const pageAria = `${ui.pageAriaPrefix}${pageNumber}`;
    const goToPage = () => onGoTo(idx);
    return (
      <button
        key={pageNumber}
        type={BUTTON_TYPE}
        onClick={goToPage}
        className={s.dot({ active: isCurrent })}
        aria-label={pageAria}
      />
    );
  });
  return <div className={CLASS_NAMES.dots}>{dots}</div>;
}

/** Back, one dot per page, and on; each end of the book switches its button off. */
function PageTurns({ pages, pageIdx, onGoTo }: PageTurnsProps) {
  const isFirstPage = pageIdx === 0;
  const isLastPage = pageIdx === pages.length - 1;
  const goBack = () => onGoTo(pageIdx - 1);
  const goForward = () => onGoTo(pageIdx + 1);
  return (
    <div className={s.footer()}>
      <button type={BUTTON_TYPE} disabled={isFirstPage} onClick={goBack} className={s.nav()}>
        <PiCaretLeftBold className={ICON_SIZES.md} /> {ui.prevLabel}
      </button>
      <PageDots pages={pages} pageIdx={pageIdx} onGoTo={onGoTo} />
      <button type={BUTTON_TYPE} disabled={isLastPage} onClick={goForward} className={CLASS_NAMES.nextButton}>
        {ui.nextLabel} <PiCaretRightBold className={ICON_SIZES.md} />
      </button>
    </div>
  );
}

/** The fable's moral, revealed on the last page. */
function MoralCard({ isShown, moral }: { readonly isShown: boolean; readonly moral: string }) {
  if (!isShown) return null;
  return (
    <motion.div {...MORAL_MOTION} className={CLASS_NAMES.moral}>
      <div className={CLASS_NAMES.moralLabel}>{ui.moralHeading}</div>
      <p className={s.moral()}>
        <RichMathText text={moral} />
      </p>
    </motion.div>
  );
}

/** The topic as a picture book, turned page by page. */
export function FabelFormat({ topic: { fabel } }: { readonly topic: TopicContent }) {
  const { pages, moral } = fabel;
  const [pageIdx, setPageIdx] = useState(0);
  const { length: pageCount } = pages;
  const isLastPage = pageIdx === pageCount - 1;
  const turnTo = (nextIdx: number) => {
    trackActivity("page_turn", { page_number: nextIdx + 1, page_count: pageCount });
    if (nextIdx === pageCount - 1) trackActivity("finish", { page_count: pageCount });
    setPageIdx(nextIdx);
  };
  return (
    <article className={CLASS_NAMES.root}>
      <FabelHeader fabel={fabel} />
      <div className={CLASS_NAMES.book}>
        <FabelPage page={pages[pageIdx]} pageCount={pageCount} />
        <PageTurns pages={pages} pageIdx={pageIdx} onGoTo={turnTo} />
      </div>
      <MoralCard isShown={isLastPage} moral={moral} />
    </article>
  );
}
