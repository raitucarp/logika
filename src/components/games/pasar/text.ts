import { filter, join, map, upperFirst } from "lodash-es";
import { P, match } from "ts-pattern";
import { demanded, type BadgeResult } from "./rules";
import type { BadgeKind, ContractSpec, Edge, Labels, Prop } from "./types";

/** Turns market state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A badge's wording of one kind, e.g. `badge(labels, "name", "symmetric")` → labels.nameSymmetric. */
export const badge = (labels: Labels, kind: BadgeKind, prop: Prop) => labels[`${kind}${upperFirst(prop)}`];

export const arrow = ([x, y]: Edge) => `${x}→${y}`;

const listOf = (labels: Labels, props: Prop[]) => join(map(props, (prop) => badge(labels, "name", prop)), labels.listJoin);

/** "harus Refleksif, Transitif · bukan Simetris" for the contract's badges. */
export function demandsText(labels: Labels, contract: ContractSpec) {
  const { badges } = contract;
  const { introMust, introNot, partJoin } = labels;
  const props = demanded(contract);
  const must = filter(props, (prop) => badges[prop] === true);
  const not = filter(props, (prop) => badges[prop] === false);
  const parts = [
    must.length ? fill(introMust, { list: listOf(labels, must) }) : "",
    not.length ? fill(introNot, { list: listOf(labels, not) }) : "",
  ];
  return join(filter(parts, Boolean), partJoin);
}

/** Kind explanation of a failed badge: the counter-example, or why a forbidden badge still holds. */
export function explain(labels: Labels, badgeResult: BadgeResult) {
  const { asymLoop, transLoop } = labels;
  const name = badge(labels, "name", badgeResult.prop);
  if (!badgeResult.isWanted) return fill(badge(labels, "deny", badgeResult.prop), { name });
  const witness = badgeResult.witness ?? { x: "", y: "" };
  const vars = { name, x: witness.x, y: witness.y, z: witness.z ?? "" };
  return match({ prop: badgeResult.prop, isLoop: witness.x === witness.y, isBack: witness.z === witness.x })
    .with({ prop: "asymmetric", isLoop: true }, () => fill(asymLoop, vars))
    .with({ prop: "transitive", isBack: true }, () => fill(transLoop, vars))
    .with({ prop: P.string }, ({ prop }) => fill(badge(labels, "fail", prop), vars))
    .exhaustive();
}

/** Note line of the contract board: the exact ribbon count or the forbidden ribbons (Unicode). */
export function boardNotes(labels: Labels, contract: ContractSpec) {
  const { exact, par } = contract;
  const { exactLine, bannedLine } = labels;
  const banned = contract.banned ?? [];
  return filter(
    [exact ? fill(exactLine, { par }) : "", banned.length ? fill(bannedLine, { list: join(map(banned, arrow), ", ") }) : ""],
    Boolean
  );
}
