import React from "react";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { match } from "ts-pattern";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, sectionPotential } from "@/lib/gamification/points";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, eyebrow, heading, imageScrim, pill, text } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import { sectionCard as sectionCardStyles } from "./SectionCard.styles";
import { imageAltOf } from "@/lib/image-alts/image-alts";

const { sectionSoon, sectionPointsPrefix, sectionPointsUnit } = pagesCopy.part;

const IS_LOCKED = { locked: true } as const;
const CLASS_NAMES = {
  lockedQuest: eyebrow({ tone: "inverse", size: "xs", weight: "bold" }),
  padlock: "h-4 w-4 text-white/80",
  lockedTitle: heading({ level: "sm" }),
  soon: text({ tone: "muted", size: "xs", weight: "medium", leading: "none" }),
  questTag: joinClassNames(
    pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }),
    sectionCardStyles.questTag()
  ),
  liveTitle: heading({ level: "sub" }),
  footer: joinClassNames(cardFooter({ size: "sm" }), "font-semibold text-primary"),
} as const;

interface SectionCardProps {
  readonly section: SectionNode;
  readonly fallbackImage: string;
}

interface SectionCardViewProps {
  readonly section: SectionNode;
  readonly cardImage: string;
}

/** A section not published yet: greyed out, padlocked and not a link. */
function LockedSectionCard({ section, cardImage }: SectionCardViewProps) {
  const { title, questName, summary } = section;
  const cardAlt = imageAltOf(cardImage, title);
  return (
    <div className={sectionCardStyles.root(IS_LOCKED)}>
      <div className={sectionCardStyles.media(IS_LOCKED)}>
        <img src={cardImage} alt={cardAlt} title={cardAlt} className={sectionCardStyles.image(IS_LOCKED)} />
        <div className={sectionCardStyles.lockedOverlay()}>
          <span className={CLASS_NAMES.lockedQuest}>{questName}</span>
          <GiPadlock className={CLASS_NAMES.padlock} />
        </div>
      </div>
      <div className={sectionCardStyles.body(IS_LOCKED)}>
        <div>
          <div className={CLASS_NAMES.lockedTitle}>{title}</div>
          <p className={sectionCardStyles.summary(IS_LOCKED)}>{summary}</p>
        </div>
        <div className={CLASS_NAMES.soon}>{sectionSoon}</div>
      </div>
    </div>
  );
}

/** A published section: links to its table of contents and shows the points it is worth. */
function LiveSectionCard({ section, cardImage }: SectionCardViewProps) {
  const { title, questName, summary } = section;
  const sectionUrl = getSectionUrl(section);
  const potentialPoints = formatPointCount(sectionPotential(section));
  const pointsLabel = `${sectionPointsPrefix} ${potentialPoints} ${sectionPointsUnit}`;
  const cardAlt = imageAltOf(cardImage, title);
  return (
    <AppLink href={sectionUrl} className={sectionCardStyles.root()}>
      <div className={sectionCardStyles.media()}>
        <img src={cardImage} alt={cardAlt} title={cardAlt} className={sectionCardStyles.image()} />
        <div className={imageScrim()} />
        <span className={CLASS_NAMES.questTag}>
          <GiSparkles className={ICON_SIZES.xs} /> {questName}
        </span>
      </div>
      <div className={sectionCardStyles.body()}>
        <div>
          <div className={CLASS_NAMES.liveTitle}>{title}</div>
          <p className={sectionCardStyles.summary()}>{summary}</p>
        </div>
        <div className={CLASS_NAMES.footer}>
          <span className={GAMIFIED}>{pointsLabel}</span>
          <PiArrowRightBold className={ICON_SIZES.md} />
        </div>
      </div>
    </AppLink>
  );
}

export function SectionCard({ section, fallbackImage }: SectionCardProps) {
  const cardImage = section.heroImage || fallbackImage;
  const viewProps = { section, cardImage };
  const whenLive = () => <LiveSectionCard {...viewProps} />;
  const otherwiseLocked = () => <LockedSectionCard {...viewProps} />;
  return match(section.status).with("live", whenLive).otherwise(otherwiseLocked);
}
