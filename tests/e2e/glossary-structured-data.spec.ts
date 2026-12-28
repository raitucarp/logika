import type { APIRequestContext } from "@playwright/test";
import { find, flatMap, map } from "lodash-es";
import { expect, test } from "./support/test";

/*
 * The glossary page names each entry and points at it by "@id"; the entry's own page carries the full DefinedTerm
 * under that "@id" and points back at the set. Both halves are read from the built pages, as search engines read them.
 */
const GLOSSARY_PATH = "/kamus/";
const ENTRY_PATH = "/kamus/himpunan/";

interface StructuredNode {
  readonly "@id"?: string;
  readonly "@type"?: string;
  readonly name?: string;
  readonly hasDefinedTerm?: readonly StructuredNode[];
  readonly inDefinedTermSet?: StructuredNode;
}

const nodesOf = ([, jsonText]: RegExpExecArray): StructuredNode[] => [JSON.parse(jsonText)].flat();
const readNodeId = (node: StructuredNode) => node["@id"];

const structuredNodesOf = async (request: APIRequestContext, path: string) => {
  const response = await request.get(path);
  const html = await response.text();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  return flatMap(blocks, nodesOf);
};

const nodeOfType = (nodes: readonly StructuredNode[], type: string) => {
  const isOfType = (node: StructuredNode) => node["@type"] === type;
  return find(nodes, isOfType);
};

test("kamus dan halaman kartunya saling menunjuk lewat @id yang absolut", async ({ request }) => {
  const glossaryNodes = await structuredNodesOf(request, GLOSSARY_PATH);
  const entryNodes = await structuredNodesOf(request, ENTRY_PATH);
  const termSet = nodeOfType(glossaryNodes, "DefinedTermSet");
  const term = nodeOfType(entryNodes, "DefinedTerm");
  expect(termSet?.["@id"]).toMatch(/^https:\/\/[^/]+\/kamus\/$/);
  expect(term?.["@id"]).toMatch(/^https:\/\/[^/]+\/kamus\/himpunan\/$/);
  expect(term?.inDefinedTermSet?.["@id"]).toBe(termSet?.["@id"]);
  const termReference = find(termSet?.hasDefinedTerm, { "@id": term?.["@id"] });
  expect(termReference?.name).toBe(term?.name);
  expect(map(termSet?.hasDefinedTerm, readNodeId)).not.toContain(undefined);
});
