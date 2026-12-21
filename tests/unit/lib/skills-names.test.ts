import { countBy, map, toLower } from "lodash-es";
import { describe, expect, it } from "vitest";
import {
  allSkills,
  chapters,
  createChapterCase,
  createSkillCase,
  firstWord,
  JARGON_PATTERN,
  repeatedKeys,
  type SkillChapter,
} from "./skills-fixture";

const NAME_WORD_LIMIT = 3;
const STARTS_WITH_CAPITAL = /^\p{Lu}/u;
/**
 * A name is a title the learner earns ("Kamu kini Penakluk Pusaran Mustahil"), like a class in a passive tree:
 * a pe- agent noun or a role word heads it.
 */
const ROLE_HEADS = [
  "juru",
  "pawang",
  "empu",
  "mpu",
  "dalang",
  "nakhoda",
  "juragan",
  "undagi",
  "pendekar",
  "syahbandar",
  "pande",
  "sang",
  "ahli",
  "datu",
  "resi",
  "begawan",
  "panglima",
  "hulubalang",
  "saudagar",
  "pujangga",
  "laksamana",
  "tukang",
  "kapten",
  "arsitek",
  "navigator",
  "sutradara",
  "pilot",
  "duta",
  "guru",
  "bissu",
  "sandro",
  "kesatria",
  "ksatria",
  "srikandi",
  "raja",
  "ratu",
  "pangeran",
  "putri",
  "tabib",
  "dukun",
];
/** Pe- words that name things, not people. */
const NOT_ROLES = [
  "peti",
  "peta",
  "pelita",
  "pelangi",
  "perahu",
  "pesta",
  "pena",
  "pedang",
  "permata",
  "pelabuhan",
  "perisai",
  "pesawat",
  "pematang",
  "peluru",
  "perigi",
  "periuk",
  "pelana",
  "pendapa",
  "pendopo",
  "pekan",
  "perak",
  "pesan",
  "pelajaran",
  "peraturan",
  "pertemuan",
  "perjalanan",
  "pencak",
  "pelataran",
  "penjara",
  "perang",
];
const AGENT_NOUN = /^pe\p{Ll}{3,}$/u;
const isTitleHead = (word: string) => ROLE_HEADS.includes(word) || (AGENT_NOUN.test(word) && !NOT_ROLES.includes(word));
/** Two capitals in a row mean an abbreviation, which belongs in the jargon line. */
const ABBREVIATION = /\p{Lu}{2}/u;

const readGroupName = ({ group }: SkillChapter) => group.name;
const allNames = [...map(chapters, readGroupName), ...map(allSkills, "name")];
const labelVerbs = new Set(map(allSkills, firstWord));

const expectMemorableName = (name: string) => {
  const words = name.split(/\s+/);
  expect(words.length).toBeLessThanOrEqual(NAME_WORD_LIMIT);
  expect(name).toMatch(STARTS_WITH_CAPITAL);
  expect(name).not.toMatch(ABBREVIATION);
  expect(name).not.toMatch(JARGON_PATTERN);
  expect(labelVerbs.has(toLower(words[0]))).toBe(false);
  expect(isTitleHead(toLower(words[0]))).toBe(true);
};

describe("skill tree names", () => {
  it("names every skill and every chapter group once across the tree", () => {
    expect(allNames.every(Boolean)).toBe(true);
    expect(repeatedKeys(countBy(allNames, toLower))).toEqual([]);
  });

  it.each(chapters.map(createChapterCase))("gives the %s group a memorable name", (_, { group }) => {
    expectMemorableName(group.name);
  });

  it.each(allSkills.map(createSkillCase))("gives %s a title the learner earns", (_, { name }) => {
    expectMemorableName(name);
  });
});
