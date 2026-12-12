import { filter, join, map, upperFirst } from "lodash-es";
import { P, match } from "ts-pattern";
import { demanded, type BadgeResult } from "./rules";
import type { BadgeKind, ContractSpec, Edge, Labels, Prop } from "./types";

/** Turns market state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A badge's wording of one kind, e.g. `badge(labels, "name", "symmetric")` → labels.nameSymmetric. */
export const badge = (labels: Labels, kind: BadgeKind, prop: Prop) => labels[`${kind}${upperFirst(prop) as Capitalize<Prop>}`];

export const arrow = ([x, y]: Edge) => `${x}→${y}`;

const listOf = (labels: Labels, props: Prop[]) => join(map(props, (p) => badge(labels, "name", p)), labels.listJoin);

/** "harus Refleksif, Transitif · bukan Simetris" for the contract's badges. */
export function demandsText(labels: Labels, c: ContractSpec) {
  const props = demanded(c);
  const must = filter(props, (p) => c.badges[p] === true);
  const not = filter(props, (p) => c.badges[p] === false);
  const parts = [
    must.length ? fill(labels.introMust, { list: listOf(labels, must) }) : "",
    not.length ? fill(labels.introNot, { list: listOf(labels, not) }) : "",
  ];
  return join(filter(parts, Boolean), labels.partJoin);
}

/** Kind explanation of a failed badge: the counter-example, or why a forbidden badge still holds. */
export function explain(labels: Labels, r: BadgeResult) {
  const name = badge(labels, "name", r.prop);
  if (!r.want) return fill(badge(labels, "deny", r.prop), { name });
  const w = r.witness ?? { x: "", y: "" };
  const vars = { name, x: w.x, y: w.y, z: w.z ?? "" };
  return match({ prop: r.prop, loop: w.x === w.y, back: w.z === w.x })
    .with({ prop: "asymmetric", loop: true }, () => fill(labels.asymLoop, vars))
    .with({ prop: "transitive", back: true }, () => fill(labels.transLoop, vars))
    .with({ prop: P.string }, ({ prop }) => fill(badge(labels, "fail", prop), vars))
    .exhaustive();
}

/** Note line of the contract board: the exact ribbon count or the forbidden ribbons (Unicode). */
export function boardNotes(labels: Labels, c: ContractSpec) {
  const banned = c.banned ?? [];
  return filter(
    [c.exact ? fill(labels.exactLine, { par: c.par }) : "", banned.length ? fill(labels.bannedLine, { list: join(map(banned, arrow), ", ") }) : ""],
    Boolean
  );
}
