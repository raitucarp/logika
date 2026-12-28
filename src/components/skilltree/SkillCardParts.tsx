"use client";

import React from "react";
import { map, filter } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { NODE_BY_ID } from "@/lib/curriculum/graph";
import { hasUsableProof } from "@/lib/skills/ownership";
import { skillStanding, type OwnershipById } from "@/lib/skills/skill-tree";
import type { Skill } from "@/lib/skills/skill-types";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";
import { ChipButton, ClassBox, ClassList, HintLine, ListItem } from "./TreePieces";
import { skillConstellation as styles } from "./SkillConstellation.styles";
import { flexBox } from "@/components/ui/recipes";

const { skills: copy } = skilltreeCopy;
const NO_IDS: readonly string[] = [];
const CLASS_NAMES = {
  list: "space-y-1 text-sm text-ink-soft",
  requirementRow: flexBox({ wrap: true, align: "none", gap: "1.5" }),
} as const;

/** Every skill of the tree by id, and the chapter each one belongs to. */
export interface SkillLookup {
  readonly skillsById: Readonly<Record<string, Skill>>;
  readonly chapterOfSkill: Readonly<Record<string, string>>;
}

export interface SkillJump {
  /** Selects a skill of the open chapter. */
  readonly onSelectSkill: (skillId: string) => void;
  /** Opens another chapter. */
  readonly onSelectChapter: (chapterId: string) => void;
}

type RequirementChipsProps = SkillJump & {
  readonly ids: readonly string[];
  readonly chapterId: string;
  readonly lookup: SkillLookup;
  readonly ownership: OwnershipById;
};

/** Required skills as chips coloured by standing; one from another chapter opens that chapter. */
export function RequirementChips({
  ids,
  chapterId,
  lookup,
  ownership,
  onSelectSkill,
  onSelectChapter,
}: RequirementChipsProps) {
  const renderChip = (skillId: string) => {
    const skill = lookup.skillsById[skillId];
    const ownerChapter = lookup.chapterOfSkill[skillId];
    const isForeign = ownerChapter !== chapterId;
    const handleSelect = () => (isForeign ? onSelectChapter(ownerChapter) : onSelectSkill(skillId));
    const chipClassName = styles.gate({ standing: skillStanding(skill, ownership) });
    // A gate names the chapter it opens.
    const chapterName = isForeign ? NODE_BY_ID[ownerChapter].name : undefined;
    return (
      <ChipButton key={skillId} title={chapterName} className={chipClassName} onPress={handleSelect}>
        {skill.name}
      </ChipButton>
    );
  };
  const chips = map(ids, renderChip);
  return <ClassBox className={CLASS_NAMES.requirementRow}>{chips}</ClassBox>;
}

type SkillRequirementsProps = Omit<RequirementChipsProps, "ids"> & { readonly skill: Skill };

/** What the skill needs first: all of `requires`, then one of `requiresAny`; or that it is an entrance. */
export function SkillRequirements({ skill, ...chipProps }: SkillRequirementsProps) {
  const { requires, requiresAny = NO_IDS } = skill;
  const isEntrance = requires.length + requiresAny.length === 0;
  if (isEntrance) return <HintLine>{copy.entrance}</HintLine>;
  const hasAlternatives = requiresAny.length > 0;
  return (
    <ClassBox className={CLASS_NAMES.list}>
      <RequirementChips ids={requires} {...chipProps} />
      <AlternativeChips hasAlternatives={hasAlternatives} ids={requiresAny} {...chipProps} />
    </ClassBox>
  );
}

type AlternativeChipsProps = RequirementChipsProps & { readonly hasAlternatives: boolean };

/** "Salah satu:" and the alternatives, when the skill offers a choice of ways in. */
function AlternativeChips({ hasAlternatives, ...chipProps }: AlternativeChipsProps) {
  if (!hasAlternatives) return null;
  return (
    <div>
      <div className={chapterDetailStyles.clauseMeta()}>{copy.anyPrefix}</div>
      <RequirementChips {...chipProps} />
    </div>
  );
}

interface ProofListProps {
  readonly skill: Skill;
}

/** The ways this skill can be proved, as the ownership rule reads them. */
export function ProofList({ skill }: ProofListProps) {
  const { level, evidence } = skill;
  const { challenge, gameLevels = NO_IDS, reviewCards = NO_IDS } = evidence;
  const canRecall = level !== "menalar" && reviewCards.length > 0;
  const ways = filter(
    [
      challenge ? copy.proof.challenge : "",
      gameLevels.length > 0 ? copy.proof.game : "",
      canRecall ? copy.proof.review : "",
      hasUsableProof(skill) ? "" : copy.proof.section,
    ],
    Boolean
  );
  const renderWay = (way: string) => <ListItem key={way}>{way}</ListItem>;
  const wayItems = map(ways, renderWay);
  return <ClassList className={CLASS_NAMES.list}>{wayItems}</ClassList>;
}
