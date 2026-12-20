import { constant, find, join, map, reduce, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { Verdict } from "./rules";
import type { Dots } from "./dots";
import { imageOf, pairsOf } from "./dots";
import type { ClueSpecification, Labels, PairSpecification, Specification, Speaker } from "./types";

interface WhenValueClueInput {
  column: string;
  row: string;
}

interface WhenImageClueInput {
  columns: string[];
  rows: string[];
}

interface WhenRangeClueInput {
  rows: string[];
}

interface WhenRestrictClueInput {
  pairs: PairSpecification[];
}

interface WhenEmptyInput {
  columns: string[];
}

interface WhenCountInput {
  row: string;
  have: number;
  want: number;
}

interface WhenClueInput {
  index: number;
}

/** Turns cloth state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** Breaks a sentence into lines of at most `max` characters (words never split). */
export const wrap = (text: string, max: number): string[] => {
  const appendWord = (lines: string[], word: string) => {
    const last = lines[lines.length - 1];
    return last !== undefined && `${last} ${word}`.length <= max
      ? [...lines.slice(0, -1), `${last} ${word}`]
      : [...lines, word];
  };
  return reduce(text.split(" "), appendWord, []);
};

export const setText = (ids: string[]) => `{${join(ids, ", ")}}`;
export const pairText = ([x, y]: PairSpecification) => `⟨${x}, ${y}⟩`;
export const pairsText = (pairs: PairSpecification[]) => setText(map(pairs, pairText));

export const nameOf = ({ domain, codomain }: Specification, id: string) =>
  find(domain, { id })?.name ?? find(codomain, { id })?.name ?? id;

export const whoOf = ({ whoDarsih, whoLaras, whoLiong }: Labels, who: Speaker) =>
  match(who)
    .with("darsih", constant(whoDarsih))
    .with("laras", constant(whoLaras))
    .with("liong", constant(whoLiong))
    .exhaustive();

const restrictColumns = (pairs: PairSpecification[]) => uniq(map(pairs, 0));

/** A clue as a short in-world line. */
export const clueText = (labels: Labels, clue: ClueSpecification) => {
  const whenValueClue = ({ column, row }: WhenValueClueInput) => fill(labels.clueValue, { x: column, y: row });
  const whenImageClue = ({ columns, rows }: WhenImageClueInput) =>
    fill(labels.clueImage, { set: setText(columns), rows: setText(rows) });
  const whenRangeClue = ({ rows }: WhenRangeClueInput) => fill(labels.clueRange, { rows: setText(rows) });
  const whenRestrictClue = ({ pairs }: WhenRestrictClueInput) =>
    fill(labels.clueRestrict, { set: setText(restrictColumns(pairs)), pairs: pairsText(pairs) });
  return match(clue)
    .with({ kind: "value" }, whenValueClue)
    .with({ kind: "image" }, whenImageClue)
    .with({ kind: "range" }, whenRangeClue)
    .with({ kind: "restrict" }, whenRestrictClue)
    .exhaustive();
};

/** What a clue asks, in a sentence (hover note). */
export const clueNote = (labels: Labels, specification: Specification, clue: ClueSpecification) => {
  const whenValueNote = ({ column, row }: WhenValueClueInput) =>
    fill(labels.noteValue, { x: column, y: row, name: nameOf(specification, column) });
  const whenImageNote = ({ columns, rows }: WhenImageClueInput) =>
    fill(labels.noteImage, { set: setText(columns), rows: setText(rows) });
  const whenRangeNote = ({ rows }: WhenRangeClueInput) => fill(labels.noteRange, { rows: setText(rows) });
  const whenRestrictNote = ({ pairs }: WhenRestrictClueInput) =>
    fill(labels.noteRestrict, { set: setText(restrictColumns(pairs)), pairs: pairsText(pairs) });
  return match(clue)
    .with({ kind: "value" }, whenValueNote)
    .with({ kind: "image" }, whenImageNote)
    .with({ kind: "range" }, whenRangeNote)
    .with({ kind: "restrict" }, whenRestrictNote)
    .exhaustive();
};

export interface ClothText {
  readonly columns: string[];
  readonly rows: string[];
  readonly dots: Dots;
}

/** Why a dyed cloth failed (the concept behind the first broken rule). */
export function verdictText(labels: Labels, cloth: ClothText, clues: ClueSpecification[], verdict: Verdict) {
  const image = (columns: string[]) => setText(imageOf(cloth.dots, columns, cloth.rows));
  const whenEmpty = ({ columns }: WhenEmptyInput) => fill(labels.wrongEmpty, { cols: join(columns, labels.listJoin) });
  const whenCount = ({ row, have, want }: WhenCountInput) => fill(labels.wrongCount, { y: row, have, want });
  const whenClue = ({ index }: WhenClueInput) => {
    const whenValueWrong = ({ column, row }: WhenValueClueInput) => fill(labels.wrongValue, { x: column, y: row });
    const whenImageWrong = ({ columns, rows }: WhenImageClueInput) =>
      fill(labels.wrongImage, { set: setText(columns), rows: setText(rows), have: image(columns) });
    const whenRangeWrong = ({ rows }: WhenRangeClueInput) =>
      fill(labels.wrongRange, { rows: setText(rows), have: image(cloth.columns) });
    const whenRestrictWrong = ({ pairs }: WhenRestrictClueInput) =>
      fill(labels.wrongRestrict, { set: setText(restrictColumns(pairs)), pairs: pairsText(pairs) });
    return match(clues[index])
      .with({ kind: "value" }, whenValueWrong)
      .with({ kind: "image" }, whenImageWrong)
      .with({ kind: "range" }, whenRangeWrong)
      .with({ kind: "restrict" }, whenRestrictWrong)
      .otherwise(constant(""));
  };
  return match(verdict)
    .with({ kind: "ok" }, constant(""))
    .with({ kind: "empty" }, whenEmpty)
    .with({ kind: "count" }, whenCount)
    .with({ kind: "clue" }, whenClue)
    .exhaustive();
}

/** The graph of the cloth as a set of pairs. */
export const graphText = (cloth: ClothText, columns = cloth.columns) => pairsText(pairsOf(columns, cloth.dots));
