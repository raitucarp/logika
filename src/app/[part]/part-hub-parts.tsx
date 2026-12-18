import React from "react";
import { SectionCard } from "@/components/part/SectionCard";
import type { ChapterNode, PartNode } from "@/data/catalog";
import { eyebrow, pill, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { chapterPotential, formatPointCount, partPotential } from "@/lib/gamification/points";
import { partHub as s } from "./page.styles";

const { part: partCopy } = pagesCopy;
const { stagePrefix, partPointsPrefix, sectionPointsPrefix, sectionPointsUnit, chapterPrefix, liveLabel, soonLabel } =
  partCopy;
const HERO_CLASS_NAME = surface({ ambient: true, radius: "hero", padding: "lg", className: s.hero() });
const CHAPTER_CLASS_NAME = surface({ padding: "lg", className: "space-y-5" });
const STAGE_CLASS_NAME = eyebrow({ layout: "text", weight: "bold" });

/** The points the whole part can still give, when it gives any. */
function PartPoints({ part }: { readonly part: PartNode }) {
  const potential = partPotential(part);
  if (potential <= 0) return null;
  const pointsLine = `${partPointsPrefix} ${formatPointCount(potential)} ${sectionPointsUnit}`;
  return <p className={pill({ tone: "gold" })}>{pointsLine}</p>;
}

function PartHeroImage({ heroImage, title }: { readonly heroImage?: string; readonly title: string }) {
  if (!heroImage) return null;
  return (
    <div className="lg:col-span-5">
      <img src={heroImage} alt={title} className={s.heroImage()} />
    </div>
  );
}

/** The part's stage number, realm, title and description beside its picture. */
export function PartHero({ part }: { readonly part: PartNode }) {
  const { order, realmName, title, description, heroImage } = part;
  const stageLine = `${stagePrefix} ${String(order).padStart(2, "0")} · ${realmName}`;
  return (
    <header className={HERO_CLASS_NAME}>
      <div className="space-y-3 lg:col-span-7">
        <span className={STAGE_CLASS_NAME}>{stageLine}</span>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className={text({ size: "base" })}>{description}</p>
        <PartPoints part={part} />
      </div>
      <PartHeroImage heroImage={heroImage} title={title} />
    </header>
  );
}

/** "Tersedia" or "Segera", followed by the chapter's points when it has any. */
const chapterStatusLineOf = (chapter: ChapterNode) => {
  const statusLabel = chapter.status === "live" ? liveLabel : soonLabel;
  const potential = chapterPotential(chapter);
  const pointsSuffix = potential > 0 ? ` · ${sectionPointsPrefix} ${formatPointCount(potential)} ${sectionPointsUnit}` : "";
  return `${statusLabel}${pointsSuffix}`;
};

interface ChapterPanelProps {
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
  readonly fallbackImg: string;
}

function ChapterSections({ chapter: { sections }, fallbackImg }: Omit<ChapterPanelProps, "chapterNumber">) {
  if (sections.length === 0) return null;
  const sectionCards = sections.map((section) => <SectionCard key={section.id} sec={section} fallbackImg={fallbackImg} />);
  return <div className={s.sectionGrid()}>{sectionCards}</div>;
}

/** One chapter of the part: its number, title, status, description and topic cards. */
export function ChapterPanel({ chapter, chapterNumber, fallbackImg }: ChapterPanelProps) {
  const chapterLabel = `${chapterPrefix} ${chapterNumber}`;
  const statusLine = chapterStatusLineOf(chapter);
  return (
    <section className={CHAPTER_CLASS_NAME}>
      <div className={s.chapterHead()}>
        <div>
          <span className={s.chapterLabel()}>{chapterLabel}</span>
          <h2 className="mt-0.5 font-display text-2xl font-bold">{chapter.title}</h2>
        </div>
        <span className="text-xs font-semibold text-ink-muted">{statusLine}</span>
      </div>
      <p className={text({ leading: "none" })}>{chapter.description}</p>
      <ChapterSections chapter={chapter} fallbackImg={fallbackImg} />
    </section>
  );
}
