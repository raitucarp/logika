"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { GiFairyWand } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { FabelPage, type FabelPageContent } from "./FabelPage";
import { fabel as fabelStyles } from "./FabelFormat.styles";
import type { FablePage } from "@/data/schema/format-items";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";

const ui = formatsUi.fabel;
const MORAL_MOTION = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } } as const;
const CLASS_NAMES = {
  root: container({ width: "5xl", className: "pt-6" }),
  header: "mx-auto mb-5 max-w-2xl text-center",
  title: heading({ level: "section", spacing: "normal" }),
  subtitle: text({ leading: "none", className: "mt-1.5" }),
  book: surface({ ambient: true, radius: "hero", className: "p-4 sm:p-6" }),
  /** No gap: each dot's 44 px button already spaces the dots apart. */
  dots: "flex items-center",
  nextButton: fabelStyles.nav({ variant: "primary" }),
  moral: surface({ variant: "inset", padding: "base", className: "mx-auto mt-6 max-w-3xl text-center" }),
  moralLabel: fabelStyles.label({ tone: "secondary" }),
} as const;

const FabelHeader = ({ fabel: { ageLabel, title, subtitle } }: Pick<TopicContent, "fabel">) => (
  <header className={CLASS_NAMES.header}>
    <span className={fabelStyles.badge()}>
      <GiFairyWand className={ICON_SIZES.sm} /> {ui.badgePrefix} {ageLabel}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={CLASS_NAMES.subtitle}>{subtitle}</p>
  </header>
);

interface PageTurnsProps {
  readonly pages: readonly FabelPageContent[];
  readonly pageIndex: number;
  readonly onGoTo: (index: number) => void;
}

/** One dot per page; the current one is filled. */
function PageDots({ pages, pageIndex, onGoTo }: PageTurnsProps) {
  const renderDot = ({ pageNumber }: FablePage, index: number) => {
    const isCurrent = index === pageIndex;
    const pageAria = `${ui.pageAriaPrefix}${pageNumber}`;
    const goToPage = () => onGoTo(index);
    return (
      <button
        key={pageNumber}
        type={BUTTON_TYPE}
        onClick={goToPage}
        className={fabelStyles.dot({ active: isCurrent })}
        aria-label={pageAria}
      />
    );
  };
  const dots = map(pages, renderDot);
  return <div className={CLASS_NAMES.dots}>{dots}</div>;
}

/** Back, one dot per page, and on; each end of the book switches its button off. */
function PageTurns({ pages, pageIndex, onGoTo }: PageTurnsProps) {
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === pages.length - 1;
  const goBack = () => onGoTo(pageIndex - 1);
  const goForward = () => onGoTo(pageIndex + 1);
  return (
    <div className={fabelStyles.footer()}>
      <button type={BUTTON_TYPE} disabled={isFirstPage} onClick={goBack} className={fabelStyles.nav()}>
        <PiCaretLeftBold className={ICON_SIZES.md} /> {ui.prevLabel}
      </button>
      <PageDots pages={pages} pageIndex={pageIndex} onGoTo={onGoTo} />
      <button type={BUTTON_TYPE} disabled={isLastPage} onClick={goForward} className={CLASS_NAMES.nextButton}>
        {ui.nextLabel} <PiCaretRightBold className={ICON_SIZES.md} />
      </button>
    </div>
  );
}

interface MoralCardProps {
  readonly isShown: boolean;
  readonly moral: string;
}

/** The fable's moral, revealed on the last page. */
function MoralCard({ isShown, moral }: MoralCardProps) {
  if (!isShown) return null;
  return (
    <motion.div {...MORAL_MOTION} className={CLASS_NAMES.moral}>
      <div className={CLASS_NAMES.moralLabel}>{ui.moralHeading}</div>
      <p className={fabelStyles.moral()}>
        <RichMathText text={moral} />
      </p>
    </motion.div>
  );
}

interface FabelFormatProps {
  readonly topic: TopicFor<"fabel">;
}

/** The topic as a picture book, turned page by page. */
export function FabelFormat({ topic: { fabel } }: FabelFormatProps) {
  const { pages, moral } = fabel;
  const [pageIndex, setPageIndex] = useState(0);
  const { length: pageCount } = pages;
  const isLastPage = pageIndex === pageCount - 1;
  const turnTo = (nextIndex: number) => {
    trackActivity("page_turn", { page_number: nextIndex + 1, page_count: pageCount });
    if (nextIndex === pageCount - 1) trackActivity("finish", { page_count: pageCount });
    setPageIndex(nextIndex);
  };
  return (
    <Article className={CLASS_NAMES.root}>
      <FabelHeader fabel={fabel} />
      <Box className={CLASS_NAMES.book}>
        <FabelPage page={pages[pageIndex]} pageCount={pageCount} />
        <PageTurns pages={pages} pageIndex={pageIndex} onGoTo={turnTo} />
      </Box>
      <MoralCard isShown={isLastPage} moral={moral} />
    </Article>
  );
}
