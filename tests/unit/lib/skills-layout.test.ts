import { describe, expect, it } from "vitest";
import { every, flatMap, map, size, sortBy, values } from "lodash-es";
import { loadEverySkillChapter } from "@/lib/skills/skill-source";
import { gatesOf, skillLayers } from "@/lib/skills/skill-tree";
import type { SkillChapter } from "@/lib/skills/skill-types";
import { placeChapter } from "@/components/skilltree/skill-placement";
import { chapters as chapterFiles } from "./skills-fixture";

const chaptersById = await loadEverySkillChapter();
const createChapterCase = (chapter: SkillChapter) => [chapter.chapter, chapter] as const;
const chapterCases = map(sortBy(values(chaptersById), "chapter"), createChapterCase);

describe("skill source", () => {
  it("loads every chapter file", () => {
    expect(size(chaptersById)).toBe(chapterFiles.length);
  });
});

describe.each(chapterCases)("layout of %s", (_chapterId, chapter) => {
  const layers = skillLayers(chapter);
  const placement = placeChapter(chapter);

  it("places every skill once", () => {
    expect(flatMap(layers).length).toBe(chapter.skills.length);
    expect(placement.placed.length).toBe(chapter.skills.length);
  });

  it("draws every requirement downward", () => {
    const isDownward = ({ from, to }: (typeof placement.links)[number]) => from.y < to.y;
    expect(every(placement.links, isDownward)).toBe(true);
  });

  it("leads its gates to other chapters only", () => {
    const ownIds = new Set(map(chapter.skills, "id"));
    const isForeign = (skillId: string) => !ownIds.has(skillId);
    expect(every(gatesOf(chapter), isForeign)).toBe(true);
  });
});
