import React from "react";
import { GiSparkles } from "react-icons/gi";
import { PiCheckCircleFill } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type SectionNode } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { imageScrim, pill } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, sectionPotential } from "@/lib/gamification/points";
import { cn } from "@/lib/utils";
import { realmQuest as s } from "./RealmQuestCard.styles";

const c = pagesCopy.peta.codex;

/** One quest of a realm: its picture, its name in the world and in logic, and how far it has gone. */
export function RealmQuestCard({ sec, fallbackImg, done }: { sec: SectionNode; fallbackImg: string; done: number }) {
  const total = FORMAT_SEQUENCE.length;
  return (
    <AppLink href={getSectionUrl(sec)} className={s.root()}>
      <span className={s.media()}>
        <img src={sec.heroImage || fallbackImg} alt="" loading="lazy" className={s.image()} />
        <span className={imageScrim()} />
        <span className={cn(pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }), s.tag())}>
          <GiSparkles className="h-3 w-3" /> {sec.questName}
        </span>
      </span>
      <span className={s.body()}>
        <span className={s.title()}>{sec.title}</span>
        <span className={s.summary()}>{sec.summary}</span>
        <span className={s.track()}>
          <span className={s.fill()} style={{ width: `${(done / total) * 100}%` }} />
        </span>
        <span className={s.meta()}>
          <span className="inline-flex items-center gap-1">
            <PiCheckCircleFill className={s.check({ complete: done >= total })} /> {done} {c.doneMiddle} {total} {c.doneSuffix}
          </span>
          <span>
            {c.pointsPrefix} {formatPointCount(sectionPotential(sec))} {c.pointsUnit}
          </span>
        </span>
      </span>
    </AppLink>
  );
}
