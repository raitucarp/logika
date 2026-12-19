import { join, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { Round, SalvoRound } from "./rounds";
import type { DaftarStep, Labels, PlaySource } from "./types";

/** Turns the firing sheet into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A number in subscript digits (from the labels, e.g. "₁₂"). */
export const subscript = ({ subDigits }: Labels, n: number) =>
  join(map(split(String(n), ""), (character) => subDigits[Number(character)] ?? character), "");

/** "0 1 0 1" for a pattern. */
export const bitsText = (bits: boolean[]) => join(map(bits, (isOtherTrue) => (isOtherTrue ? "1" : "0")), " ");

/** Head of list row r, e.g. "Z₃". */
export const listHead = (labels: Labels, list: DaftarStep | undefined, r: number) =>
  fill(list?.head ?? "{i}", { i: subscript(labels, r + 1) });

/** The value written above cannon i (functions and partial functions), or null. */
export const valueText = ({ undefinedValue }: Labels, source: PlaySource, index: number): string | null =>
  match(source)
    .with({ kind: "nilai" }, ({ values }) => String(values[index] ?? 0))
    .with({ kind: "parsial" }, ({ values }) => {
      const value = values[index];
      return value === null || value === undefined ? undefinedValue : String(value);
    })
    .otherwise(() => null);

/** The board: title, the label in large type, and the rule or question under it. */
export function boardText(labels: Labels, round: Round, lists: DaftarStep[]) {
  const { judgeTitle, sources, listTitle } = labels;
  return match(round)
    .with({ kind: "timbang" }, ({ step }) => ({ title: judgeTitle, big: step.claim, sub: step.ask }))
    .with({ kind: "salvo" }, (salvoRound) => {
      const { source, listRow, label } = salvoRound;
      const words = sources[source.kind];
      const list = salvoRound.grid.mode === "daftar" ? lists[salvoRound.grid.list] : undefined;
      const title = listRow === undefined ? words.title : fill(listTitle, { i: listRow + 1, head: listHead(labels, list, listRow) });
      return { title, big: label, sub: words.sub };
    })
    .exhaustive();
}

/** Why cannon j had to fire (it stayed silent) or stay silent (it fired). */
export function whyText(labels: Labels, round: SalvoRound, lists: DaftarStep[], j: number, start: number) {
  const { source, want } = round;
  const words = labels.sources[source.kind];
  const list = round.grid.mode === "daftar" ? lists[round.grid.list] : undefined;
  const vars = {
    n: start + j,
    v: valueText(labels, source, j) ?? "",
    head: listHead(labels, list, j),
    diag: list?.diagHead ?? "",
  };
  return fill(want[j] ? words.fire : words.silent, vars);
}

/** Said when a volley is clean. */
export function doneText(labels: Labels, round: SalvoRound, lists: DaftarStep[]) {
  const { listRow, source, want, label } = round;
  const list = round.grid.mode === "daftar" ? lists[round.grid.list] : undefined;
  const head = listRow === undefined ? (list?.diagHead ?? "") : listHead(labels, list, listRow);
  return fill(labels.sources[source.kind].done, { bits: bitsText(want), head, label });
}

/** The line read when a round opens. */
export const introText = ({ introSalvo }: Labels, round: Round) =>
  match(round)
    .with({ kind: "timbang" }, ({ step }) => step.call ?? null)
    .with({ kind: "salvo" }, ({ call, listRow, label }) => call ?? (listRow === undefined ? fill(introSalvo, { label }) : null))
    .exhaustive();
