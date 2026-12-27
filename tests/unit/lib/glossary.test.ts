import katex from "katex";
import { uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { deckGroupsOf, type GlossaryDeckCard, type GlossaryDeckGroup } from "@/components/glossary/glossary-deck-data";
import { buildGlossaryGroups, plainMeaning } from "@/components/glossary/glossaryData";
import { filterGroups } from "@/components/glossary/useGlossaryFilter";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import type { GlossaryEntry } from "@/data/glossary";

const groups = deckGroupsOf(buildGlossaryGroups());

const readCardName = ({ entry }: GlossaryDeckCard) => entry.name;
const createName = ({ cards }: GlossaryDeckGroup) => cards.map(readCardName);
type NamesForInput = "semua" | "simbol" | "istilah";

const namesFor = (...[query, kind = "semua"]: [string, NamesForInput?]) =>
  filterGroups(groups, query, kind).flatMap(createName);

const readCardId = ({ entry }: GlossaryDeckCard) => entry.id;
const createShownId = ({ cards }: GlossaryDeckGroup) => cards.map(readCardId);
const createEntryCase = (entry: GlossaryEntry) => [entry.id, entry] as const;

describe("symbol glossary", () => {
  it("shows every entry once, under a topic that exists", () => {
    const shownIds = groups.flatMap(createShownId);
    expect(shownIds).toHaveLength(GLOSSARY_ENTRIES.length);
    expect(uniq(shownIds)).toHaveLength(GLOSSARY_ENTRIES.length);
  });

  it.each(GLOSSARY_ENTRIES.map(createEntryCase))("has complete text for %s", (_, entry) => {
    expect(["simbol", "istilah"]).toContain(entry.kind);
    expect([entry.name, entry.meaning, entry.english].every(Boolean)).toBe(true);
    expect(plainMeaning(entry)).not.toMatch(/[\\$]\w/);
    if (entry.kind === "simbol") {
      expect(entry.reading).toBeTruthy();
      const renderEntryFormula = () => katex.renderToString(entry.tex, { throwOnError: true });
      expect(renderEntryFormula).not.toThrow();
    }
  });

  it("finds an entry by name, English name, or the symbol itself", () => {
    expect(namesFor("irisan")).toContain("Irisan");
    expect(namesFor("power set")).toEqual(["Himpunan kuasa", "Aksioma himpunan kuasa"]);
    expect(namesFor("schroder")).toContain("Teorema Schröder–Bernstein");
    expect(namesFor("∩")).toContain("Irisan");
    expect(namesFor("∉")).toContain("Bukan anggota");
    expect(namesFor("∉")).not.toContain("Anggota");
  });

  it("narrows to one kind and drops empty chapters", () => {
    expect(namesFor("", "simbol")).not.toContain("Ekstensionalitas");
    expect(namesFor("", "istilah")).not.toContain("Irisan");
    expect(filterGroups(groups, "tidak-ada-kata-ini", "semua")).toEqual([]);
  });
});
