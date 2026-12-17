import React from "react";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { match } from "ts-pattern";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, sectionPotential } from "@/lib/gamification/points";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, eyebrow, heading, imageScrim, pill, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { sectionCard as s } from "./SectionCard.styles";

const { sectionSoon, sectionPointsPrefix, sectionPointsUnit } = pagesCopy.part;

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
  const lockedVariant = { locked: true };
  const questNameClassName = eyebrow({ tone: "inverse", size: "xs", weight: "bold" });
  const soonClassName = text({ tone: "muted", size: "xs", weight: "medium", leading: "none" });
  return (
    <div className={s.root(lockedVariant)}>
      <div className={s.media(lockedVariant)}>
        <img src={cardImage} alt={title} className={s.image(lockedVariant)} />
        <div className={s.lockedOverlay()}>
          <span className={questNameClassName}>{questName}</span>
          <GiPadlock className="h-4 w-4 text-white/80" />
        </div>
      </div>
      <div className={s.body(lockedVariant)}>
        <div>
          <div className={heading({ level: "sm" })}>{title}</div>
          <p className={s.summary(lockedVariant)}>{summary}</p>
        </div>
        <div className={soonClassName}>{sectionSoon}</div>
      </div>
    </div>
  );
}

/** A published section: links to its table of contents and shows the points it is worth. */
function LiveSectionCard({ section, cardImage }: SectionCardViewProps) {
  const { title, questName, summary } = section;
  const sectionUrl = getSectionUrl(section);
  const questTagClassName = cn(pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }), s.questTag());
  const footerClassName = cn(cardFooter({ size: "sm" }), "font-semibold text-primary");
  const potentialPoints = formatPointCount(sectionPotential(section));
  const pointsLabel = `${sectionPointsPrefix} ${potentialPoints} ${sectionPointsUnit}`;
  return (
    <AppLink href={sectionUrl} className={s.root()}>
      <div className={s.media()}>
        <img src={cardImage} alt={title} className={s.image()} />
        <div className={imageScrim()} />
        <span className={questTagClassName}>
          <GiSparkles className="h-3 w-3" /> {questName}
        </span>
      </div>
      <div className={s.body()}>
        <div>
          <div className={heading({ level: "sub" })}>{title}</div>
          <p className={s.summary()}>{summary}</p>
        </div>
        <div className={footerClassName}>
          <span>{pointsLabel}</span>
          <PiArrowRightBold className="h-4 w-4" />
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
