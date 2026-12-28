import { escapeRegExp, filter, keys, map, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { GLOSSARY_CARDS, GLOSSARY_GROUPS } from "@/components/glossary/glossary-entry-place";
import type { GlossaryCardData } from "@/components/glossary/glossaryData";
import siteCopy from "@/data/copy/site.json";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { GLOSSARY_PLACE, definedTermJsonLinkedData, glossaryJsonLinkedData } from "@/lib/seo/glossary-json-linked-data";

interface NodeReference {
  readonly "@id": string;
  readonly name: string;
}

const glossarySet = glossaryJsonLinkedData({ ...GLOSSARY_PLACE, description: "" }, GLOSSARY_GROUPS);
const { hasDefinedTerm } = glossarySet;
const GLOSSARY_URL = new URL(GLOSSARY_PLACE.path, siteCopy.baseUrl).toString();
const ENTRY_ADDRESS = new RegExp(`^${escapeRegExp(GLOSSARY_URL)}[a-z0-9-]+/$`);

const readNodeId = (reference: NodeReference) => reference["@id"];
const readReferenceKeys = (reference: NodeReference) => keys(reference);
const readCardName = ({ entry }: GlossaryCardData) => entry.name;
const readReferenceName = ({ name }: NodeReference) => name;

const isNotEntryAddress = (nodeId: string) => !ENTRY_ADDRESS.test(nodeId);

/** The full DefinedTerm an entry's own page carries. */
const entryTermOf = ({ entry }: GlossaryCardData) => definedTermJsonLinkedData(entry, GLOSSARY_PLACE);

const expectTermMatchingItsReference = (card: GlossaryCardData, position: number) => {
  const definedTerm = entryTermOf(card);
  const reference = hasDefinedTerm[position];
  expect(definedTerm["@id"]).toBe(reference["@id"]);
  expect(definedTerm.url).toBe(definedTerm["@id"]);
  expect(definedTerm.name).toBe(reference.name);
  expect(definedTerm.inDefinedTermSet["@id"]).toBe(glossarySet["@id"]);
  expect(definedTerm.inDefinedTermSet.name).toBe(glossarySet.name);
};

describe("the glossary as schema.org structured data", () => {
  it("identifies the set by the glossary page's absolute address", () => {
    expect(glossarySet["@type"]).toBe("DefinedTermSet");
    expect(glossarySet["@id"]).toBe(GLOSSARY_URL);
    expect(glossarySet.url).toBe(GLOSSARY_URL);
  });

  it("names every entry once and points at it by the absolute address of its own page", () => {
    expect(hasDefinedTerm).toHaveLength(GLOSSARY_ENTRIES.length);
    const nodeIds = map(hasDefinedTerm, readNodeId);
    expect(uniq(nodeIds)).toHaveLength(nodeIds.length);
    expect(filter(nodeIds, isNotEntryAddress)).toEqual([]);
    expect(map(hasDefinedTerm, readReferenceName)).toEqual(map(GLOSSARY_CARDS, readCardName));
  });

  it("sends only the address and the name of each entry, so the glossary page stays light", () => {
    expect(uniq(map(map(hasDefinedTerm, readReferenceKeys), String))).toEqual(["@id,name"]);
  });

  it("gives every entry page the full term under the same @id, pointing back at the set", () => {
    GLOSSARY_CARDS.forEach(expectTermMatchingItsReference);
  });
});
