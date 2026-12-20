import { includes, map } from "lodash-es";
import { isPouch, pouchContents, type Verdict } from "./rules";
import type { CandiLabels, ItemKey } from "./types";

/** Replace `{{name}}` placeholders in a JSON template. */
export const fill = (template: string, variables: Record<string, string | number> = {}) => {
  const fillPlaceholder = (_: string, key: string) => String(variables[key] ?? "");
  return template.replace(/\{\{(\w+)\}\}/g, fillPlaceholder);
};

const relicName = (labels: CandiLabels, kind: string) => labels[`n.${kind}`] ?? kind;

/** In-world name of an item: `pala`, or `{pala, lada}` for a pouch. */
export const itemName = (labels: CandiLabels, key: ItemKey) => {
  const namePouchContent = (pouchContent: string) => relicName(labels, pouchContent);
  return isPouch(key) ? `{${map(pouchContents(key), namePouchContent).join(", ")}}` : relicName(labels, key);
};

/** A set written out, `∅` when empty. */
export const setText = (labels: CandiLabels, keys: ItemKey[]) => {
  const nameItem = (key: string) => itemName(labels, key);
  return keys.length ? `{${map(keys, nameItem).join(", ")}}` : "∅";
};

/** A tray set with one-letter relic names (`{p, b}`), for crowded portrait courtyards. */
export const shortSetText = (labels: CandiLabels, keys: ItemKey[]) => {
  const shortenItemName = (key: string) => labels[`s.${key}`] ?? key.slice(0, 1);
  return keys.length ? `{${map(keys, shortenItemName).join(", ")}}` : "∅";
};

/** Bag for the HUD with slot numbers, so players know which key drops what. */
export const bagText = (labels: CandiLabels, bag: ItemKey[]) => {
  const describeBagSlot = (itemKey: string, index: number) => `${index + 1}·${itemName(labels, itemKey)}`;
  return bag.length ? map(bag, describeBagSlot).join("  ") : labels.bagEmpty;
};

/** Extra nudge when the confusion is `x` versus the pouch `{x}`. */
const elementVersusSetHint = (labels: CandiLabels, item: ItemKey | undefined, pool: ItemKey[]) => {
  if (!item) return "";
  const twin = isPouch(item) ? pouchContents(item)[0] : `{${item}}`;
  const isRelevant = isPouch(item) ? pouchContents(item).length === 1 : true;
  return isRelevant && includes(pool, twin)
    ? ` ${fill(labels.hintElementVersusSet, { x: relicName(labels, item.replace(/[{}]/g, "")) })}`
    : "";
};

interface Variables {
  readonly set: ItemKey[];
  readonly bag: ItemKey[];
  readonly offered?: ItemKey;
}

/**
 * Teaching message for a verdict. `scope` picks the label family
 * (`bagian`, `kunci`, … for gates; `altar`, `tray` for altars).
 */
export function verdictText(labels: CandiLabels, scope: string, verdict: Verdict, variables: Variables) {
  const { set } = variables;
  const offered = variables.offered ? itemName(labels, variables.offered) : "";
  const base = { G: setText(labels, set), bag: setText(labels, variables.bag), y: offered };
  if (verdict.isOk) return fill(labels[`ok.${scope}.${verdict.note}`] ?? labels[`ok.${scope}.plain`] ?? "", base);
  const item = verdict.item ? itemName(labels, verdict.item) : "";
  const text = fill(labels[`no.${scope}.${verdict.why}`] ?? "", { ...base, x: item });
  return text + elementVersusSetHint(labels, verdict.item, [...variables.bag, ...set]);
}
