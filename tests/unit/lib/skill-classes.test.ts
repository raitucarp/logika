import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fromPairs, map, sortBy } from "lodash-es";
import { CURRICULUM_LANES, CURRICULUM_NODES, catalogPartOf } from "@/lib/curriculum/graph";
import { classPicturePositionOf, classTitleOf, partClassOf, partEmblemOf } from "@/lib/skills/skill-classes";
import partClasses from "@/data/curriculum/part-classes.json";
import skillClasses from "@/data/curriculum/skill-classes.json";

const SKILLS_FOLDER = "src/data/curriculum/skills";

interface SkillFileHead {
  readonly chapter: string;
  readonly group: { readonly name: string };
}

const readSkillFile = (fileName: string): SkillFileHead =>
  JSON.parse(readFileSync(join(SKILLS_FOLDER, fileName), "utf8"));
const classEntryOf = ({ chapter, group }: SkillFileHead): [string, string] => [chapter, group.name];

interface ChapterNode {
  readonly id: string;
  readonly name: string;
}

const hasNoClass = ({ id }: ChapterNode) => classTitleOf(id, "") === "";
const isNamedLikeChapter = ({ id, name }: ChapterNode) => classTitleOf(id, "") === name;

describe("gelar kelas setiap bab", () => {
  it("sama dengan berkas kemahiran; bila berbeda, jalankan scripts/skills/build-skill-classes.mjs", () => {
    const skillFiles = map(readdirSync(SKILLS_FOLDER), readSkillFile);
    expect(skillClasses).toEqual(fromPairs(map(sortBy(skillFiles, "chapter"), classEntryOf)));
  });

  it("ada untuk setiap bab di kanvas pohon, dan tidak pernah sama dengan nama bab", () => {
    const missing = CURRICULUM_NODES.filter(hasNoClass);
    expect(missing).toEqual([]);
    const sameAsChapter = CURRICULUM_NODES.filter(isNamedLikeChapter);
    expect(sameAsChapter).toEqual([]);
  });
});

interface Lane {
  readonly part: string;
}

const MAXIMUM_WORDS = 3;
const readPartClass = ({ part }: Lane) => partClassOf(part, "");
const readRealmName = ({ part }: Lane) => catalogPartOf(part)?.realmName ?? "";
const readPartTitle = ({ part }: Lane) => catalogPartOf(part)?.title ?? "";
const isListedIn = (names: readonly string[]) => (title: string) => names.includes(title);
const isTooLong = (title: string) => title.split(" ").length > MAXIMUM_WORDS;
const doesNotStartWithCapital = (title: string) => !/^[A-Z]/.test(title);

describe("gelar setiap bagian", () => {
  const partTitles = CURRICULUM_LANES.map(readPartClass);

  it("ada untuk setiap bagian di kanvas, dan bukan nama wilayah atau judul bagian", () => {
    expect(partTitles).not.toContain("");
    const placeNames = CURRICULUM_LANES.map(readRealmName);
    const partNames = CURRICULUM_LANES.map(readPartTitle);
    expect(partTitles.filter(isListedIn(placeNames))).toEqual([]);
    expect(partTitles.filter(isListedIn(partNames))).toEqual([]);
  });

  it("unik, pendek, berawalan kapital, dan tidak sama dengan gelar kelas bab mana pun", () => {
    expect(new Set(partTitles).size).toBe(partTitles.length);
    expect(partTitles.filter(isTooLong)).toEqual([]);
    expect(partTitles.filter(doesNotStartWithCapital)).toEqual([]);
    expect(partTitles.filter(isListedIn(Object.values(skillClasses)))).toEqual([]);
  });

  it("finds each chapter's picture in the 9 × 9 sprite sheet, corner to corner", () => {
    const chapters = Object.keys(skillClasses);
    expect(classPicturePositionOf(chapters[0])).toBe("0% 0%");
    expect(classPicturePositionOf(chapters[9])).toBe("0% 12.5%");
    expect(classPicturePositionOf(chapters[chapters.length - 1])).toBe("100% 100%");
    expect(classPicturePositionOf("bukan.bab")).toBeNull();
  });

  it("gives every part an emblem picture that exists, named after its class title", () => {
    const emblemFileOf = (partId: string) => join("public", partEmblemOf(partId) ?? "tidak-ada");
    const isMissing = (partId: string) => !existsSync(emblemFileOf(partId));
    expect(partEmblemOf("sfr")).toBe("/images/kelas/bagian-datu-kumpulan.webp");
    expect(Object.keys(partClasses).filter(isMissing)).toEqual([]);
    expect(partEmblemOf("bukan-bagian")).toBeNull();
  });
});
