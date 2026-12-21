import { countBy, flatMap, fromPairs, keyBy, map } from "lodash-es";
import { describe, expect, it } from "vitest";
import {
  allSkills,
  chapters,
  createChapterCase,
  nodes,
  type ChapterPrerequisite,
  type Skill,
  type SkillChapter,
} from "./skills-fixture";

/**
 * Skills form a passive tree, not a list: requirements cross chapters along the chapter graph,
 * every chapter branches and merges, one peak crowns it (nothing in the chapter builds on it), and nothing loops back.
 */
const KINDS = ["kecil", "utama", "puncak"];
const MIN_ALTERNATIVES = 2;

const skillsById = keyBy(allSkills, "id");
const pairWithChapter =
  (chapter: string) =>
  ({ id }: Skill) => [id, chapter];
const pairSkillsWithChapter = ({ chapter, skills }: SkillChapter) => map(skills, pairWithChapter(chapter));
const chapterOfSkill: Readonly<Record<string, string>> = fromPairs(flatMap(chapters, pairSkillsWithChapter));
const nodesById = keyBy(nodes, "id");

const readAlternatives = ({ any }: ChapterPrerequisite) => any;
const directPrerequisites = (chapterId: string) => flatMap(nodesById[chapterId]?.prereqs ?? [], readAlternatives);
const addAncestor = (seen: ReadonlySet<string>, chapterId: string): ReadonlySet<string> =>
  seen.has(chapterId) ? seen : directPrerequisites(chapterId).reduce(addAncestor, new Set([...seen, chapterId]));
const ancestorsOf = (chapterId: string) => directPrerequisites(chapterId).reduce(addAncestor, new Set<string>());

const requirementsOf = ({ requires = [], requiresAny = [] }: Skill) => [...requires, ...requiresAny];
const hasMerge = (skill: Skill) => requirementsOf(skill).length >= MIN_ALTERNATIVES;
const isPeak = ({ kind }: Skill) => kind === "puncak";

/** Peels off skills whose requirements are all settled; whatever cannot be peeled sits on a cycle. */
const peelSettled = (remaining: readonly Skill[]): readonly Skill[] => {
  const remainingIds = new Set(map(remaining, "id"));
  const isRemaining = (skillId: string) => remainingIds.has(skillId);
  const waitsOnRemaining = (skill: Skill) => requirementsOf(skill).some(isRemaining);
  const next = remaining.filter(waitsOnRemaining);
  return next.length === remaining.length ? next : peelSettled(next);
};

const createSkillIdCase = ({ id }: Skill) => [id] as const;
const isUnknownSkill = (skillId: string) => skillsById[skillId] === undefined;

describe("skill tree graph", () => {
  it("never loops back on itself", () => {
    expect(map(peelSettled(allSkills), "id")).toEqual([]);
  });

  it("points every requirement at a skill that exists", () => {
    expect(flatMap(allSkills, requirementsOf).filter(isUnknownSkill)).toEqual([]);
  });

  it.each(chapters.map(createChapterCase))("grows %s as a branching tree", (chapterId, { skills }) => {
    const ownIds = new Set(map(skills, "id"));
    const allowedChapters = ancestorsOf(chapterId);
    const hasPrerequisites = directPrerequisites(chapterId).length > 0;
    const isOwn = (skillId: string) => ownIds.has(skillId);
    const isAllowedCrossing = (skillId: string) => isOwn(skillId) || allowedChapters.has(chapterOfSkill[skillId]);
    const isUngated = (skill: Skill) => hasPrerequisites && requirementsOf(skill).length === 0;
    const readOwnRequirements = (skill: Skill) => requirementsOf(skill).filter(isOwn);
    const dependentCounts = countBy(flatMap(skills, readOwnRequirements));
    const isBranch = (count: number) => count >= MIN_ALTERNATIVES;

    const isRequiredInChapter = ({ id }: Skill) => dependentCounts[id] !== undefined;

    expect(skills.filter(isPeak)).toHaveLength(1);
    expect(skills.filter(isPeak).filter(isRequiredInChapter)).toEqual([]);
    expect(skills.filter(isUngated)).toEqual([]);
    expect(flatMap(skills, requirementsOf).every(isAllowedCrossing)).toBe(true);
    expect(skills.some(hasMerge)).toBe(true);
    expect(Object.values(dependentCounts).some(isBranch)).toBe(true);
  });

  it.each(allSkills.map(createSkillIdCase))("gives %s a size and its requirements", (skillId) => {
    const { kind, requires, requiresAny } = skillsById[skillId];
    expect(KINDS).toContain(kind);
    expect(Array.isArray(requires)).toBe(true);
    expect(requires).not.toContain(skillId);
    expect(requiresAny === undefined || requiresAny.length >= MIN_ALTERNATIVES).toBe(true);
  });
});
