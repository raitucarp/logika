import { flatMap, intersection, map, range, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { chapterAnchorOf, chapterSlugOfAnchor, partAnchorOf } from "@/components/glossary/glossary-addresses";
import {
  GLOSSARY_CARDS,
  GLOSSARY_ENTRY_IDS,
  GLOSSARY_GROUPS,
  findGlossaryEntryPlace,
} from "@/components/glossary/glossary-entry-place";
import { MAXIMUM_RELATED_CARDS, relatedCardsOf } from "@/components/glossary/glossary-related";
import { stagesOf } from "@/components/glossary/glossary-stages";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import type { GlossaryCardData, GlossaryGroup } from "@/components/glossary/glossaryData";

const readCardId = ({ entry }: GlossaryCardData) => entry.id;
const readSlug = ({ slug }: GlossaryGroup) => slug;
const readNumber = ({ number }: GlossaryGroup) => number;
const relatedIdsOf = (id: string) => {
  const place = findGlossaryEntryPlace(id);
  if (!place) return [];
  return map(relatedCardsOf(place.card, place.group, GLOSSARY_CARDS), readCardId);
};

describe("an entry's own page", () => {
  it("exists for every entry, once", () => {
    expect(GLOSSARY_ENTRY_IDS).toHaveLength(GLOSSARY_ENTRIES.length);
    expect(uniq(GLOSSARY_ENTRY_IDS)).toHaveLength(GLOSSARY_ENTRIES.length);
    expect(findGlossaryEntryPlace("tidak-ada-entri-ini")).toBeUndefined();
  });

  it("links to the entries just before and after it, and none past either end", () => {
    const firstId = GLOSSARY_ENTRY_IDS[0];
    const lastId = GLOSSARY_ENTRY_IDS[GLOSSARY_ENTRY_IDS.length - 1];
    expect(findGlossaryEntryPlace(firstId)?.previous).toBeUndefined();
    expect(findGlossaryEntryPlace(lastId)?.next).toBeUndefined();
    expect(findGlossaryEntryPlace(GLOSSARY_ENTRY_IDS[1])?.previous?.entry.id).toBe(firstId);
  });

  it.each(GLOSSARY_ENTRY_IDS)("offers %s up to six related cards, each once and never itself", (id) => {
    const relatedIds = relatedIdsOf(id);
    expect(relatedIds.length).toBeGreaterThan(0);
    expect(relatedIds.length).toBeLessThanOrEqual(MAXIMUM_RELATED_CARDS);
    expect(uniq(relatedIds)).toEqual(relatedIds);
    expect(relatedIds).not.toContain(id);
  });

  it("puts first the entries its meaning names, passing over everyday words", () => {
    expect(relatedIdsOf("himpunan-kuasa")[0]).toBe("himpunan-bagian");
    expect(relatedIdsOf("mesin-turing")[0]).toBe("model-komputasi");
    expect(relatedIdsOf("bukan-anggota")).not.toContain("tidak");
  });

  it("reads the longest name first, so its words are not read again as a shorter, overlapping name", () => {
    const relatedIds = relatedIdsOf("himpunan-kuasa");
    expect(relatedIds[0]).toBe("himpunan-bagian");
    expect(relatedIds).not.toContain("bagian-dari");
  });

  it("does not read the words every argument is written in as the connective's own card", () => {
    expect(relatedIdsOf("mesin-genap")).not.toContain("jika-dan-hanya-jika");
    expect(relatedIdsOf("teorema-kekompakan")).not.toContain("jika-dan-hanya-jika");
  });
});

describe("the glossary as decks", () => {
  it("numbers its chapters from one, in order", () => {
    expect(map(GLOSSARY_GROUPS, readNumber)).toEqual(range(1, GLOSSARY_GROUPS.length + 1));
  });

  it("gathers every chapter under its stage, keeping their order", () => {
    const readStageGroups = ({ groups }: ReturnType<typeof stagesOf>[number]) => groups;
    const stagedSlugs = map(flatMap(stagesOf(GLOSSARY_GROUPS), readStageGroups), readSlug);
    expect(stagedSlugs).toEqual(map(GLOSSARY_GROUPS, readSlug));
  });

  it("gives chapters and stages anchors no entry id can take", () => {
    const chapterAnchors = map(map(GLOSSARY_GROUPS, readSlug), chapterAnchorOf);
    const readPartSlug = ({ part }: GlossaryGroup) => part.slug;
    const partAnchors = map(uniq(map(GLOSSARY_GROUPS, readPartSlug)), partAnchorOf);
    expect(intersection([...chapterAnchors, ...partAnchors], GLOSSARY_ENTRY_IDS)).toEqual([]);
    expect(map(chapterAnchors, chapterSlugOfAnchor)).toEqual(map(GLOSSARY_GROUPS, readSlug));
  });
});
