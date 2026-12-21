/** Where each skill of a chapter sits in the constellation: rows from the entrances down to the peak. */
import { chunk, flatMap, fromPairs, map, filter } from "lodash-es";
import { requirementsOf, skillLayers } from "@/lib/skills/skill-tree";
import type { Skill, SkillChapter } from "@/lib/skills/skill-types";

/** More than this many in one row would crowd a phone; the rest wrap to the next row. */
const SKILLS_PER_ROW = 6;
const ROW_GAP = 46;
const EDGE_PADDING = 24;
/** Horizontal positions run from 0 to this, so the drawing scales to any panel width. */
export const FIELD_WIDTH = 100;

export interface PlacedSkill {
  readonly skill: Skill;
  /** Percent of the field width. */
  readonly x: number;
  /** Pixels from the top. */
  readonly y: number;
}

export interface SkillLink {
  readonly key: string;
  readonly from: PlacedSkill;
  readonly to: PlacedSkill;
  /** One of several alternatives, drawn dashed. */
  readonly isAlternative: boolean;
}

export interface Placement {
  readonly placed: readonly PlacedSkill[];
  readonly links: readonly SkillLink[];
  readonly height: number;
}

const placeRow = (skills: readonly Skill[], rowIndex: number): readonly PlacedSkill[] => {
  const slotWidth = FIELD_WIDTH / (skills.length + 1);
  const placeSkill = (skill: Skill, slot: number) => ({
    skill,
    x: slotWidth * (slot + 1),
    y: EDGE_PADDING + rowIndex * ROW_GAP,
  });
  return map(skills, placeSkill);
};

const splitCrowdedLayer = (layer: readonly Skill[]) => chunk(layer, SKILLS_PER_ROW);

export const placeChapter = (chapter: SkillChapter): Placement => {
  const rows = flatMap(skillLayers(chapter), splitCrowdedLayer);
  const placed = flatMap(rows, placeRow);
  const placedById = fromPairs(map(placed, toIdPair));
  const linksInto = (target: PlacedSkill): readonly SkillLink[] => {
    const alternatives = new Set(target.skill.requiresAny);
    const isInChapter = (skillId: string) => placedById[skillId] !== undefined;
    const createLink = (skillId: string) => ({
      key: `${skillId}>${target.skill.id}`,
      from: placedById[skillId],
      to: target,
      isAlternative: alternatives.has(skillId),
    });
    return map(filter(requirementsOf(target.skill), isInChapter), createLink);
  };
  const height = EDGE_PADDING * 2 + Math.max(rows.length - 1, 0) * ROW_GAP;
  return { placed, links: flatMap(placed, linksInto), height };
};

function toIdPair(placedSkill: PlacedSkill): [string, PlacedSkill] {
  return [placedSkill.skill.id, placedSkill];
}
