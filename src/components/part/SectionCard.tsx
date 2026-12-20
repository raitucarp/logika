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
import { cn } from "@/lib/utils";
import { sectionCard as s } from "./SectionCard.styles";

const { sectionSoon, sectionPointsPrefix, sectionPointsUnit } = pagesCopy.part;

const IS_LOCKED = { locked: true } as const;
const CLASS_NAMES = {
  lockedQuest: eyebrow({ tone: "inverse", size: "xs", weight: "bold" }),
  padlock: "h-4 w-4 text-white/80",
  lockedTitle: heading({ level: "sm" }),
  soon: text({ tone: "muted", size: "xs", weight: "medium", leading: "none" }),
  questTag: cn(pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }), s.questTag()),
  liveTitle: heading({ level: "sub" }),
  footer: cn(cardFooter({ size: "sm" }), "font-semibold text-primary"),
} as const;

interface SectionCardProps {
  readonly sec: SectionNode;
  readonly fallbackImg: string;
}

interface SectionCardViewProps {
  readonly section: SectionNode;
  readonly cardImage: string;
}

/** A section not published yet: greyed out, padlocked and not a link. */
function LockedSectionCard({ section, cardImage }: SectionCardViewProps) {
  const { title, questName, summary } = section;
  return (
    <div className={s.root(IS_LOCKED)}>
      <div className={s.media(IS_LOCKED)}>
        <img src={cardImage} alt={title} className={s.image(IS_LOCKED)} />
        <div className={s.lockedOverlay()}>
          <span className={CLASS_NAMES.lockedQuest}>{questName}</span>
          <GiPadlock className={CLASS_NAMES.padlock} />
        </div>
      </div>
      <div className={s.body(IS_LOCKED)}>
        <div>
          <div className={CLASS_NAMES.lockedTitle}>{title}</div>
          <p className={s.summary(IS_LOCKED)}>{summary}</p>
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
  return (
    <AppLink href={sectionUrl} className={s.root()}>
      <div className={s.media()}>
        <img src={cardImage} alt={title} className={s.image()} />
        <div className={imageScrim()} />
        <span className={CLASS_NAMES.questTag}>
          <GiSparkles className={ICON_SIZES.xs} /> {questName}
        </span>
      </div>
      <div className={s.body()}>
        <div>
          <div className={CLASS_NAMES.liveTitle}>{title}</div>
          <p className={s.summary()}>{summary}</p>
        </div>
        <div className={CLASS_NAMES.footer}>
          <span className={GAMIFIED}>{pointsLabel}</span>
          <PiArrowRightBold className={ICON_SIZES.md} />
        </div>
      </div>
    </AppLink>
  );
}

export function SectionCard({ sec: section, fallbackImg }: SectionCardProps) {
  const cardImage = section.heroImage || fallbackImg;
  const viewProps = { section, cardImage };
  return match(section.status)
    .with("live", () => <LiveSectionCard {...viewProps} />)
    .otherwise(() => <LockedSectionCard {...viewProps} />);
}
