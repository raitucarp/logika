import { chunk, join, map, sortBy, upperFirst } from "lodash-es";
import { inBoardOrder, type OrderInformation, type ToolKind } from "./order";
import { pairOf, type Pair } from "./rules";
import { setText } from "./work";
import type { Labels } from "./types";

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const toolName = (labels: Labels, kind: ToolKind) => labels[`tool${upperFirst(kind)}`];

export const toolNote = (labels: Labels, kind: ToolKind) => labels[`note${upperFirst(kind)}`];

/** ⟨x, y⟩ with the pegs' in-world labels (math notation). */
export const pairText = ({ label }: OrderInformation, [x, y]: Pair) => `⟨${label(x)},${label(y)}⟩`;

/** Pair keys in board order (by first, then second peg). */
export const ordered = ({ pegs }: OrderInformation, keys: string[]) => {
  const readKeyJoin = (key: string) => {
    const writePegOrder = (peg: string) => String(pegs.indexOf(peg)).padStart(3, "0");
    return map(pairOf(key), writePegOrder).join("");
  };
  return sortBy(keys, readKeyJoin);
};

export const keysText = (information: OrderInformation, { listJoin }: Labels, keys: string[]) => {
  const writePairOfKey = (pairKey: string) => pairText(information, pairOf(pairKey));
  return join(map(ordered(information, keys), writePairOfKey), listJoin);
};

export const pegsText = (information: OrderInformation, ids: string[]) =>
  setText(inBoardOrder(information, ids), information.label);

/** Splits a list of pair texts into rows of three. */
export const rowsOf = (items: string[], separator: string) => {
  const joinRowItems = (rowItems: string[]) => join(rowItems, separator);
  return map(chunk(items, 3), joinRowItems);
};

export const markedSetText = (information: OrderInformation, markedPegs: string[]) => pegsText(information, markedPegs);

export const chainText = ({ label }: OrderInformation, chain: string[]) => join(map(chain, label), "→");
