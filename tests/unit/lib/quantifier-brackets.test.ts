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
const OBJECT_RELATION = String.raw`(?:=|<|>|\\(?:le|leq|ge|geq|ne|neq|subseteq)(?![A-Za-z]))`;
const BARE_TERM = String.raw`[A-Za-z0-9](?:'|_\{?[0-9a-z]+\}?)?`;
const GROUP = String.raw`\((?:[^()]|\([^()]*\))*\)`;
const LATEX_RELATION_BODY = new RegExp(
  String.raw`(?:${LATEX_QUANTIFIER})+(?:${BARE_TERM}|${GROUP})${SPACE}${OBJECT_RELATION}(?!${SPACE}\\(?:forall|exists|varphi))`,
  "g",
);
const PLAIN_RELATION_BODY = /(?:[∀∃]!?\s*[A-Za-z][₀-₉'′]?\s+)+[A-Za-z0-9]['′]?\s*[=<>≤≥≠⊆]/g;
const FORMULA_QUANTIFIER_BODY = new RegExp(
  String.raw`\\(?:forall|exists)\s*\\(?:varphi|psi|chi)${SPACE}\\(?:Gamma|Delta|Sigma)`,
  "g",
);
const RELATION_SHAPES = [LATEX_RELATION_BODY, PLAIN_RELATION_BODY, FORMULA_QUANTIFIER_BODY];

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

const relationBodiesIn = (text: string) => {
  const snippetOf = (match: RegExpMatchArray) => text.slice(match.index, (match.index ?? 0) + 40);
  const matchesOf = (shape: RegExp) => map([...text.matchAll(shape)], snippetOf);
  return flatMap(RELATION_SHAPES, matchesOf);
};

const findingsIn = (file: string): Finding[] => {
  const texts = stringsIn(JSON.parse(readFileSync(file, "utf8")));
  const findingsOfText = (text: string) => {
    const snippets = [
      ...unbracketedBodiesIn(text, LATEX_UNBRACKETED_BODY, LATEX_BOUND_VARIABLE),
      ...unbracketedBodiesIn(text, PLAIN_UNBRACKETED_BODY, PLAIN_BOUND_VARIABLE),
      ...relationBodiesIn(text),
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

  it("catches bodies that start with a term or a group and continue with a relation", () => {
    const caught = (text: string) => relationBodiesIn(text).length;
    expect(caught(String.raw`\forall x\, 0 \neq x'`)).toBe(1);
    expect(caught(String.raw`\exists y\, x = y'`)).toBe(1);
    expect(caught(String.raw`\forall x\, (x + 0) = x`)).toBe(1);
    expect(caught(String.raw`\forall \varphi \;\, \Gamma \vdash \varphi`)).toBe(1);
    expect(caught("∀x 0 ≠ x′")).toBe(1);
    expect(caught(String.raw`\forall x\, ((x + 0) = x)`)).toBe(0);
    expect(caught(String.raw`\forall \varphi \;\, (\Gamma \vdash \varphi)`)).toBe(0);
    expect(caught("∀x (0 ≠ x′)")).toBe(0);
  });
});
