import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { flatMap, includes, isPlainObject, isString, map, values } from "lodash-es";
import { describe, expect, it } from "vitest";

/**
 * A quantifier whose body starts with a variable it binds must bracket that body: `\forall x\,(x \le x)`, not
 * `\forall x\, x \le x`. Without the bracket a reader sees "∀ x x ≤ x" and takes it for a typo.
 */
const DATA_FOLDERS = ["src/data/glossary", "src/data/topics"];
const SPACE = String.raw`(?:\\,|\\;|\\ |~|\s)*`;
const LATEX_QUANTIFIER = String.raw`\\(?:forall|exists)!?\s*[A-Za-z](?:_\{?[0-9a-z]+\}?|')?${SPACE}`;
const LATEX_UNBRACKETED_BODY = new RegExp(String.raw`((?:${LATEX_QUANTIFIER})+)([A-Za-z])(?![A-Za-z{])`, "g");
const LATEX_BOUND_VARIABLE = /\\(?:forall|exists)!?\s*([A-Za-z])/g;
const PLAIN_UNBRACKETED_BODY = /((?:[∀∃]!?\s*[A-Za-z][₀-₉']?\s*)+)([A-Za-z])(?![A-Za-z(])/g;
const PLAIN_BOUND_VARIABLE = /[∀∃]!?\s*([A-Za-z])/g;

type Finding = { file: string; text: string };

const jsonFilesIn = (folder: string) => {
  const isJson = (name: string) => name.endsWith(".json");
  const pathOf = (name: string) => path.join(folder, name);
  return map(readdirSync(folder).filter(isJson), pathOf);
};

const stringsIn = (value: unknown): string[] => {
  if (isString(value)) return [value];
  if (Array.isArray(value) || isPlainObject(value)) return flatMap(values(value as object), stringsIn);
  return [];
};

const readVariable = (match: RegExpMatchArray) => match[1];

const unbracketedBodiesIn = (text: string, body: RegExp, bound: RegExp) => {
  const startsWithBoundVariable = (match: RegExpMatchArray) =>
    includes(map([...match[1].matchAll(bound)], readVariable), match[2]);
  const snippetOf = (match: RegExpMatchArray) => text.slice(match.index, (match.index ?? 0) + 40);
  return map([...text.matchAll(body)].filter(startsWithBoundVariable), snippetOf);
};

const findingsIn = (file: string): Finding[] => {
  const texts = stringsIn(JSON.parse(readFileSync(file, "utf8")));
  const findingsOfText = (text: string) => {
    const snippets = [
      ...unbracketedBodiesIn(text, LATEX_UNBRACKETED_BODY, LATEX_BOUND_VARIABLE),
      ...unbracketedBodiesIn(text, PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE),
    ];
    const findingOf = (snippet: string) => ({ file, text: snippet });
    return map(snippets, findingOf);
  };
  return flatMap(texts, findingsOfText);
};

describe("quantifier bodies", () => {
  it("brackets every body that starts with a variable its quantifiers bind", () => {
    const findings = flatMap(flatMap(DATA_FOLDERS, jsonFilesIn), findingsIn);
    expect(findings).toEqual([]);
  });

  it("catches the shapes it is meant to catch", () => {
    const caught = (text: string) => unbracketedBodiesIn(text, LATEX_UNBRACKETED_BODY, LATEX_BOUND_VARIABLE).length;
    expect(caught(String.raw`\forall x\, x \le x`)).toBe(1);
    expect(caught(String.raw`\forall x\, \exists y\, x < y`)).toBe(1);
    expect(caught(String.raw`\forall x\,(x \le x)`)).toBe(0);
    expect(caught(String.raw`\forall x\, \varphi(x)`)).toBe(0);
    expect(unbracketedBodiesIn("∀x x ≤ x", PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE)).toHaveLength(1);
    expect(unbracketedBodiesIn("∀x (x ≤ x)", PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE)).toHaveLength(0);
  });
});
