import { join, map, reduce } from "lodash-es";
import type { Tree } from "./tree";

/** Wording helpers: placeholders, knot names and short panel lines. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const nameOf = (t: Tree, id: string | null | undefined) => (id ? (t.label[id] ?? id) : "");

export const listOf = (t: Tree, ids: string[], joiner: string) => join(map(ids, (id) => nameOf(t, id)), joiner);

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
