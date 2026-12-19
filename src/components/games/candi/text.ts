import { includes, map } from "lodash-es";
import { isPouch, pouchContents, type Verdict } from "./rules";
import type { CandiLabels, ItemKey } from "./types";

/** Replace `{{name}}` placeholders in a JSON template. */
export const fill = (template: string, vars: Record<string, string | number> = {}) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(vars[k] ?? ""));

const relicName = (labels: CandiLabels, kind: string) => labels[`n.${kind}`] ?? kind;

/** In-world name of an item: `pala`, or `{pala, lada}` for a pouch. */
export const itemName = (labels: CandiLabels, key: ItemKey) =>
  isPouch(key) ? `{${map(pouchContents(key), (pouchContent) => relicName(labels, pouchContent)).join(", ")}}` : relicName(labels, key);

/** A set written out, `∅` when empty. */
export const setText = (labels: CandiLabels, keys: ItemKey[]) =>
  keys.length ? `{${map(keys, (key) => itemName(labels, key)).join(", ")}}` : "∅";

/** A tray set with one-letter relic names (`{p, b}`), for crowded portrait courtyards. */
export const shortSetText = (labels: CandiLabels, keys: ItemKey[]) =>
  keys.length ? `{${map(keys, (key) => labels[`s.${key}`] ?? key.slice(0, 1)).join(", ")}}` : "∅";

/** Bag for the HUD with slot numbers, so players know which key drops what. */
export const bagText = (labels: CandiLabels, bag: ItemKey[]) =>
  bag.length ? map(bag, (k, index) => `${index + 1}·${itemName(labels, k)}`).join("  ") : labels.bagEmpty;

/** Extra nudge when the confusion is `x` versus the pouch `{x}`. */
const elemVsSetHint = (labels: CandiLabels, item: ItemKey | undefined, pool: ItemKey[]) => {
  if (!item) return "";
  const twin = isPouch(item) ? pouchContents(item)[0] : `{${item}}`;
  const isRelevant = isPouch(item) ? pouchContents(item).length === 1 : true;
  return isRelevant && includes(pool, twin) ? ` ${fill(labels.hintElemVsSet, { x: relicName(labels, item.replace(/[{}]/g, "")) })}` : "";
};

/**
 * Teaching message for a verdict. `scope` picks the label family
 * (`bagian`, `kunci`, … for gates; `altar`, `tray` for altars).
 */
export function verdictText(
  labels: CandiLabels,
  scope: string,
  verdict: Verdict,
  vars: { readonly set: ItemKey[]; readonly bag: ItemKey[]; readonly offered?: ItemKey }
) {
  const { set } = vars;
  const offered = vars.offered ? itemName(labels, vars.offered) : "";
  const base = { G: setText(labels, set), bag: setText(labels, vars.bag), y: offered };
  if (verdict.isOk) return fill(labels[`ok.${scope}.${verdict.note}`] ?? labels[`ok.${scope}.plain`] ?? "", base);
  const item = verdict.item ? itemName(labels, verdict.item) : "";
  const text = fill(labels[`no.${scope}.${verdict.why}`] ?? "", { ...base, x: item });
  return text + elemVsSetHint(labels, verdict.item, [...vars.bag, ...set]);
}
