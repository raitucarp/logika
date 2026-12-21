"use client";

import React, { useState } from "react";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { areRequirementsOwned, gatesOf, ownedCountOf, type OwnershipById } from "@/lib/skills/skill-tree";
import type { Skill, SkillChapter } from "@/lib/skills/skill-types";
import { RequirementChips, type SkillLookup } from "./SkillCardParts";
import { SkillCard } from "./SkillCard";
import { SkillConstellation } from "./SkillConstellation";
import type { SkillTreeModel } from "./useSkillTree";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";
import { HintLine } from "./TreePieces";
import { skillConstellation as styles } from "./SkillConstellation.styles";
import { find } from "lodash-es";

const { skills: copy } = skilltreeCopy;

interface ChapterSkillsProps {
  readonly chapterId: string;
  readonly skills: SkillTreeModel;
  readonly onSelectChapter: (chapterId: string) => void;
}

/** The first skill worth showing: the next one within reach, else the first not yet owned, else the first. */
const firstToShow = (skills: readonly Skill[], ownership: OwnershipById) => {
  const isUnowned = ({ id }: Skill) => ownership[id] !== "dimiliki";
  const isWithinReach = (skill: Skill) => isUnowned(skill) && areRequirementsOwned(skill, ownership);
  return find(skills, isWithinReach) ?? find(skills, isUnowned) ?? skills[0];
};

interface ChapterSkillsBodyProps {
  readonly chapter: SkillChapter;
  readonly ownership: OwnershipById;
  readonly lookup: SkillLookup;
  readonly onSelectChapter: (chapterId: string) => void;
}

/** The chapter's class title, its gates, its constellation, and the chosen skill in full. */
function ChapterSkillsBody({ chapter, ownership, lookup, onSelectChapter }: ChapterSkillsBodyProps) {
  const { chapter: chapterId, group, skills } = chapter;
  const pickFirstSkillId = () => firstToShow(skills, ownership).id;
  const [selectedSkillId, setSelectedSkillId] = useState(pickFirstSkillId);
  const { owned, total } = ownedCountOf(skills, ownership);
  const countLine = `${owned}/${total} ${copy.ownedSuffix}`;
  const jump = { onSelectSkill: setSelectedSkillId, onSelectChapter };
  const selectedSkill = lookup.skillsById[selectedSkillId];
  return (
    <section className={styles.root()}>
      <div>
        <div className={chapterDetailStyles.sectionHeading()}>{copy.classLabel}</div>
        <h4 className={styles.className()}>{group.name}</h4>
        <div className={styles.count()}>{countLine}</div>
        <p className={styles.summary()}>{group.summary}</p>
      </div>
      <ChapterGates chapter={chapter} ownership={ownership} lookup={lookup} {...jump} />
      <SkillConstellation
        chapter={chapter}
        ownership={ownership}
        selectedSkillId={selectedSkillId}
        onSelectSkill={setSelectedSkillId}
      />
      <SkillCard skill={selectedSkill} chapterId={chapterId} lookup={lookup} ownership={ownership} {...jump} />
    </section>
  );
}

type ChapterGatesProps = Omit<ChapterSkillsBodyProps, "onSelectChapter"> & {
  readonly onSelectSkill: (skillId: string) => void;
  readonly onSelectChapter: (chapterId: string) => void;
};

/** Skills of earlier chapters this one builds on; each opens its own chapter. */
function ChapterGates({ chapter, ...chipProps }: ChapterGatesProps) {
  const gateIds = gatesOf(chapter);
  if (gateIds.length === 0) return null;
  return (
    <div>
      <div className={chapterDetailStyles.sectionHeading()}>{copy.gatesHeading}</div>
      <RequirementChips ids={gateIds} chapterId={chapter.chapter} {...chipProps} />
    </div>
  );
}

const LoadingHint = () => <HintLine>{copy.loading}</HintLine>;

/** A chapter's skills inside its detail panel, once the skill files have arrived. */
export function ChapterSkills({ chapterId, skills, onSelectChapter }: ChapterSkillsProps) {
  const { chapters, ownership, lookup } = skills;
  const chapter = chapters?.[chapterId];
  if (!chapter) return <LoadingHint />;
  return (
    <ChapterSkillsBody
      key={chapterId}
      chapter={chapter}
      ownership={ownership}
      lookup={lookup}
      onSelectChapter={onSelectChapter}
    />
  );
}
