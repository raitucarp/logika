"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { heading, surface } from "@/components/ui/recipes";
import { fabel as s } from "./FabelFormat.styles";

const ui = formatsUi.fabel;
/** A page slides out to the left before the next slides in from the right. */
const PRESENCE_MODE = "wait";
const PAGE_MOTION = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.25 },
} as const;
const CLASS_NAMES = {
  pictureCol: "lg:col-span-6",
  title: heading({ className: "mt-1.5" }),
  parentTip: surface({ variant: "inset", radius: "2xl", className: "p-3.5 text-xs leading-relaxed text-ink-soft" }),
  parentTipLabel: "mb-1 block text-secondary",
} as const;

export type FabelPageContent = TopicContent["fabel"]["pages"][number];

interface FabelPageProps {
  readonly page: FabelPageContent;
  readonly pageCount: number;
}

const PagePicture = ({ page: { image, title } }: Pick<FabelPageProps, "page">) => (
  <div className={CLASS_NAMES.pictureCol}>
    <div className={s.imageFrame()}>
      <img src={image} alt={title} className={s.image()} />
    </div>
  </div>
);

const PageStory = ({ page: { pageNumber, title, text }, pageCount }: FabelPageProps) => (
  <div>
    <div className={s.label()}>
      {ui.pagePrefix} {pageNumber} {ui.pageMiddle} {pageCount}
    </div>
    <h2 className={CLASS_NAMES.title}>{title}</h2>
    <p className={s.pageText()}>
      <RichMathText text={text} />
    </p>
  </div>
);

/** A question or hint for the grown-up reading along. */
const ParentTip = ({ page: { parentTip } }: Pick<FabelPageProps, "page">) => (
  <div className={CLASS_NAMES.parentTip}>
    <strong className={CLASS_NAMES.parentTipLabel}>{ui.parentTipLabel}</strong>
    <RichMathText text={parentTip} />
  </div>
);

/** One spread of the picture book: the picture, the story, and a tip for the parent. */
export const FabelPage = ({ page, pageCount }: FabelPageProps) => (
  <AnimatePresence mode={PRESENCE_MODE}>
    <motion.div key={page.pageNumber} {...PAGE_MOTION} className={s.page()}>
      <PagePicture page={page} />
      <div className={s.textCol()}>
        <PageStory page={page} pageCount={pageCount} />
        <ParentTip page={page} />
      </div>
    </motion.div>
  </AnimatePresence>
);
