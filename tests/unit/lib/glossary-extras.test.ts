import { difference, keys, map } from "lodash-es";
import { describe, expect, it } from "vitest";
import pagesCopy from "@/data/copy/pages.json";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { GLOSSARY_EXTRAS, glossaryExtraOf } from "@/data/glossary-extras";
import type { GlossaryEntry } from "@/data/glossary";

/** The two extra texts stand on their own: they never name the device they use. */
const DEVICE_WORDS = /analogi|anekdot|perumpamaan/i;

const readId = ({ id }: GlossaryEntry) => id;
const entryIds = map(GLOSSARY_ENTRIES, readId);

describe("the two extra texts of every entry", () => {
  it.each(entryIds)("are both written for %s, without naming their device", (id) => {
    const extra = glossaryExtraOf(id);
    expect(extra?.comparison.trim()).toBeTruthy();
    expect(extra?.story.trim()).toBeTruthy();
    expect(extra?.comparison).not.toMatch(DEVICE_WORDS);
    expect(extra?.story).not.toMatch(DEVICE_WORDS);
  });

  it("belong only to entries that exist", () => {
    expect(difference(keys(GLOSSARY_EXTRAS), entryIds)).toEqual([]);
  });

  it("are headed without naming their device either", () => {
    const { comparisonHeading, storyHeading } = pagesCopy.kamus.entry;
    expect(comparisonHeading).not.toMatch(DEVICE_WORDS);
    expect(storyHeading).not.toMatch(DEVICE_WORDS);
  });
});
