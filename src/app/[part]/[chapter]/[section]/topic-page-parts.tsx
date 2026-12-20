import React from "react";
import { CrumbLink, CrumbSeparator } from "@/components/Breadcrumbs";
import { coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { getChapterUrl, type ChapterNode, type PartNode, type SectionNode } from "@/data/catalog";
import navigationCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { sectionTableOfContents as otherSectionTableOfContents } from "./page.styles";

const { breadcrumbHome } = navigationCopy.sectionPage;
const CLASS_NAMES = {
  currentCrumb: "font-semibold text-ink",
  hero: surface({ ambient: true, radius: "hero", padding: "xl", className: otherSectionTableOfContents.hero() }),
  heroCopy: "space-y-4 lg:col-span-7",
  heroMedia: "lg:col-span-5",
  heroImage: coverImage({ height: "xl", adaptive: false, rounded: "2xl", className: "shadow-md" }),
  quest: eyebrow({ layout: "text", weight: "bold" }),
  title: heading({ level: "page" }),
  summary: text({ size: "base" }),
} as const;

interface TopicPlaceProps {
  readonly part: PartNode;
  readonly chapter: ChapterNode;
  readonly section: SectionNode;
}

/** Home, part and chapter, down to the topic being shown. */
export function TopicCrumbs({ part, chapter, section }: TopicPlaceProps) {
  const partUrl = `/${part.slug}`;
  return (
    <nav className={otherSectionTableOfContents.crumbs()}>
      <CrumbLink href={SITE_ROUTES.home} label={breadcrumbHome} />
      <CrumbSeparator />
      <CrumbLink href={partUrl} label={part.title} />
      <CrumbSeparator />
      <CrumbLink href={getChapterUrl(chapter)} label={chapter.title} />
      <CrumbSeparator />
      <span className={CLASS_NAMES.currentCrumb}>{section.title}</span>
    </nav>
  );
}

type TopicPictureProps = Pick<SectionNode, "heroImage" | "title">;

function TopicPicture({ heroImage, title }: TopicPictureProps) {
  if (!heroImage) return null;
  return (
    <div className={CLASS_NAMES.heroMedia}>
      <img src={heroImage} alt={title} className={CLASS_NAMES.heroImage} />
    </div>
  );
}

/** The topic's quest name, title and summary beside its picture. */
export function TopicHero({ chapter, section }: Omit<TopicPlaceProps, "part">) {
  const { title, questName, summary, heroImage } = section;
  const questLine = `${chapter.title} · ${questName}`;
  return (
    <header className={CLASS_NAMES.hero}>
      <div className={CLASS_NAMES.heroCopy}>
        <span className={CLASS_NAMES.quest}>{questLine}</span>
        <h1 className={CLASS_NAMES.title}>{title}</h1>
        <p className={CLASS_NAMES.summary}>{summary}</p>
      </div>
      <TopicPicture heroImage={heroImage} title={title} />
    </header>
  );
}
