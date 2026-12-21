"use client";

import React from "react";
import { useAtomValue } from "jotai";
import type { ChapterNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { gamificationAtom } from "@/store/atoms";
import { GAMIFIED } from "@/components/ui/attributes";
import { joinClassNames } from "@/lib/class-names";
import { ChapterConstellation } from "./ChapterConstellation";
import { chapterProgressOf } from "./chapter-progress";
import { chapterProgressPanel as panelStyles } from "./ChapterProgressPanel.styles";

const { progressHeading, progressMiddle, topicsSuffix, formatsSuffix, progressNote, progressLabel } = pagesCopy.chapter;

/** The bar counts finished formats as a share of every format of the published topics. */
const PROGRESS_BAR = { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100 } as const;

const CLASS_NAMES = {
  root: joinClassNames(GAMIFIED, panelStyles.root()),
} as const;

interface ChapterProgressPanelProps {
  readonly chapter: ChapterNode;
}

interface ProgressSummaryProps {
  readonly topicsLine: string;
  readonly formatsLine: string;
  readonly sharePercent: number;
}

/** The two counts, the bar of finished formats and the note that progress stays on this device. */
const ProgressSummary = ({ topicsLine, formatsLine, sharePercent }: ProgressSummaryProps) => {
  const fillStyle = { width: `${sharePercent}%` };
  return (
    <section className={panelStyles.summary()}>
      <h2 className={panelStyles.heading()}>{progressHeading}</h2>
      <p className={panelStyles.counts()}>
        <span className={panelStyles.count()}>{topicsLine}</span>
        <span className={panelStyles.count()}>{formatsLine}</span>
      </p>
      <div {...PROGRESS_BAR} aria-label={progressLabel} aria-valuenow={sharePercent} className={panelStyles.track()}>
        <div className={panelStyles.fill()} style={fillStyle} />
      </div>
      <p className={panelStyles.note()}>{progressNote}</p>
    </section>
  );
};

interface PanelFrameProps {
  readonly children: React.ReactNode;
}

const PanelFrame = ({ children }: PanelFrameProps) => <div className={CLASS_NAMES.root}>{children}</div>;

/** Where the reader stands in the chapter, read from this device: counts, a bar and the chapter's constellation. */
export function ChapterProgressPanel({ chapter }: ChapterProgressPanelProps) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const { topics, completeTopics, doneFormats, totalFormats } = chapterProgressOf(chapter, completedKeys);
  const topicsLine = `${completeTopics} ${progressMiddle} ${topics.length} ${topicsSuffix}`;
  const formatsLine = `${doneFormats} ${progressMiddle} ${totalFormats} ${formatsSuffix}`;
  const sharePercent = totalFormats > 0 ? Math.round((doneFormats / totalFormats) * 100) : 0;
  return (
    <PanelFrame>
      <ProgressSummary topicsLine={topicsLine} formatsLine={formatsLine} sharePercent={sharePercent} />
      <ChapterConstellation chapterTitle={chapter.title} topics={topics} />
    </PanelFrame>
  );
}
