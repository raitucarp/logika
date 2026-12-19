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

export const nameOf = ({ domain, codomain }: Spec, id: string) => find(domain, { id })?.name ?? find(codomain, { id })?.name ?? id;

export const whoOf = ({ whoDarsih, whoLaras, whoLiong }: Labels, who: Speaker) =>
  match(who)
    .with("darsih", () => whoDarsih)
    .with("laras", () => whoLaras)
    .with("liong", () => whoLiong)
    .exhaustive();

const restrictCols = (pairs: PairSpec[]) => uniq(map(pairs, 0));

/** A clue as a short in-world line. */
export const clueText = (labels: Labels, clue: ClueSpec) =>
  match(clue)
    .with({ kind: "value" }, ({ col, row }) => fill(labels.clueValue, { x: col, y: row }))
    .with({ kind: "image" }, ({ cols, rows }) => fill(labels.clueImage, { set: setText(cols), rows: setText(rows) }))
    .with({ kind: "range" }, ({ rows }) => fill(labels.clueRange, { rows: setText(rows) }))
    .with({ kind: "restrict" }, ({ pairs }) => fill(labels.clueRestrict, { set: setText(restrictCols(pairs)), pairs: pairsText(pairs) }))
    .exhaustive();

/** What a clue asks, in a sentence (hover note). */
export const clueNote = (labels: Labels, spec: Spec, clue: ClueSpec) =>
  match(clue)
    .with({ kind: "value" }, ({ col, row }) => fill(labels.noteValue, { x: col, y: row, name: nameOf(spec, col) }))
    .with({ kind: "image" }, ({ cols, rows }) => fill(labels.noteImage, { set: setText(cols), rows: setText(rows) }))
    .with({ kind: "range" }, ({ rows }) => fill(labels.noteRange, { rows: setText(rows) }))
    .with({ kind: "restrict" }, ({ pairs }) => fill(labels.noteRestrict, { set: setText(restrictCols(pairs)), pairs: pairsText(pairs) }))
    .exhaustive();

export interface ClothText {
  readonly cols: string[];
  readonly rows: string[];
  readonly dots: Dots;
}

/** Why a dyed cloth failed (the concept behind the first broken rule). */
export function verdictText(labels: Labels, cloth: ClothText, clues: ClueSpec[], verdict: Verdict) {
  const image = (cols: string[]) => setText(imageOf(cloth.dots, cols, cloth.rows));
  return match(verdict)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "empty" }, ({ cols }) => fill(labels.wrongEmpty, { cols: join(cols, labels.listJoin) }))
    .with({ kind: "count" }, ({ row, have, want }) => fill(labels.wrongCount, { y: row, have, want }))
    .with({ kind: "clue" }, ({ index }) =>
      match(clues[index])
        .with({ kind: "value" }, ({ col, row }) => fill(labels.wrongValue, { x: col, y: row }))
        .with({ kind: "image" }, ({ cols, rows }) => fill(labels.wrongImage, { set: setText(cols), rows: setText(rows), have: image(cols) }))
        .with({ kind: "range" }, ({ rows }) => fill(labels.wrongRange, { rows: setText(rows), have: image(cloth.cols) }))
        .with({ kind: "restrict" }, ({ pairs }) => fill(labels.wrongRestrict, { set: setText(restrictCols(pairs)), pairs: pairsText(pairs) }))
        .otherwise(() => "")
    )
    .exhaustive();
}

/** The graph of the cloth as a set of pairs. */
export const graphText = (cloth: ClothText, cols = cloth.cols) => pairsText(pairsOf(cols, cloth.dots));
