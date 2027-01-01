import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { flatMap, isPlainObject, isString, map, omit, values } from "lodash-es";

/** The data folders whose formulas the bracket tests read. */
export const QUANTIFIER_FOLDERS = ["src/data/glossary", "src/data/topics"];
export const FORMULA_FOLDERS = [
  "src/data/topics",
  "src/data/topic-cards",
  "src/data/curriculum/skills",
  "src/data/glossary",
];

/** The Open Logic source kept in `rawLatexSnippet` is quoted as it is, so the checks skip it. */
const QUOTED_SOURCE_KEYS = ["rawLatexSnippet"];

export type Finding = { file: string; text: string };

/** Reads one formula string and reports the snippets it finds wrong. */
export type FindSnippets = (text: string) => string[];

export const jsonFilesIn = (folder: string) => {
  const isJson = (name: string) => name.endsWith(".json");
  const pathOf = (name: string) => path.join(folder, name);
  return map(readdirSync(folder).filter(isJson), pathOf);
};

export const stringsIn = (value: unknown): string[] => {
  if (isString(value)) return [value];
  if (Array.isArray(value) || isPlainObject(value)) return flatMap(values(value as object), stringsIn);
  return [];
};

export const renderedStringsIn = (value: unknown): string[] => {
  if (isString(value)) return [value];
  if (Array.isArray(value)) return flatMap(value, renderedStringsIn);
  if (isPlainObject(value)) return flatMap(values(omit(value as object, QUOTED_SOURCE_KEYS)), renderedStringsIn);
  return [];
};

/** Forty characters from where a shape matched, enough to find the formula in its file. */
export const snippetsOf = (text: string, shapes: RegExp[]) => {
  const snippetOf = (match: RegExpMatchArray) => text.slice(match.index, (match.index ?? 0) + 40);
  const matchesOf = (shape: RegExp) => map([...text.matchAll(shape)], snippetOf);
  return flatMap(shapes, matchesOf);
};

/** Every snippet `find` reports in the rendered strings of one data file. */
export const renderedFindingsIn = (file: string, find: FindSnippets): Finding[] => {
  const texts = renderedStringsIn(JSON.parse(readFileSync(file, "utf8")));
  const findingOf = (snippet: string) => ({ file, text: snippet });
  return map(flatMap(texts, find), findingOf);
};
