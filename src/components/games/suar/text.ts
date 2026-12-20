import { constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { domainOf } from "./signal-table";
import type { BoatSpecification, Labels, Pair, Specification } from "./types";

/** Wording helpers: placeholders, boat tags and the watch desk's content. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** A boat's tag: its signal (a number on rule nights), or Koh Ahong's reverse question about an answer. */
export const boatTag = (
  { rule }: Specification,
  { tagReverse, tagRule }: Labels,
  { reverse, signal }: BoatSpecification
) => {
  const whenHasReverse = () => fill(tagReverse, { y: signal });
  const whenHasRule = () => fill(tagRule, { x: signal });
  return match(reverse)
    .when(constant(reverse), whenHasReverse)
    .when(constant(rule), whenHasRule)
    .otherwise(constant(signal));
};

export const pairText = ({ pairText }: Labels, [x, y]: Pair) => fill(pairText, { x, y });

/** Is the night played from a written rule (no book grid)? */
export const ruleMode = ({ rule }: Specification) => !!rule;

/** The values the lamp offers: replies for a signal, signals for a reverse question. */
export const dialValues = ({ signals, replies }: Specification, isReverse: boolean) => (isReverse ? signals : replies);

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
export const domainText = ({ signals }: Specification, labels: Labels, book: Pair[]) =>
  listOf(labels, domainOf(signals, book));

export const closeButton = ({ btnClose: buttonClose }: Labels): PanelButton => ({
  id: "close",
  text: buttonClose,
  tone: "close",
});

const createValueButton = (text: string, index: number): PanelButton => ({ id: `v${index}`, text, tone: "main" });

/** The lamp's buttons: one per value, then "keep dark". */
export const dialOf = (specification: Specification, labels: Labels, isReverse: boolean): PanelButton[] => [
  ...map(dialValues(specification, isReverse), createValueButton),
  { id: "dark", text: labels.btnDark, tone: "dark" },
];

type Phase = "edit" | "watch";

/** The watch desk for a phase: the rule (rule nights), tonight's message and the close button, or the lamp. */
export const panelOf = (
  specification: Specification,
  labels: Labels,
  phase: Phase,
  isReverse: boolean
): PanelContent => {
  const whenEdit = () => ({
    title: specification.title,
    lines: specification.rule ?? [],
    notes: specification.notes ?? [],
    buttons: [closeButton(labels)],
  });
  const whenWatch = () => ({
    title: specification.title,
    lines: specification.rule ?? [],
    notes: [],
    buttons: dialOf(specification, labels, isReverse),
  });
  return match(phase).with("edit", whenEdit).with("watch", whenWatch).exhaustive();
};
