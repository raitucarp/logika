/** The skills read as a tree: who stands where, how a chapter's skills stack, and where its gates lead. */
import { constant, countBy, flatMap, fromPairs, groupBy, map, max, memoize, sortBy, uniq, values } from "lodash-es";
import { match } from "ts-pattern";
import { skillOwnership } from "./ownership";
import type { SkillChaptersById } from "./skill-source";
import type { Skill, SkillChapter, SkillOwnership, SkillSignals, SkillStanding } from "./skill-types";

export type OwnershipById = Readonly<Record<string, SkillOwnership>>;

const NO_IDS: readonly string[] = [];

const readSkills = ({ skills }: SkillChapter) => skills;
export const everySkillOf = (chapters: SkillChaptersById) => flatMap(values(chapters), readSkills);

export const buildOwnership = (chapters: SkillChaptersById, signals: SkillSignals): OwnershipById => {
  const pairWithOwnership = (skill: Skill): [string, SkillOwnership] => [skill.id, skillOwnership(skill, signals)];
  return fromPairs(map(everySkillOf(chapters), pairWithOwnership));
};

export const requirementsOf = ({ requires, requiresAny = NO_IDS }: Skill) => [...requires, ...requiresAny];

/** Every required skill owned, and one of the alternatives when there are any. */
export const areRequirementsOwned = ({ requires, requiresAny }: Skill, ownership: OwnershipById) => {
  const isOwned = (skillId: string) => ownership[skillId] === "dimiliki";
  return requires.every(isOwned) && (requiresAny === undefined || requiresAny.some(isOwned));
};

export const skillStanding = (skill: Skill, ownership: OwnershipById): SkillStanding => {
  const isMet = areRequirementsOwned(skill, ownership);
  const whenBuilding = () => (isMet ? "dibangun" : "jalan-pintas");
  const whenUntouched = () => (isMet ? "siap" : "belum-siap");
  return match(ownership[skill.id] ?? "belum-terbit")
    .returnType<SkillStanding>()
    .with("dimiliki", constant("dimiliki"))
    .with("dibangun", whenBuilding)
    .with("belum-disentuh", whenUntouched)
    .with("belum-terbit", constant("belum-terbit"))
    .exhaustive();
};

export interface OwnedCount {
  readonly owned: number;
  readonly total: number;
}

const isOwnedEntry = (ownershipOfSkill: SkillOwnership) => ownershipOfSkill === "dimiliki";

export const ownedCountOf = (skills: readonly Skill[], ownership: OwnershipById): OwnedCount => {
  const readOwnership = ({ id }: Skill) => ownership[id];
  const owned = map(skills, readOwnership).filter(isOwnedEntry).length;
  return { owned, total: skills.length };
};

export const countStandings = (skills: readonly Skill[], ownership: OwnershipById) => {
  const standingOf = (skill: Skill) => skillStanding(skill, ownership);
  return countBy(skills, standingOf);
};

/**
 * Rows from the chapter's entrances down to its peak: a skill sits one row below the deepest skill
 * of the same chapter it needs. Requirements from other chapters are gates, not rows.
 */
export const skillLayers = ({ skills }: SkillChapter): readonly (readonly Skill[])[] => {
  const ownIds = new Set(map(skills, "id"));
  const skillsById = fromPairs(map(skills, toIdPair));
  const isOwn = (skillId: string) => ownIds.has(skillId);
  const measureDepth = (skillId: string): number => {
    const ownRequirements = requirementsOf(skillsById[skillId]).filter(isOwn);
    return ownRequirements.length === 0 ? 0 : 1 + (max(map(ownRequirements, depthOf)) ?? 0);
  };
  const depthOf = memoize(measureDepth);
  const readDepth = ({ id }: Skill) => depthOf(id);
  const byDepth = groupBy(skills, readDepth);
  return map(sortBy(Object.keys(byDepth), Number), readRowOf(byDepth));
};

function toIdPair(skill: Skill): [string, Skill] {
  return [skill.id, skill];
}

function readRowOf(byDepth: Readonly<Record<string, readonly Skill[]>>) {
  return (depth: string) => byDepth[depth];
}

/** Skills of other chapters this chapter builds on, in the order they are first needed. */
export const gatesOf = ({ skills }: SkillChapter) => {
  const ownIds = new Set(map(skills, "id"));
  const isForeign = (skillId: string) => !ownIds.has(skillId);
  return uniq(flatMap(skills, requirementsOf).filter(isForeign));
};
