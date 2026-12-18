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

const QUEST_TAG_CLASS_NAME = cn(pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }), s.tag());
const FORMAT_TOTAL = FORMAT_SEQUENCE.length;

interface RealmQuestCardProps {
  readonly sec: SectionNode;
  readonly fallbackImg: string;
  readonly done: number;
}

/** One quest of a realm: its picture, its name in the world and in logic, and how far it has gone. */
export function RealmQuestCard({ sec, fallbackImg, done }: RealmQuestCardProps) {
  const { heroImage, questName, title, summary } = sec;
  const fillStyle = { width: `${(done / FORMAT_TOTAL) * 100}%` };
  const isComplete = done >= FORMAT_TOTAL;
  const pointsLine = `${c.pointsPrefix} ${formatPointCount(sectionPotential(sec))} ${c.pointsUnit}`;
  return (
    <AppLink href={getSectionUrl(sec)} className={s.root()}>
      <span className={s.media()}>
        <img src={heroImage || fallbackImg} alt="" loading="lazy" className={s.image()} />
        <span className={imageScrim()} />
        <span className={QUEST_TAG_CLASS_NAME}>
          <GiSparkles className="h-3 w-3" /> {questName}
        </span>
      </span>
      <span className={s.body()}>
        <span className={s.title()}>{title}</span>
        <span className={s.summary()}>{summary}</span>
        <span className={s.track()}>
          <span className={s.fill()} style={fillStyle} />
        </span>
        <span className={s.meta()}>
          <span className="inline-flex items-center gap-1">
            <PiCheckCircleFill className={s.check({ complete: isComplete })} /> {done} {c.doneMiddle} {FORMAT_TOTAL}{" "}
            {c.doneSuffix}
          </span>
          <span>{pointsLine}</span>
        </span>
      </span>
    </AppLink>
  );
}
