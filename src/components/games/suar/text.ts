import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import { domOf } from "./rules";
import type { BoatSpec, Labels, Pair, Spec } from "./types";

/** Wording helpers: placeholders, boat tags and the watch desk's content. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** A boat's tag: its signal (a number on rule nights), or Koh Ahong's reverse question about an answer. */
export const boatTag = ({ rule }: Spec, { tagReverse, tagRule }: Labels, { reverse, signal }: BoatSpec) =>
  match(reverse)
    .when(() => reverse, () => fill(tagReverse, { y: signal }))
    .when(() => rule, () => fill(tagRule, { x: signal }))
    .otherwise(() => signal);

export const pairText = ({ pairText }: Labels, [x, y]: Pair) => fill(pairText, { x, y });

/** Is the night played from a written rule (no book grid)? */
export const ruleMode = ({ rule }: Spec) => !!rule;

/** The values the lamp offers: replies for a signal, signals for a reverse question. */
export const dialValues = ({ signals, replies }: Spec, isReverse: boolean) => (isReverse ? signals : replies);

export type ButtonTone = "main" | "dark" | "close";

export interface PanelButton {
  readonly id: string;
  readonly text: string;
  readonly tone: ButtonTone;
}

export interface PanelContent {
  readonly title: string;
  /** The rule lines (rule nights), at the top of the desk. */
  readonly lines: string[];
  /** Tonight's message, above the close button while the book is edited. */
  readonly notes: string[];
  readonly buttons: PanelButton[];
}

/** The signals that get light tonight, for the toast that opens the watch. */
export const domText = ({ signals }: Spec, labels: Labels, book: Pair[]) => listOf(labels, domOf(signals, book));

export const closeButton = ({ btnClose }: Labels): PanelButton => ({ id: "close", text: btnClose, tone: "close" });

/** The lamp's buttons: one per value, then "keep dark". */
export const dialOf = (spec: Spec, labels: Labels, isReverse: boolean): PanelButton[] => [
  ...map(dialValues(spec, isReverse), (text, index): PanelButton => ({ id: `v${index}`, text, tone: "main" })),
  { id: "dark", text: labels.btnDark, tone: "dark" },
];

/** The watch desk for a phase: the rule (rule nights), tonight's message and the close button, or the lamp. */
export const panelOf = (spec: Spec, labels: Labels, phase: "edit" | "watch", isReverse: boolean): PanelContent =>
  match(phase)
    .with("edit", () => ({ title: spec.title, lines: spec.rule ?? [], notes: spec.notes ?? [], buttons: [closeButton(labels)] }))
    .with("watch", () => ({ title: spec.title, lines: spec.rule ?? [], notes: [], buttons: dialOf(spec, labels, isReverse) }))
    .exhaustive();
