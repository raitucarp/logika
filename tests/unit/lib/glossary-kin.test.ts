import { describe, expect, it } from "vitest";
import { difference, flatMap, map, uniq } from "lodash-es";
import { findGlossaryEntryPlace, GLOSSARY_CARDS, GLOSSARY_ENTRY_IDS } from "@/components/glossary/glossary-entry-place";
import { relatedCardsOf } from "@/components/glossary/glossary-related";
import { BORROWED_GLOSSARY_IDS, GLOSSARY_KIN_FAMILIES } from "@/data/glossary-kin";
import type { GlossaryCardData } from "@/components/glossary/glossaryData";

const readCardId = ({ entry }: GlossaryCardData) => entry.id;
const relatedIdsOf = (id: string) => {
  const place = findGlossaryEntryPlace(id);
  if (!place) return [];
  return map(relatedCardsOf(place.card, place.group, GLOSSARY_CARDS), readCardId);
};

describe("kin across chapters", () => {
  it("names only entries that exist, each family without repeats", () => {
    const familyIds = flatMap(GLOSSARY_KIN_FAMILIES);
    expect(difference(uniq([...familyIds, ...BORROWED_GLOSSARY_IDS]), GLOSSARY_ENTRY_IDS)).toEqual([]);
    const hasNoRepeats = (family: readonly string[]) => uniq(family).length === family.length;
    expect(GLOSSARY_KIN_FAMILIES.every(hasNoRepeats)).toBe(true);
  });

  it("relates a connective to the other connectives, not to the set cards beside it", () => {
    const relatedIds = relatedIdsOf("jika-dan-hanya-jika");
    expect(relatedIds).toEqual(expect.arrayContaining(["jika-maka", "dan", "atau", "tidak"]));
    expect(relatedIds).not.toContain("himpunan");
    expect(relatedIds).not.toContain("notasi-daftar");
  });

  it("puts the closest kin first: conjunction beside intersection", () => {
    expect(relatedIdsOf("dan")[0]).toBe("irisan");
    expect(relatedIdsOf("irisan")).toContain("dan");
    expect(relatedIdsOf("untuk-semua")).toContain("ada");
  });

  it("does not offer a borrowed connective for merely standing near an entry", () => {
    expect(relatedIdsOf("transitif")).not.toContain("tidak");
    expect(relatedIdsOf("anggota")).not.toContain("untuk-semua");
    expect(relatedIdsOf("pasangan-terurut")).not.toContain("atau");
  });
});
