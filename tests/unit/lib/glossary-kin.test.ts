import { describe, expect, it } from "vitest";
import { difference, filter, flatMap, includes, map, some, uniq } from "lodash-es";
import { findGlossaryEntryPlace, GLOSSARY_CARDS, GLOSSARY_ENTRY_IDS } from "@/components/glossary/glossary-entry-place";
import { meaningPhrasesOf, mentionPositionIn, NOT_FOUND } from "@/components/glossary/glossary-mentions";
import { relatedCardsOf } from "@/components/glossary/glossary-related";
import { GLOSSARY_KIN_FAMILIES, UNREAD_GLOSSARY_NAMES, UNRELATED_GLOSSARY_PAIRS } from "@/data/glossary-kin";
import type { GlossaryCardData } from "@/components/glossary/glossaryData";

const readCardId = ({ entry }: GlossaryCardData) => entry.id;
const relatedCardsOfId = (id: string) => {
  const place = findGlossaryEntryPlace(id);
  if (!place) return [];
  return relatedCardsOf(place.card, place.group, GLOSSARY_CARDS);
};
const relatedIdsOf = (id: string) => map(relatedCardsOfId(id), readCardId);

const names = (card: GlossaryCardData, other: GlossaryCardData) =>
  mentionPositionIn(meaningPhrasesOf(card), other) !== NOT_FOUND;

/** The reasons a related card may be offered: one meaning names the other, or both are in one kin family. */
const isTrulyRelated = (card: GlossaryCardData, other: GlossaryCardData) => {
  const holdsBoth = (family: readonly string[]) =>
    includes(family, readCardId(card)) && includes(family, readCardId(other));
  return names(card, other) || names(other, card) || some(GLOSSARY_KIN_FAMILIES, holdsBoth);
};

describe("kin across chapters", () => {
  it("names only entries that exist, each family without repeats", () => {
    const pairIds = flatMap(UNRELATED_GLOSSARY_PAIRS);
    const listedIds = [...flatMap(GLOSSARY_KIN_FAMILIES), ...pairIds, ...UNREAD_GLOSSARY_NAMES];
    expect(difference(uniq(listedIds), GLOSSARY_ENTRY_IDS)).toEqual([]);
    const hasNoRepeats = (family: readonly string[]) => uniq(family).length === family.length;
    expect(GLOSSARY_KIN_FAMILIES.every(hasNoRepeats)).toBe(true);
    const isPair = (pair: readonly string[]) => pair.length === 2;
    expect(UNRELATED_GLOSSARY_PAIRS.every(isPair)).toBe(true);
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

  it("never offers an entry for merely sharing a topic or standing nearby", () => {
    expect(relatedIdsOf("transitif")).not.toContain("tidak");
    expect(relatedIdsOf("anggota")).not.toContain("untuk-semua");
    expect(relatedIdsOf("pasangan-terurut")).not.toContain("atau");
    const offersFiller = (card: GlossaryCardData) => {
      const isFiller = (other: GlossaryCardData) => !isTrulyRelated(card, other);
      return some(relatedCardsOfId(readCardId(card)), isFiller);
    };
    expect(map(filter(GLOSSARY_CARDS, offersFiller), readCardId)).toEqual([]);
  });

  it("does not read a word used in another sense as the entry of that name", () => {
    expect(relatedIdsOf("zig-zag-cantor")).not.toContain("petak-pita");
    expect(relatedIdsOf("penentuan-lokal")).not.toContain("variabel-orde-pertama");
    expect(relatedIdsOf("konstanta-henkin")).not.toContain("kelengkapan");
    expect(relatedIdsOf("induksi-aritmetis")).not.toContain("penerus");
    expect(relatedIdsOf("teorema-luapan")).not.toContain("teorema-logika");
  });

  it("brings together the same idea across systems, and a concept with its counterpart", () => {
    const sameRuleIds = ["pengenalan-semua", "aturan-salah-untuk-semua"];
    expect(relatedIdsOf("aturan-semua-kanan")).toEqual(expect.arrayContaining(sameRuleIds));
    expect(relatedIdsOf("invers-kiri")).toContain("injektif");
    expect(relatedIdsOf("tidak")).toContain("komplemen-himpunan");
    expect(relatedIdsOf("teorema-kelengkapan-orde-pertama")).toContain("teorema-kelengkapan");
    expect(relatedIdsOf("himpunan-biner")).toContain("barisan-biner");
  });
});
