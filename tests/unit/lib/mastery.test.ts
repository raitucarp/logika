import { flatMap, map } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMAT_SEQUENCE, PATHWAY_GROUPS } from "@/data/catalog";
import { PUBLISHED_SECTIONS, requiredAncestors } from "@/lib/curriculum/graph";
import {
  MASTERED_LEVEL,
  TRACED_LEVEL,
  UNDERSTOOD_LEVEL,
  UNTOUCHED_LEVEL,
  buildProgress,
  chapterLevel,
  entriesLevel,
  formatsBySection,
  nodeStatus,
  topicLevel,
} from "@/lib/curriculum/mastery";
import type { PathwayGroup } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog/types";

const ALL_FORMATS = map(FORMAT_SEQUENCE, "slug");

const readFirstSlug = ({ slugs }: PathwayGroup) => slugs[0];
const ONE_PER_GROUP = PATHWAY_GROUPS.map(readFirstSlug);
const SET_SECTIONS = PUBLISHED_SECTIONS["sfr.set"];
const keysOf = (sectionId: string, formats: readonly string[]) => {
  const createFormatKey = (formatSlug: string) => `${sectionId}:${formatSlug}`;
  return formats.map(createFormatKey);
};
const everySetSectionWith = (formats: readonly string[]) => {
  const readKeys = ({ id }: SectionNode) => keysOf(id, formats);
  return flatMap(SET_SECTIONS, readKeys);
};

const createRelationKey = ({ id }: SectionNode) => keysOf(id, ["landing"]);

describe("topic and chapter mastery", () => {
  it("groups completed formats by section", () => {
    expect(formatsBySection(["a:landing", "a:faq", "b:puisi"])).toEqual({ a: ["landing", "faq"], b: ["puisi"] });
  });

  it("ranks a topic by how much of it is done", () => {
    expect(topicLevel()).toBe(UNTOUCHED_LEVEL);
    expect(topicLevel(["landing"])).toBe(TRACED_LEVEL);
    expect(topicLevel(ONE_PER_GROUP)).toBe(UNDERSTOOD_LEVEL);
    expect(topicLevel(ALL_FORMATS)).toBe(MASTERED_LEVEL);
  });

  it("rates a chapter by its least studied topic, any touch counting as traced", () => {
    const [firstSection] = SET_SECTIONS;
    const done = { [firstSection.id]: ALL_FORMATS };
    expect(SET_SECTIONS.length).toBeGreaterThan(1);
    expect(chapterLevel(SET_SECTIONS, done)).toBe(TRACED_LEVEL);
    expect(chapterLevel([], done)).toBe(UNTOUCHED_LEVEL);
  });

  it("follows required prerequisites to decide a chapter's status", () => {
    const freshLevels = buildProgress([]).levels;
    expect(nodeStatus("sfr.set", freshLevels)).toBe("siap");
    expect(nodeStatus("sfr.rel", freshLevels)).toBe("belum-siap");
    const understoodSets = buildProgress(everySetSectionWith(ONE_PER_GROUP)).levels;
    expect(understoodSets["sfr.set"]).toBe(UNDERSTOOD_LEVEL);
    expect(nodeStatus("sfr.set", understoodSets)).toBe("dipahami");
    expect(nodeStatus("sfr.rel", understoodSets)).toBe("siap");
  });

  it("calls studying ahead of the prerequisites a shortcut", () => {
    const relationSections = PUBLISHED_SECTIONS["sfr.rel"];
    const relationKeys = flatMap(relationSections, createRelationKey);
    const { levels } = buildProgress(relationKeys);
    expect(nodeStatus("sfr.rel", levels)).toBe("jalan-pintas");
  });

  it("takes the best member of a choice and the lowest entry overall", () => {
    const levels = { a: MASTERED_LEVEL, b: TRACED_LEVEL, c: UNDERSTOOD_LEVEL } as const;
    expect(entriesLevel([["a", "b"], ["c"]], levels)).toBe(UNDERSTOOD_LEVEL);
    expect(entriesLevel([["b"], ["missing"]], levels)).toBe(UNTOUCHED_LEVEL);
  });

  it("walks required prerequisites back to the first chapter", () => {
    expect(requiredAncestors("sfr.fun")).toEqual(["sfr.rel", "sfr.set"]);
    expect(requiredAncestors("sfr.set")).toEqual([]);
  });
});
