import React from "react";
import { CrumbTrail } from "@/components/navigation/Breadcrumbs";
import { HeroColumn, HeroEyebrow, HeroFrame, HeroText, HeroTitle } from "@/components/ui/PageHero";
import { coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import type { ChapterNode, PartNode, SectionNode } from "@/data/catalog";
import { sectionCrumbs } from "@/lib/seo/page-crumbs";
import { sectionTableOfContents as otherSectionTableOfContents } from "./page.styles";
import { imageAltOf } from "@/lib/image-alts/image-alts";
import { TopicImage } from "@/components/preview/TopicImage";

const CLASS_NAMES = {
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
export function TopicCrumbs({ part, section }: Omit<TopicPlaceProps, "chapter">) {
  const crumbs = sectionCrumbs(part, section);
  return <CrumbTrail crumbs={crumbs} />;
}

type TopicPictureProps = Pick<SectionNode, "heroImage" | "title">;

function TopicPicture({ heroImage, title }: TopicPictureProps) {
  if (!heroImage) return null;
  const heroAlt = imageAltOf(heroImage, title);
  return (
    <HeroColumn className={CLASS_NAMES.heroMedia}>
      <TopicImage source={heroImage} fallbackAlt={heroAlt} className={CLASS_NAMES.heroImage} />
    </HeroColumn>
  );
}

/** The topic's quest name, title and summary beside its picture. */
export function TopicHero({ chapter, section }: Omit<TopicPlaceProps, "part">) {
  const { title, questName, summary, heroImage } = section;
  const questLine = `${chapter.title} · ${questName}`;
  return (
    <HeroFrame className={CLASS_NAMES.hero}>
      <HeroColumn className={CLASS_NAMES.heroCopy}>
        <HeroEyebrow className={CLASS_NAMES.quest} line={questLine} />
        <HeroTitle className={CLASS_NAMES.title} line={title} />
        <HeroText className={CLASS_NAMES.summary} line={summary} />
      </HeroColumn>
      <TopicPicture heroImage={heroImage} title={title} />
    </HeroFrame>
  );
}
