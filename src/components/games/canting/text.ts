import { find, join, map, reduce, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { Dots, Verdict } from "./rules";
import { imageOf, pairsOf } from "./rules";
import type { ClueSpec, Labels, PairSpec, Spec, Speaker } from "./types";

/** Turns cloth state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** Breaks a sentence into lines of at most `max` characters (words never split). */
export const wrap = (text: string, max: number): string[] =>
  reduce(
    text.split(" "),
    (lines: string[], word) => {
      const last = lines[lines.length - 1];
      return last !== undefined && `${last} ${word}`.length <= max ? [...lines.slice(0, -1), `${last} ${word}`] : [...lines, word];
    },
    []
  );

export const setText = (ids: string[]) => `{${join(ids, ", ")}}`;
export const pairText = ([x, y]: PairSpec) => `⟨${x}, ${y}⟩`;
export const pairsText = (pairs: PairSpec[]) => setText(map(pairs, pairText));

export const nameOf = (spec: Spec, id: string) => find(spec.domain, { id })?.name ?? find(spec.codomain, { id })?.name ?? id;

export const whoOf = (labels: Labels, who: Speaker) =>
  match(who)
    .with("darsih", () => labels.whoDarsih)
    .with("laras", () => labels.whoLaras)
    .with("liong", () => labels.whoLiong)
    .exhaustive();

const restrictCols = (pairs: PairSpec[]) => uniq(map(pairs, 0));

/** A clue as a short in-world line. */
export const clueText = (labels: Labels, clue: ClueSpec) =>
  match(clue)
    .with({ kind: "value" }, (c) => fill(labels.clueValue, { x: c.col, y: c.row }))
    .with({ kind: "image" }, (c) => fill(labels.clueImage, { set: setText(c.cols), rows: setText(c.rows) }))
    .with({ kind: "range" }, (c) => fill(labels.clueRange, { rows: setText(c.rows) }))
    .with({ kind: "restrict" }, (c) => fill(labels.clueRestrict, { set: setText(restrictCols(c.pairs)), pairs: pairsText(c.pairs) }))
    .exhaustive();

/** What a clue asks, in a sentence (hover note). */
export const clueNote = (labels: Labels, spec: Spec, clue: ClueSpec) =>
  match(clue)
    .with({ kind: "value" }, (c) => fill(labels.noteValue, { x: c.col, y: c.row, name: nameOf(spec, c.col) }))
    .with({ kind: "image" }, (c) => fill(labels.noteImage, { set: setText(c.cols), rows: setText(c.rows) }))
    .with({ kind: "range" }, (c) => fill(labels.noteRange, { rows: setText(c.rows) }))
    .with({ kind: "restrict" }, (c) => fill(labels.noteRestrict, { set: setText(restrictCols(c.pairs)), pairs: pairsText(c.pairs) }))
    .exhaustive();

export interface ClothText {
  cols: string[];
  rows: string[];
  dots: Dots;
}

/** Why a dyed cloth failed (the concept behind the first broken rule). */
export function verdictText(labels: Labels, cloth: ClothText, clues: ClueSpec[], v: Verdict) {
  const image = (cols: string[]) => setText(imageOf(cloth.dots, cols, cloth.rows));
  return match(v)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "empty" }, (e) => fill(labels.wrongEmpty, { cols: join(e.cols, labels.listJoin) }))
    .with({ kind: "count" }, (e) => fill(labels.wrongCount, { y: e.row, have: e.have, want: e.want }))
    .with({ kind: "clue" }, (e) =>
      match(clues[e.index])
        .with({ kind: "value" }, (c) => fill(labels.wrongValue, { x: c.col, y: c.row }))
        .with({ kind: "image" }, (c) => fill(labels.wrongImage, { set: setText(c.cols), rows: setText(c.rows), have: image(c.cols) }))
        .with({ kind: "range" }, (c) => fill(labels.wrongRange, { rows: setText(c.rows), have: image(cloth.cols) }))
        .with({ kind: "restrict" }, (c) => fill(labels.wrongRestrict, { set: setText(restrictCols(c.pairs)), pairs: pairsText(c.pairs) }))
        .otherwise(() => "")
    )
    .exhaustive();
}

/** The graph of the cloth as a set of pairs. */
export const graphText = (cloth: ClothText, cols = cloth.cols) => pairsText(pairsOf(cols, cloth.dots));
