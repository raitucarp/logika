import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import { domOf } from "./rules";
import type { BoatSpec, Labels, Pair, Spec } from "./types";

/** Wording helpers: placeholders, boat tags and the watch desk's content. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = (labels: Labels, items: string[]) => (items.length ? join(items, labels.listJoin) : labels.none);

/** A boat's tag: its signal (a number on rule nights), or Koh Ahong's reverse question about an answer. */
export const boatTag = (spec: Spec, labels: Labels, b: BoatSpec) =>
  b.reverse ? fill(labels.tagReverse, { y: b.signal }) : spec.rule ? fill(labels.tagRule, { x: b.signal }) : b.signal;

export const pairText = (labels: Labels, [x, y]: Pair) => fill(labels.pairText, { x, y });

/** Is the night played from a written rule (no book grid)? */
export const ruleMode = (spec: Spec) => !!spec.rule;

/** The values the lamp offers: replies for a signal, signals for a reverse question. */
export const dialValues = (spec: Spec, reverse: boolean) => (reverse ? spec.signals : spec.replies);

export type ButtonTone = "main" | "dark" | "close";

export interface PanelButton {
  id: string;
  text: string;
  tone: ButtonTone;
}

export interface PanelContent {
  title: string;
  /** The rule lines (rule nights), at the top of the desk. */
  lines: string[];
  /** Tonight's message, above the close button while the book is edited. */
  notes: string[];
  buttons: PanelButton[];
}

/** The signals that get light tonight, for the toast that opens the watch. */
export const domText = (spec: Spec, labels: Labels, book: Pair[]) => listOf(labels, domOf(spec.signals, book));

export const closeButton = (labels: Labels): PanelButton => ({ id: "close", text: labels.btnClose, tone: "close" });

/** The lamp's buttons: one per value, then "keep dark". */
export const dialOf = (spec: Spec, labels: Labels, reverse: boolean): PanelButton[] => [
  ...map(dialValues(spec, reverse), (text, i): PanelButton => ({ id: `v${i}`, text, tone: "main" })),
  { id: "dark", text: labels.btnDark, tone: "dark" },
];

/** The watch desk for a phase: the rule (rule nights), tonight's message and the close button, or the lamp. */
export const panelOf = (spec: Spec, labels: Labels, phase: "edit" | "watch", reverse: boolean): PanelContent =>
  match(phase)
    .with("edit", () => ({ title: spec.title, lines: spec.rule ?? [], notes: spec.notes ?? [], buttons: [closeButton(labels)] }))
    .with("watch", () => ({ title: spec.title, lines: spec.rule ?? [], notes: [], buttons: dialOf(spec, labels, reverse) }))
    .exhaustive();
