import React from "react";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, sectionPotential } from "@/lib/gamification/points";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, eyebrow, heading, imageScrim, pill, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { sectionCard as s } from "./SectionCard.styles";

export function SectionCard({
  sec,
  fallbackImg,
}: {
  sec: SectionNode;
  fallbackImg: string;
}) {
  const cardImg = sec.heroImage || fallbackImg;
  if (sec.status !== "live") {
    return (
      <div className={s.root({ locked: true })}>
        <div className={s.media({ locked: true })}>
          <img src={cardImg} alt={sec.title} className={s.image({ locked: true })} />
          <div className={s.lockedOverlay()}>
            <span className={eyebrow({ tone: "inverse", size: "xs", weight: "bold" })}>{sec.questName}</span>
            <GiPadlock className="h-4 w-4 text-white/80" />
          </div>
        </div>
        <div className={s.body({ locked: true })}>
          <div>
            <div className={heading({ level: "sm" })}>{sec.title}</div>
            <p className={s.summary({ locked: true })}>{sec.summary}</p>
          </div>
          <div className={text({ tone: "muted", size: "xs", weight: "medium", leading: "none" })}>{pagesCopy.part.sectionSoon}</div>
        </div>
      </div>
    );
  }

  return (
    <AppLink href={getSectionUrl(sec)} className={s.root()}>
      <div className={s.media()}>
        <img src={cardImg} alt={sec.title} className={s.image()} />
        <div className={imageScrim()} />
        <span className={cn(pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }), s.questTag())}>
          <GiSparkles className="h-3 w-3" /> {sec.questName}
        </span>
      </div>
      <div className={s.body()}>
        <div>
          <div className={heading({ level: "sub" })}>{sec.title}</div>
          <p className={s.summary()}>{sec.summary}</p>
        </div>
        <div className={cn(cardFooter({ size: "sm" }), "font-semibold text-primary")}>
          <span>{pagesCopy.part.sectionPointsPrefix} {formatPointCount(sectionPotential(sec))} {pagesCopy.part.sectionPointsUnit}</span>
          <PiArrowRightBold className="h-4 w-4" />
        </div>
      </div>
    </AppLink>
  );
}
