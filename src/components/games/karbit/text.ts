import { join, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { Round, SalvoRound } from "./rounds";
import type { DaftarStep, Labels, PlaySource } from "./types";

/** Turns the firing sheet into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A number in subscript digits (from the labels, e.g. "₁₂"). */
export const subscript = (labels: Labels, n: number) =>
  join(map(split(String(n), ""), (d) => labels.subDigits[Number(d)] ?? d), "");

/** "0 1 0 1" for a pattern. */
export const bitsText = (bits: boolean[]) => join(map(bits, (b) => (b ? "1" : "0")), " ");

/** Head of list row r, e.g. "Z₃". */
export const listHead = (labels: Labels, list: DaftarStep | undefined, r: number) =>
  fill(list?.head ?? "{i}", { i: subscript(labels, r + 1) });

/** The value written above cannon i (functions and partial functions), or null. */
export const valueText = (labels: Labels, source: PlaySource, i: number): string | null =>
  match(source)
    .with({ kind: "nilai" }, (s) => String(s.values[i] ?? 0))
    .with({ kind: "parsial" }, (s) => {
      const v = s.values[i];
      return v === null || v === undefined ? labels.undefinedValue : String(v);
    })
    .otherwise(() => null);

/** The board: title, the label in large type, and the rule or question under it. */
export function boardText(labels: Labels, round: Round, lists: DaftarStep[]) {
  return match(round)
    .with({ kind: "timbang" }, (r) => ({ title: labels.judgeTitle, big: r.step.claim, sub: r.step.ask }))
    .with({ kind: "salvo" }, (r) => {
      const words = labels.sources[r.source.kind];
      const list = r.grid.mode === "daftar" ? lists[r.grid.list] : undefined;
      const title = r.listRow === undefined ? words.title : fill(labels.listTitle, { i: r.listRow + 1, head: listHead(labels, list, r.listRow) });
      return { title, big: r.label, sub: words.sub };
    })
    .exhaustive();
}

/** Why cannon j had to fire (it stayed silent) or stay silent (it fired). */
export function whyText(labels: Labels, round: SalvoRound, lists: DaftarStep[], j: number, start: number) {
  const words = labels.sources[round.source.kind];
  const list = round.grid.mode === "daftar" ? lists[round.grid.list] : undefined;
  const vars = {
    n: start + j,
    v: valueText(labels, round.source, j) ?? "",
    head: listHead(labels, list, j),
    diag: list?.diagHead ?? "",
  };
  return fill(round.want[j] ? words.fire : words.silent, vars);
}

/** Said when a volley is clean. */
export function doneText(labels: Labels, round: SalvoRound, lists: DaftarStep[]) {
  const list = round.grid.mode === "daftar" ? lists[round.grid.list] : undefined;
  const head = round.listRow === undefined ? (list?.diagHead ?? "") : listHead(labels, list, round.listRow);
  return fill(labels.sources[round.source.kind].done, { bits: bitsText(round.want), head, label: round.label });
}

/** The line read when a round opens. */
export const introText = (labels: Labels, round: Round) =>
  match(round)
    .with({ kind: "timbang" }, (r) => r.step.call ?? null)
    .with({ kind: "salvo" }, (r) => r.call ?? (r.listRow === undefined ? fill(labels.introSalvo, { label: r.label }) : null))
    .exhaustive();
