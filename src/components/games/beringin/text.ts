import { countBy, fromPairs, join, map, mapValues, reduce } from "lodash-es";
import type { Tree } from "./tree";

/** Wording helpers: placeholders, knot names and short panel lines. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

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
  const short = fromPairs(map(tree.ids, (id) => [id, cut(nameOf(tree, id))]));
  const counts = countBy(Object.values(short));
  return mapValues(short, (s, id) => (counts[s] > 1 ? nameOf(tree, id) : s));
}

export const listOf = (tree: Tree, ids: string[], joiner: string) => join(map(ids, (id) => nameOf(tree, id)), joiner);

/** Breaks a sentence into panel lines of at most `max` characters (words never split). */
export const wrap = (text: string, max = 34): string[] =>
  reduce(
    text.split(" "),
    (lines: string[], word) => {
      const last = lines[lines.length - 1];
      return last !== undefined && `${last} ${word}`.length <= max ? [...lines.slice(0, -1), `${last} ${word}`] : [...lines, word];
    },
    []
  );
