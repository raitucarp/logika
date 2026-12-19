import katex from "katex";
import { uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { buildGlossaryGroups, plainMeaning } from "@/components/glossary/glossaryData";
import { filterGroups } from "@/components/glossary/useGlossaryFilter";
import { GLOSSARY_ENTRIES } from "@/data/glossary";

const groups = buildGlossaryGroups();
const namesFor = (...[query, kind = "semua"]: [string, ("semua" | "simbol" | "istilah")?]) =>
  filterGroups(groups, query, kind).flatMap(({ cards }) => cards.map(({ entry }) => entry.name));

describe("symbol glossary", () => {
  it("shows every entry once, under a topic that exists", () => {
    const shownIds = groups.flatMap(({ cards }) => cards.map(({ entry }) => entry.id));
    expect(shownIds).toHaveLength(GLOSSARY_ENTRIES.length);
    expect(uniq(shownIds)).toHaveLength(GLOSSARY_ENTRIES.length);
  });

  it.each(GLOSSARY_ENTRIES.map((entry) => [entry.id, entry] as const))("has complete text for %s", (_, entry) => {
    expect(["simbol", "istilah"]).toContain(entry.kind);
    expect([entry.name, entry.meaning, entry.english].every(Boolean)).toBe(true);
    expect(plainMeaning(entry)).not.toMatch(/[\\$]\w/);
    if (entry.kind === "simbol") {
      expect(entry.reading).toBeTruthy();
      expect(() => katex.renderToString(entry.tex, { throwOnError: true })).not.toThrow();
    }
  });

  it("finds an entry by name, English name, or the symbol itself", () => {
    expect(namesFor("irisan")).toContain("Irisan");
    expect(namesFor("power set")).toEqual(["Himpunan kuasa"]);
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
