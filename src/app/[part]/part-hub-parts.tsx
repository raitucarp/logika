import { padStart } from "lodash-es";
import React from "react";
import { GAMIFIED } from "@/components/ui/attributes";
import { HeroColumn, HeroEyebrow, HeroFrame, HeroText, HeroTitle } from "@/components/ui/PageHero";
import type { PartNode } from "@/data/catalog";
import { eyebrow, pill, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, partPotential } from "@/lib/gamification/points";
import { partHub as partHubStyles } from "./page.styles";
import { imageAltOf } from "@/lib/image-alts/image-alts";

const { stagePrefix, partPointsPrefix, sectionPointsUnit } = pagesCopy.part;
const STAGE_DIGITS = 2;
const CLASS_NAMES = {
  hero: surface({ ambient: true, radius: "hero", padding: "lg", className: partHubStyles.hero() }),
  heroCopy: "space-y-3 lg:col-span-7",
  heroMedia: "lg:col-span-5",
  heroTitle: "font-display text-4xl font-bold sm:text-5xl",
  heroDescription: text({ size: "base" }),
  stage: eyebrow({ layout: "text", weight: "bold" }),
  points: pill({ tone: "gold", className: GAMIFIED }),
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
  const heroAlt = imageAltOf(heroImage, title);
  return (
    <HeroColumn className={CLASS_NAMES.heroMedia}>
      <img src={heroImage} alt={heroAlt} title={heroAlt} className={partHubStyles.heroImage()} />
    </HeroColumn>
  );
}

/** The part's stage number, realm, title and description beside its picture. */
export function PartHero({ part }: PartPointsProps) {
  const { order, realmName, title, description, heroImage } = part;
  const stageLine = `${stagePrefix} ${padStart(String(order), STAGE_DIGITS, "0")} · ${realmName}`;
  return (
    <HeroFrame className={CLASS_NAMES.hero}>
      <HeroColumn className={CLASS_NAMES.heroCopy}>
        <HeroEyebrow className={CLASS_NAMES.stage} line={stageLine} />
        <HeroTitle className={CLASS_NAMES.heroTitle} line={title} />
        <HeroText className={CLASS_NAMES.heroDescription} line={description} />
        <PartPoints part={part} />
      </HeroColumn>
      <PartHeroImage heroImage={heroImage} title={title} />
    </HeroFrame>
  );
}
