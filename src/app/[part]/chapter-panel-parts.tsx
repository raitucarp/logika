import { map } from "lodash-es";
import React, { type ReactNode } from "react";
import { GAMIFIED } from "@/components/ui/attributes";
import { SectionCard } from "@/components/part/SectionCard";
import { AppLink } from "@/components/ui/primitives";
import { surface, text } from "@/components/ui/recipes";
import { getChapterUrl, type ChapterNode } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog/types";
import pagesCopy from "@/data/copy/pages.json";
import { chapterPotential, formatPointCount } from "@/lib/gamification/points";
import { partHub as partHubStyles } from "./page.styles";
import { PreviewBadge } from "@/components/preview/PreviewMarks";
import { isChapterPreview } from "@/data/section-preview";

const { sectionPointsPrefix, sectionPointsUnit, chapterPrefix, liveLabel, soonLabel } = pagesCopy.part;
const CLASS_NAMES = {
  chapter: surface({ padding: "lg", className: "space-y-5" }),
  chapterTitle: "mt-0.5 font-display text-2xl font-bold",
  chapterLink: "underline-offset-4 hover:underline",
  chapterStatus: "text-xs font-semibold text-ink-muted",
  chapterDescription: text({ leading: "none" }),
} as const;

interface ChapterStatusProps {
  readonly chapter: ChapterNode;
}

/** "Tersedia" or "Segera", followed by the chapter's points when it has any. */
function ChapterStatus({ chapter }: ChapterStatusProps) {
  const statusLabel = chapter.status === "live" ? liveLabel : soonLabel;
  const potential = chapterPotential(chapter);
  const pointsSuffix =
    potential > 0 ? ` · ${sectionPointsPrefix} ${formatPointCount(potential)} ${sectionPointsUnit}` : "";
  return (
    <span className={CLASS_NAMES.chapterStatus}>
      {statusLabel}
      <span className={GAMIFIED}>{pointsSuffix}</span>
    </span>
  );
}

interface ChapterPanelProps {
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
  readonly fallbackImage: string;
}

interface SectionGridProps {
  readonly children: ReactNode;
}

const SectionGrid = ({ children }: SectionGridProps) => <div className={partHubStyles.sectionGrid()}>{children}</div>;

/** The topic cards of a chapter, published or not. */
export function ChapterSections({ chapter: { sections }, fallbackImage }: Omit<ChapterPanelProps, "chapterNumber">) {
  if (sections.length === 0) return null;
  const renderSectionCard = (section: SectionNode) => (
    <SectionCard key={section.id} section={section} fallbackImage={fallbackImage} />
  );
  const sectionCards = map(sections, renderSectionCard);
  return <SectionGrid>{sectionCards}</SectionGrid>;
}

interface ChapterTitleProps {
  readonly chapter: ChapterNode;
}

/** A published chapter's title leads to its own page; an announced one is only named. */
function ChapterTitle({ chapter }: ChapterTitleProps) {
  const { title, status } = chapter;
  if (status !== "live") return <h2 className={CLASS_NAMES.chapterTitle}>{title}</h2>;
  return (
    <h2 className={CLASS_NAMES.chapterTitle}>
      <AppLink href={getChapterUrl(chapter)} className={CLASS_NAMES.chapterLink}>
        {title}
      </AppLink>
    </h2>
  );
}

/** The chapter's number and title beside its status and points. */
function ChapterHead({ chapter, chapterNumber }: Omit<ChapterPanelProps, "fallbackImage">) {
  const chapterLabel = `${chapterPrefix} ${chapterNumber}`;
  const isPreview = isChapterPreview(chapter);
  return (
    <div className={partHubStyles.chapterHead()}>
      <div>
        <span className={partHubStyles.chapterLabel()}>{chapterLabel}</span> <PreviewBadge isPreview={isPreview} />
        <ChapterTitle chapter={chapter} />
      </div>
      <ChapterStatus chapter={chapter} />
    </div>
  );
}

interface PanelFrameProps {
  readonly children: ReactNode;
}

const PanelFrame = ({ children }: PanelFrameProps) => <section className={CLASS_NAMES.chapter}>{children}</section>;

const ChapterDescription = ({ chapter }: ChapterTitleProps) => (
  <p className={CLASS_NAMES.chapterDescription}>{chapter.description}</p>
);

/** One chapter of the part: its number, title, status, description and topic cards. */
export const ChapterPanel = ({ chapter, chapterNumber, fallbackImage }: ChapterPanelProps) => (
  <PanelFrame>
    <ChapterHead chapter={chapter} chapterNumber={chapterNumber} />
    <ChapterDescription chapter={chapter} />
    <ChapterSections chapter={chapter} fallbackImage={fallbackImage} />
  </PanelFrame>
);
