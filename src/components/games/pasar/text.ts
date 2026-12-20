import { filter, join, map, upperFirst } from "lodash-es";
import { P, match } from "ts-pattern";
import { demanded, type BadgeResult } from "./rules";
import type { BadgeKind, ContractSpecification, Edge, Labels, Prop } from "./types";

interface WhenWithPropInput {
  prop: "reflexive" | "symmetric" | "transitive" | "antisymmetric" | "connected" | "irreflexive" | "asymmetric";
}

/** Turns market state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A badge's wording of one kind, e.g. `badge(labels, "name", "symmetric")` → labels.nameSymmetric. */
export const badge = (labels: Labels, kind: BadgeKind, prop: Prop) => labels[`${kind}${upperFirst(prop)}`];

export const arrow = ([x, y]: Edge) => `${x}→${y}`;

const listOf = (labels: Labels, props: Prop[]) => {
  const readBadgeName = (prop: Prop) => badge(labels, "name", prop);
  return join(map(props, readBadgeName), labels.listJoin);
};

/** "harus Refleksif, Transitif · bukan Simetris" for the contract's badges. */
export function demandsText(labels: Labels, contract: ContractSpecification) {
  const { badges } = contract;
  const { introMust, introNot, partJoin } = labels;
  const props = demanded(contract);
  const isDemandedBadge = (prop: Prop) => badges[prop] === true;
  const must = filter(props, isDemandedBadge);
  const isForbiddenBadge = (prop: Prop) => badges[prop] === false;
  const not = filter(props, isForbiddenBadge);
  const parts = [
    must.length ? fill(introMust, { list: listOf(labels, must) }) : "",
    not.length ? fill(introNot, { list: listOf(labels, not) }) : "",
  ];
  return join(filter(parts, Boolean), partJoin);
}

/** Kind explanation of a failed badge: the counter-example, or why a forbidden badge still holds. */
export function explain(labels: Labels, badgeResult: BadgeResult) {
  const { asymmetricLoop, transitiveLoop } = labels;
  const name = badge(labels, "name", badgeResult.prop);
  if (!badgeResult.isWanted) return fill(badge(labels, "deny", badgeResult.prop), { name });
  const witness = badgeResult.witness ?? { x: "", y: "" };
  const variables = { name, x: witness.x, y: witness.y, z: witness.z ?? "" };
  const whenAsymmetricAndLoop = () => fill(asymmetricLoop, variables);
  const whenTransitiveAndBack = () => fill(transitiveLoop, variables);
  const whenWithProp = ({ prop }: WhenWithPropInput) => fill(badge(labels, "fail", prop), variables);
  return match({ prop: badgeResult.prop, isLoop: witness.x === witness.y, isBack: witness.z === witness.x })
    .with({ prop: "asymmetric", isLoop: true }, whenAsymmetricAndLoop)
    .with({ prop: "transitive", isBack: true }, whenTransitiveAndBack)
    .with({ prop: P.string }, whenWithProp)
    .exhaustive();
}

/** Note line of the contract board: the exact ribbon count or the forbidden ribbons (Unicode). */
export function boardNotes(labels: Labels, contract: ContractSpecification) {
  const { exact, targetRibbons } = contract;
  const { exactLine, bannedLine } = labels;
  const banned = contract.banned ?? [];
  return filter(
    [
      exact ? fill(exactLine, { par: targetRibbons }) : "",
      banned.length ? fill(bannedLine, { list: join(map(banned, arrow), ", ") }) : "",
    ],
    Boolean
  );
}
