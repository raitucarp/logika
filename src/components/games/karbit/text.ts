import { constant, join, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { Round, SalvoRound, TimbangRound } from "./rounds";
import type { DaftarStep, Labels, PlaySource } from "./types";

interface WhenNilaiInput {
  values: number[];
}

interface WhenParsialInput {
  values: (number | null)[];
}

/** Turns the firing sheet into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A number in subscript digits (from the labels, e.g. "₁₂"). */
export const subscript = ({ subDigits }: Labels, number: number) => {
  const toSubscriptDigit = (character: string) => subDigits[Number(character)] ?? character;
  return join(map(split(String(number), ""), toSubscriptDigit), "");
};

const toBitCharacter = (isOtherTrue: boolean) => (isOtherTrue ? "1" : "0");

/** "0 1 0 1" for a pattern. */
export const bitsText = (bits: boolean[]) => join(map(bits, toBitCharacter), " ");

/** Head of list row r, e.g. "Z₃". */
export const listHead = (labels: Labels, list: DaftarStep | undefined, rowIndex: number) =>
  fill(list?.head ?? "{i}", { i: subscript(labels, rowIndex + 1) });

/** The value written above cannon i (functions and partial functions), or null. */
export const valueText = ({ undefinedValue }: Labels, source: PlaySource, index: number): string | null => {
  const whenNilai = ({ values }: WhenNilaiInput) => String(values[index] ?? 0);
  const whenParsial = ({ values }: WhenParsialInput) => {
    const value = values[index];
    return value === null || value === undefined ? undefinedValue : String(value);
  };
  return match(source)
    .with({ kind: "nilai" }, whenNilai)
    .with({ kind: "parsial" }, whenParsial)
    .otherwise(constant(null));
};

/** The board: title, the label in large type, and the rule or question under it. */
export function boardText(labels: Labels, round: Round, lists: DaftarStep[]) {
  const { judgeTitle, sources, listTitle } = labels;
  const whenTimbangBoard = ({ step }: TimbangRound) => ({ title: judgeTitle, big: step.claim, sub: step.ask });
  const whenSalvoBoard = (salvoRound: SalvoRound) => {
    const { source, listRow, label } = salvoRound;
    const words = sources[source.kind];
    const list = salvoRound.grid.mode === "daftar" ? lists[salvoRound.grid.list] : undefined;
    const title =
      listRow === undefined ? words.title : fill(listTitle, { i: listRow + 1, head: listHead(labels, list, listRow) });
    return { title, big: label, sub: words.sub };
  };
  return match(round).with({ kind: "timbang" }, whenTimbangBoard).with({ kind: "salvo" }, whenSalvoBoard).exhaustive();
}

/** Why cannon j had to fire (it stayed silent) or stay silent (it fired). */
export function whyText(labels: Labels, round: SalvoRound, lists: DaftarStep[], index: number, start: number) {
  const { source, want } = round;
  const words = labels.sources[source.kind];
  const list = round.grid.mode === "daftar" ? lists[round.grid.list] : undefined;
  const variables = {
    n: start + index,
    v: valueText(labels, source, index) ?? "",
    head: listHead(labels, list, index),
    diag: list?.diagonalHead ?? "",
  };
  return fill(want[index] ? words.fire : words.silent, variables);
}

/** Said when a volley is clean. */
export function doneText(labels: Labels, round: SalvoRound, lists: DaftarStep[]) {
  const { listRow, source, want, label } = round;
  const list = round.grid.mode === "daftar" ? lists[round.grid.list] : undefined;
  const head = listRow === undefined ? (list?.diagonalHead ?? "") : listHead(labels, list, listRow);
  return fill(labels.sources[source.kind].done, { bits: bitsText(want), head, label });
}

const whenTimbangIntro = ({ step }: TimbangRound) => step.call ?? null;

/** The line read when a round opens. */
export const introText = ({ introSalvo }: Labels, round: Round) => {
  const whenSalvoIntro = ({ call, listRow, label }: SalvoRound) =>
    call ?? (listRow === undefined ? fill(introSalvo, { label }) : null);
  return match(round).with({ kind: "timbang" }, whenTimbangIntro).with({ kind: "salvo" }, whenSalvoIntro).exhaustive();
};
