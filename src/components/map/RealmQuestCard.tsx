import React from "react";
import { GiSparkles } from "react-icons/gi";
import { PiCheckCircleFill } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type SectionNode } from "@/data/catalog";
import { DECORATIVE_ALT, GAMIFIED, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { imageScrim, pill } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, sectionPotential } from "@/lib/gamification/points";
import { cn } from "@/lib/utils";
import { realmQuest as s } from "./RealmQuestCard.styles";

const c = pagesCopy.peta.codex;

const QUEST_TAG_CLASS_NAME = cn(pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }), s.tag());
const FORMATS_DONE_CLASS_NAME = "inline-flex items-center gap-1";
const FORMAT_TOTAL = FORMAT_SEQUENCE.length;

interface RealmQuestCardProps {
  readonly sec: SectionNode;
  readonly fallbackImg: string;
  readonly done: number;
}

/** The quest's picture with its name in the world on top. */
const QuestMedia = ({ sec: { heroImage, questName }, fallbackImg }: Omit<RealmQuestCardProps, "done">) => (
  <span className={s.media()}>
    <img src={heroImage || fallbackImg} alt={DECORATIVE_ALT} loading={LAZY_LOADING} className={s.image()} />
    <span className={imageScrim()} />
    <span className={QUEST_TAG_CLASS_NAME}>
      <GiSparkles className={ICON_SIZES.xs} /> {questName}
    </span>
  </span>
);

/** A bar for the formats done so far. */
function QuestTrack({ done }: Pick<RealmQuestCardProps, "done">) {
  const fillStyle = { width: `${(done / FORMAT_TOTAL) * 100}%` };
  return (
    <span className={s.track({ className: GAMIFIED })}>
      <span className={s.fill()} style={fillStyle} />
    </span>
  );
}

/** The formats done, in words, beside the points the quest can give. */
function QuestMeta({ sec, done }: Omit<RealmQuestCardProps, "fallbackImg">) {
  const isComplete = done >= FORMAT_TOTAL;
  const pointsLine = `${c.pointsPrefix} ${formatPointCount(sectionPotential(sec))} ${c.pointsUnit}`;
  return (
    <span className={s.meta({ className: GAMIFIED })}>
      <span className={FORMATS_DONE_CLASS_NAME}>
        <PiCheckCircleFill className={s.check({ complete: isComplete })} /> {done} {c.doneMiddle} {FORMAT_TOTAL}{" "}
        {c.doneSuffix}
      </span>
      <span>{pointsLine}</span>
    </span>
  );
}

/** One quest of a realm: its picture, its name in the world and in logic, and how far it has gone. */
export const RealmQuestCard = ({ sec, fallbackImg, done }: RealmQuestCardProps) => (
  <AppLink href={getSectionUrl(sec)} className={s.root()}>
    <QuestMedia sec={sec} fallbackImg={fallbackImg} />
    <span className={s.body()}>
      <span className={s.title()}>{sec.title}</span>
      <span className={s.summary()}>{sec.summary}</span>
      <QuestTrack done={done} />
      <QuestMeta sec={sec} done={done} />
    </span>
  </AppLink>
);
