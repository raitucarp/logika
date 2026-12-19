import { filter, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { chainOf, type Indexed } from "./relation";
import type { Issue, PlaceError } from "./rules";
import type { Labels, Pair, Spec, Testimony } from "./types";

/** Turns village state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const lineOf = ({ kinLine, notLine }: Labels, { kin, a, b }: Testimony) => fill(kin ? kinLine : notLine, { a, b });

/** "[Wea]": a class named by one of its members. */
export const classOf = ({ classMark }: Labels, x: string) => fill(classMark, { x });

export const houseName = (labels: Labels, members: string[]) => classOf(labels, members[0] ?? "");

/** "{Wea, Dhiu, Lalu}" */
export const setOf = ({ setMark, listJoin }: Labels, members: string[]) => fill(setMark, { list: join(members, listJoin) });

/** "[Wea] = [Dhiu] = [Lalu]": every member names the same class. */
export const sameClasses = (labels: Labels, members: string[]) => join(map(members, (member) => classOf(labels, member)), " = ");

/** Why a and b are related, as the village sees it (a chain of testimonies or a difference divisible by n). */
export interface Reasons {
  readonly kin: (a: string, b: string) => string;
  readonly not: (a: string, b: string) => string;
}

export function createReasons(spec: Spec, labels: Labels, links: () => Pair[]): Reasons {
  const { modSame, chainJoin, modDiff, noChain } = labels;
  const modulus = spec.modulus ?? 0;
  /** The difference written larger minus smaller, so it never turns negative. */
  const diff = (x: string, y: string) => {
    const [a, b] = Number(x) >= Number(y) ? [x, y] : [y, x];
    const d = Number(a) - Number(b);
    return { a, b, d, k: modulus ? d / modulus : 0, n: modulus };
  };
  return {
    kin: (a, b) =>
      modulus ? fill(modSame, diff(a, b)) : join(chainOf(links(), a, b) ?? [a, b], chainJoin),
    not: (a, b) => (modulus ? fill(modDiff, diff(a, b)) : fill(noChain, { a, b })),
  };
}

/** Short explanation of one flaw of the grouping. */
export function explainIssue(labels: Labels, why: Reasons, issue: Issue) {
  const { kind, a, b } = issue;
  const { kin, not } = why;
  const { whyGate, whyOverlap, whyEmpty, whySplit, whyMixed } = labels;
  return match(kind)
    .with("gate", () => fill(whyGate, { x: a }))
    .with("overlap", () => fill(whyOverlap, { x: a }))
    .with("empty", () => whyEmpty)
    .with("split", () => fill(whySplit, { a, b, why: kin(a, b) }))
    .with("mixed", () => fill(whyMixed, { a, b, why: not(a, b) }))
    .exhaustive();
}

export const kindName = ({ kindGate, kindOverlap, kindEmpty, kindSplit, kindMixed }: Labels, kind: Issue["kind"]) =>
  match(kind)
    .with("gate", () => kindGate)
    .with("overlap", () => kindOverlap)
    .with("empty", () => kindEmpty)
    .with("split", () => kindSplit)
    .with("mixed", () => kindMixed)
    .exhaustive();

/** Why a strict placement was refused. */
export function explainPlace(labels: Labels, why: Reasons, id: string, err: NonNullable<PlaceError>, homeName: string) {
  const { not, kin } = why;
  const { placeStranger, placeKnown } = labels;
  return match(err)
    .with({ kind: "stranger" }, ({ other }) => fill(placeStranger, { x: id, y: other, why: not(id, other) }))
    .with({ kind: "known" }, ({ other }) => fill(placeKnown, { x: id, y: other, why: kin(id, other), house: homeName }))
    .exhaustive();
}

/** Testimonies that name a villager, as one line, or a note that there are none yet. */
export function testimoniesOf(labels: Labels, list: Indexed[], id: string) {
  const { listJoin, noTestimony } = labels;
  const mine = filter(list, ({ t }) => t.a === id || t.b === id);
  return mine.length ? join(map(mine, ({ t }) => lineOf(labels, t)), listJoin) : noTestimony;
}

/** Hover note of a testimony on the board. */
export function lineNote(labels: Labels, why: Reasons, testimony: Testimony, state: { readonly isStruck: boolean; readonly isClash: boolean }) {
  const { a, b, kin } = testimony;
  const { noteStruck, noteClash, noteKin, noteNot } = labels;
  return match(state)
    .with({ isStruck: true }, () => fill(noteStruck, { line: lineOf(labels, testimony) }))
    .with({ isClash: true }, () => fill(noteClash, { a, b, chain: why.kin(a, b) }))
    .otherwise(() => fill(kin ? noteKin : noteNot, { a, b }));
}
