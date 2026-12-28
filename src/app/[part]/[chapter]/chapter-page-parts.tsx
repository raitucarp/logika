import React from "react";
import { CrumbTrail } from "@/components/navigation/Breadcrumbs";
import { HeroEyebrow, HeroFrame, HeroText, HeroTitle } from "@/components/ui/PageHero";
import { routeLookOf } from "@/components/navigation/route-looks";
import { GAMIFIED, ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { eyebrow, heading, pill, surface, text } from "@/components/ui/recipes";
import { getChapterUrl, type ChapterNode, type PartNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { chapterPotential, formatPointCount } from "@/lib/gamification/points";
import { chapterCrumbs } from "@/lib/seo/page-crumbs";

const { chapterPrefix, originalPrefix, pointsPrefix, pointsUnit } = pagesCopy.chapter;

const CLASS_NAMES = {
  hero: surface({ ambient: true, radius: "hero", padding: "lg", className: "space-y-3" }),
  stage: eyebrow({ layout: "icon", weight: "bold" }),
  title: heading({ level: "display" }),
  original: text({ tone: "muted", leading: "none", className: "italic" }),
  description: text({ size: "base", className: "max-w-3xl" }),
  points: pill({ tone: "gold", className: GAMIFIED }),
} as const;

export interface ChapterPlaceProps {
  readonly part: PartNode;
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
}

/** Home and part, down to this chapter. */
export function ChapterCrumbs({ part, chapter }: Omit<ChapterPlaceProps, "chapterNumber">) {
  const crumbs = chapterCrumbs(part, chapter);
  return <CrumbTrail crumbs={crumbs} />;
}

interface ChapterPointsProps {
  readonly chapter: ChapterNode;
}

/** The points the whole chapter can give, when it gives any. */
function ChapterPoints({ chapter }: ChapterPointsProps) {
  const potential = chapterPotential(chapter);
  if (potential <= 0) return null;
  const pointsLine = `${pointsPrefix} ${formatPointCount(potential)} ${pointsUnit}`;
  return <p className={CLASS_NAMES.points}>{pointsLine}</p>;
}

/** The chapter's number, part, titles, summary and worth. */
export function ChapterHero({ part, chapter, chapterNumber }: ChapterPlaceProps) {
  const { title, originalTitle, description } = chapter;
  const stageLine = `${chapterPrefix} ${chapterNumber} · ${part.title}`;
  const originalLine = `${originalPrefix} ${originalTitle}`;
  const { icon: ChapterIcon } = routeLookOf(getChapterUrl(chapter));
  const stageIcon = <ChapterIcon className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} />;
  return (
    <HeroFrame className={CLASS_NAMES.hero}>
      <HeroEyebrow className={CLASS_NAMES.stage} line={stageLine} icon={stageIcon} />
      <HeroTitle className={CLASS_NAMES.title} line={title} />
      <HeroText className={CLASS_NAMES.original} line={originalLine} />
      <HeroText className={CLASS_NAMES.description} line={description} />
      <ChapterPoints chapter={chapter} />
    </HeroFrame>
  );
}
