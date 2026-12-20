import React from "react";
import { CrumbLink, CrumbSeparator } from "@/components/Breadcrumbs";
import { GAMIFIED } from "@/components/ui/attributes";
import { eyebrow, pill, surface, text } from "@/components/ui/recipes";
import type { ChapterNode, PartNode } from "@/data/catalog";
import navigationCopy from "@/data/copy/navigation.json";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { chapterPotential, formatPointCount } from "@/lib/gamification/points";

const { chapterPrefix, originalPrefix, pointsPrefix, pointsUnit } = pagesCopy.chapter;
const { breadcrumbHome } = navigationCopy.sectionPage;

const CLASS_NAMES = {
  crumbs: "flex flex-wrap items-center gap-1.5 text-xs text-ink-muted",
  currentCrumb: "font-semibold text-ink",
  hero: surface({ ambient: true, radius: "hero", padding: "lg", className: "space-y-3" }),
  stage: eyebrow({ layout: "text", weight: "bold" }),
  title: "font-display text-4xl font-bold sm:text-5xl",
  original: "text-sm italic text-ink-muted",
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
  const partUrl = `/${part.slug}`;
  return (
    <nav className={CLASS_NAMES.crumbs}>
      <CrumbLink href={SITE_ROUTES.home} label={breadcrumbHome} />
      <CrumbSeparator />
      <CrumbLink href={partUrl} label={part.title} />
      <CrumbSeparator />
      <span className={CLASS_NAMES.currentCrumb}>{chapter.title}</span>
    </nav>
  );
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
  return (
    <header className={CLASS_NAMES.hero}>
      <span className={CLASS_NAMES.stage}>{stageLine}</span>
      <h1 className={CLASS_NAMES.title}>{title}</h1>
      <p className={CLASS_NAMES.original}>{originalLine}</p>
      <p className={CLASS_NAMES.description}>{description}</p>
      <ChapterPoints chapter={chapter} />
    </header>
  );
}
