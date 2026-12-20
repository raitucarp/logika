import { countBy, fromPairs, join, map, mapValues, reduce } from "lodash-es";
import type { Tree } from "./tree";

/** Wording helpers: placeholders, knot names and short panel lines. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const nameOf = ({ label }: Tree, id: string | null | undefined) => (id ? (label[id] ?? id) : "");

/**
 * Name tags on phones: the given name without its title ("Raja Sihol" → "Sihol"),
 * titles listed in `honorifics`. People whose short names would be the same keep
 * their full names. The papan, toasts and verdicts always use full names.
 */
export function shortNames(tree: Tree, honorifics: string): Record<string, string> {
  const titles = honorifics.split(" ").filter(Boolean);
  const cut = (name: string) => {
    const [first, ...rest] = name.split(" ");
    return rest.length && titles.includes(first) ? rest.join(" ") : name;
  };
  const toShortNameEntry = (id: string): [string, string] => [id, cut(nameOf(tree, id))];
  const short = fromPairs(map(tree.ids, toShortNameEntry));
  const counts = countBy(Object.values(short));
  const createShortName = (shortName: string, id: string): string =>
    counts[shortName] > 1 ? nameOf(tree, id) : shortName;
  return mapValues(short, createShortName);
}

export const listOf = (tree: Tree, ids: string[], joiner: string) => {
  const nameOfId = (id: string) => nameOf(tree, id);
  return join(map(ids, nameOfId), joiner);
};

/** Breaks a sentence into panel lines of at most `max` characters (words never split). */
export const wrap = (text: string, max = 34): string[] => {
  const wrapWord = (lines: string[], word: string) => {
    const last = lines[lines.length - 1];
    return last !== undefined && `${last} ${word}`.length <= max
      ? [...lines.slice(0, -1), `${last} ${word}`]
      : [...lines, word];
  };
  return reduce(text.split(" "), wrapWord, []);
};
