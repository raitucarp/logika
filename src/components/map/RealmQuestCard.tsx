import React from "react";
import { GiSparkles } from "react-icons/gi";
import { PiCheckCircleFill } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type SectionNode } from "@/data/catalog";
import { DECORATIVE_ALT, GAMIFIED, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { imageScrim, pill } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, sectionPotential } from "@/lib/gamification/points";
import { joinClassNames } from "@/lib/class-names";
import { realmQuest as realmQuestStyles } from "./RealmQuestCard.styles";

const copy = pagesCopy.peta.codex;

const QUEST_TAG_CLASS_NAME = joinClassNames(
  pill({ tone: "onImage", size: "xs", caps: true, weight: "bold" }),
  realmQuestStyles.tag()
);
const FORMATS_DONE_CLASS_NAME = "inline-flex items-center gap-1";
const FORMAT_TOTAL = FORMAT_SEQUENCE.length;

interface RealmQuestCardProps {
  readonly section: SectionNode;
  readonly fallbackImage: string;
  readonly done: number;
}

/** The quest's picture with its name in the world on top. */
function QuestMedia({ section: { heroImage, questName }, fallbackImage }: Omit<RealmQuestCardProps, "done">) {
  const pictureSource = heroImage || fallbackImage;
  return (
    <span className={realmQuestStyles.media()}>
      <img src={pictureSource} alt={DECORATIVE_ALT} loading={LAZY_LOADING} className={realmQuestStyles.image()} />
      <span className={imageScrim()} />
      <span className={QUEST_TAG_CLASS_NAME}>
        <GiSparkles className={ICON_SIZES.xs} /> {questName}
      </span>
    </span>
  );
}

/** A bar for the formats done so far. */
function QuestTrack({ done }: Pick<RealmQuestCardProps, "done">) {
  const fillStyle = { width: `${(done / FORMAT_TOTAL) * 100}%` };
  return (
    <span className={realmQuestStyles.track({ className: GAMIFIED })}>
      <span className={realmQuestStyles.fill()} style={fillStyle} />
    </span>
  );
}

/** The formats done, in words, beside the points the quest can give. */
function QuestMeta({ section, done }: Omit<RealmQuestCardProps, "fallbackImage">) {
  const isComplete = done >= FORMAT_TOTAL;
  const pointsLine = `${copy.pointsPrefix} ${formatPointCount(sectionPotential(section))} ${copy.pointsUnit}`;
  return (
    <span className={realmQuestStyles.meta({ className: GAMIFIED })}>
      <span className={FORMATS_DONE_CLASS_NAME}>
        <PiCheckCircleFill className={realmQuestStyles.check({ complete: isComplete })} /> {done} {copy.doneMiddle}{" "}
        {FORMAT_TOTAL} {copy.doneSuffix}
      </span>
      <span>{pointsLine}</span>
    </span>
  );
}

type QuestBodyProps = Pick<RealmQuestCardProps, "section" | "done">;

const QuestBody = ({ section, done }: QuestBodyProps) => (
  <span className={realmQuestStyles.body()}>
    <span className={realmQuestStyles.title()}>{section.title}</span>
    <span className={realmQuestStyles.summary()}>{section.summary}</span>
    <QuestTrack done={done} />
    <QuestMeta section={section} done={done} />
  </span>
);

/** One quest of a realm: its picture, its name in the world and in logic, and how far it has gone. */
export const RealmQuestCard = ({ section, fallbackImage, done }: RealmQuestCardProps) => (
  <AppLink href={getSectionUrl(section)} className={realmQuestStyles.root()}>
    <QuestMedia section={section} fallbackImage={fallbackImage} />
    <QuestBody section={section} done={done} />
  </AppLink>
);
