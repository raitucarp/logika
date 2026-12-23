"use client";

import React from "react";
import { GiCrown, GiSparkles } from "react-icons/gi";
import { map } from "lodash-es";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { skillStanding } from "@/lib/skills/skill-tree";
import type { Skill, SkillKind } from "@/lib/skills/skill-types";
import { abilityIconOf } from "./chapter-icons";
import { InkStamp, NO_DETAIL, type RubricMark } from "./InkStamp";
import { FieldSpot, InkStrokes, SampleField } from "./SampleField";
import type { GateSeal, NearLayout, PlacedSeal } from "./sample-layout-types";
import type { SampleTree } from "./useSampleTree";

const { aria } = sampleCopy;
const { skills: skillCopy } = skilltreeCopy;
const SEAL_SIDE = "beside";
const GATE_SIZE = "gate";
const ICON_BY_KIND: Readonly<Record<SkillKind, typeof GiCrown | null>> = {
  kecil: null,
  utama: GiSparkles,
  puncak: GiCrown,
};

interface NearViewProps {
  readonly tree: SampleTree;
  readonly layout: NearLayout;
}

/** One chapter's skills as seals growing to the peak, with the chapters it builds on as gates at its foot. */
export function NearView({ tree, layout }: NearViewProps) {
  const { skillInk, chapterInk, ownership, nearPath, chosenSkill, chooseSkill, chooseChapter } = tree;
  const { size, wordsWidth, isColumn, seals, gates, strokes } = layout;
  const skillsById = new Map(map(seals, pairSealWithId));
  const inkOfNode = (nodeId: string) => {
    const skill = skillsById.get(nodeId);
    return skill ? skillInk(skill) : chapterInk(nodeId);
  };
  const placeSeal = (seal: PlacedSeal) => {
    const { skill, outline } = seal;
    const { id, name, kind } = skill;
    const pathMark: RubricMark = nearPath.has(id) ? "path" : "none";
    const rubric: RubricMark = id === chosenSkill ? "chosen" : pathMark;
    const choose = () => chooseSkill(id);
    const kindName = skillCopy.kind[kind];
    const detail = kind === "kecil" ? NO_DETAIL : kindName;
    const label = `${name}, ${kindName}, ${skillCopy.standing[skillStanding(skill, ownership)]}`;
    return (
      <FieldSpot key={id} point={seal} size={size}>
        <InkStamp
          outline={outline}
          ink={skillInk(skill)}
          rubric={rubric}
          icon={ICON_BY_KIND[kind]}
          size={kind}
          side={SEAL_SIDE}
          title={name}
          detail={detail}
          label={label}
          onPress={choose}
        />
      </FieldSpot>
    );
  };
  const placeGate = (gate: GateSeal) => {
    const { chapterId, classTitle, outline } = gate;
    const rubric: RubricMark = nearPath.has(chapterId) ? "path" : "none";
    const open = () => chooseChapter(chapterId);
    const label = `${skillCopy.gatesHeading}: ${classTitle}`;
    return (
      <FieldSpot key={chapterId} point={gate} size={size}>
        <InkStamp
          outline={outline}
          ink={chapterInk(chapterId)}
          rubric={rubric}
          icon={abilityIconOf(chapterId)}
          size={GATE_SIZE}
          side={SEAL_SIDE}
          title={classTitle}
          detail={skillCopy.gatesHeading}
          label={label}
          onPress={open}
        />
      </FieldSpot>
    );
  };
  const drawing = <InkStrokes strokes={strokes} path={nearPath} inkOf={inkOfNode} isHushed={isColumn} />;
  const gateStamps = map(gates, placeGate);
  const sealButtons = map(seals, placeSeal);
  return (
    <SampleField size={size} wordsWidth={wordsWidth} isColumn={isColumn} label={aria.near} drawing={drawing}>
      {gateStamps}
      {sealButtons}
    </SampleField>
  );
}

function pairSealWithId({ skill }: PlacedSeal): [string, Skill] {
  return [skill.id, skill];
}
