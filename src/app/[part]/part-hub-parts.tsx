import React from "react";
import { GAMIFIED } from "@/components/ui/attributes";
import { SectionCard } from "@/components/part/SectionCard";
import { AppLink } from "@/components/ui/primitives";
import { getChapterUrl, type ChapterNode, type PartNode } from "@/data/catalog";
import { eyebrow, pill, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { chapterPotential, formatPointCount, partPotential } from "@/lib/gamification/points";
import { partHub as partHubStyles } from "./page.styles";
import type { SectionNode } from "@/data/catalog/types";

const { part: partCopy } = pagesCopy;
const { stagePrefix, partPointsPrefix, sectionPointsPrefix, sectionPointsUnit, chapterPrefix, liveLabel, soonLabel } =
  partCopy;
const CLASS_NAMES = {
  hero: surface({ ambient: true, radius: "hero", padding: "lg", className: partHubStyles.hero() }),
  heroCopy: "space-y-3 lg:col-span-7",
  heroMedia: "lg:col-span-5",
  heroTitle: "font-display text-4xl font-bold sm:text-5xl",
  heroDescription: text({ size: "base" }),
  stage: eyebrow({ layout: "text", weight: "bold" }),
  points: pill({ tone: "gold", className: GAMIFIED }),
  chapter: surface({ padding: "lg", className: "space-y-5" }),
  chapterTitle: "mt-0.5 font-display text-2xl font-bold",
  chapterLink: "underline-offset-4 hover:underline",
  chapterStatus: "text-xs font-semibold text-ink-muted",
  chapterDescription: text({ leading: "none" }),
} as const;

interface PartPointsProps {
  readonly part: PartNode;
}

/** The points the whole part can still give, when it gives any. */
function PartPoints({ part }: PartPointsProps) {
  const potential = partPotential(part);
  if (potential <= 0) return null;
  const pointsLine = `${partPointsPrefix} ${formatPointCount(potential)} ${sectionPointsUnit}`;
  return <p className={CLASS_NAMES.points}>{pointsLine}</p>;
}

interface PartHeroImageProps {
  readonly heroImage?: string;
  readonly title: string;
}

function PartHeroImage({ heroImage, title }: PartHeroImageProps) {
  if (!heroImage) return null;
  return (
    <div className={CLASS_NAMES.heroMedia}>
      <img src={heroImage} alt={title} className={partHubStyles.heroImage()} />
    </div>
  );
}

/** The part's stage number, realm, title and description beside its picture. */
export function PartHero({ part }: PartPointsProps) {
  const { order, realmName, title, description, heroImage } = part;
  const stageLine = `${stagePrefix} ${String(order).padStart(2, "0")} · ${realmName}`;
  return (
    <header className={CLASS_NAMES.hero}>
      <div className={CLASS_NAMES.heroCopy}>
        <span className={CLASS_NAMES.stage}>{stageLine}</span>
        <h1 className={CLASS_NAMES.heroTitle}>{title}</h1>
        <p className={CLASS_NAMES.heroDescription}>{description}</p>
        <PartPoints part={part} />
      </div>
      <PartHeroImage heroImage={heroImage} title={title} />
    </header>
  );
}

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

/** The topic cards of a chapter, published or not. */
export function ChapterSections({ chapter: { sections }, fallbackImage }: Omit<ChapterPanelProps, "chapterNumber">) {
  if (sections.length === 0) return null;
  const renderSectionCard = (section: SectionNode) => (
    <SectionCard key={section.id} section={section} fallbackImage={fallbackImage} />
  );
  const sectionCards = sections.map(renderSectionCard);
  return <div className={partHubStyles.sectionGrid()}>{sectionCards}</div>;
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
  return (
    <div className={partHubStyles.chapterHead()}>
      <div>
        <span className={partHubStyles.chapterLabel()}>{chapterLabel}</span>
        <ChapterTitle chapter={chapter} />
      </div>
      <ChapterStatus chapter={chapter} />
    </div>
  );
}

/** One chapter of the part: its number, title, status, description and topic cards. */
export const ChapterPanel = ({ chapter, chapterNumber, fallbackImage }: ChapterPanelProps) => (
  <section className={CLASS_NAMES.chapter}>
    <ChapterHead chapter={chapter} chapterNumber={chapterNumber} />
    <p className={CLASS_NAMES.chapterDescription}>{chapter.description}</p>
    <ChapterSections chapter={chapter} fallbackImage={fallbackImage} />
  </section>
);
