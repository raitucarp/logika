import { filter, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { chainOf, type Indexed } from "./relation";
import type { Issue, PlaceError } from "./rules";
import type { Labels, Pair, Spec, Testimony } from "./types";

/** Turns village state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const lineOf = (labels: Labels, t: Testimony) => fill(t.kin ? labels.kinLine : labels.notLine, { a: t.a, b: t.b });

/** "[Wea]": a class named by one of its members. */
export const classOf = (labels: Labels, x: string) => fill(labels.classMark, { x });

export const houseName = (labels: Labels, members: string[]) => classOf(labels, members[0] ?? "");

/** "{Wea, Dhiu, Lalu}" */
export const setOf = (labels: Labels, members: string[]) => fill(labels.setMark, { list: join(members, labels.listJoin) });

/** "[Wea] = [Dhiu] = [Lalu]": every member names the same class. */
export const sameClasses = (labels: Labels, members: string[]) => join(map(members, (m) => classOf(labels, m)), " = ");

/** Why a and b are related, as the village sees it (a chain of testimonies or a difference divisible by n). */
export interface Reasons {
  kin: (a: string, b: string) => string;
  not: (a: string, b: string) => string;
}

export function createReasons(spec: Spec, labels: Labels, links: () => Pair[]): Reasons {
  const n = spec.modulus ?? 0;
  /** The difference written larger minus smaller, so it never turns negative. */
  const diff = (x: string, y: string) => {
    const [a, b] = Number(x) >= Number(y) ? [x, y] : [y, x];
    const d = Number(a) - Number(b);
    return { a, b, d, k: n ? d / n : 0, n };
  };
  return {
    kin: (a, b) =>
      n ? fill(labels.modSame, diff(a, b)) : join(chainOf(links(), a, b) ?? [a, b], labels.chainJoin),
    not: (a, b) => (n ? fill(labels.modDiff, diff(a, b)) : fill(labels.noChain, { a, b })),
  };
}

/** Short explanation of one flaw of the grouping. */
export function explainIssue(labels: Labels, why: Reasons, i: Issue) {
  return match(i.kind)
    .with("gate", () => fill(labels.whyGate, { x: i.a }))
    .with("overlap", () => fill(labels.whyOverlap, { x: i.a }))
    .with("empty", () => labels.whyEmpty)
    .with("split", () => fill(labels.whySplit, { a: i.a, b: i.b, why: why.kin(i.a, i.b) }))
    .with("mixed", () => fill(labels.whyMixed, { a: i.a, b: i.b, why: why.not(i.a, i.b) }))
    .exhaustive();
}

export const kindName = (labels: Labels, kind: Issue["kind"]) =>
  match(kind)
    .with("gate", () => labels.kindGate)
    .with("overlap", () => labels.kindOverlap)
    .with("empty", () => labels.kindEmpty)
    .with("split", () => labels.kindSplit)
    .with("mixed", () => labels.kindMixed)
    .exhaustive();

/** Why a strict placement was refused. */
export function explainPlace(labels: Labels, why: Reasons, id: string, err: NonNullable<PlaceError>, homeName: string) {
  return match(err)
    .with({ kind: "stranger" }, (e) => fill(labels.placeStranger, { x: id, y: e.other, why: why.not(id, e.other) }))
    .with({ kind: "known" }, (e) => fill(labels.placeKnown, { x: id, y: e.other, why: why.kin(id, e.other), house: homeName }))
    .exhaustive();
}

/** Testimonies that name a villager, as one line, or a note that there are none yet. */
export function testimoniesOf(labels: Labels, list: Indexed[], id: string) {
  const mine = filter(list, ({ t }) => t.a === id || t.b === id);
  return mine.length ? join(map(mine, ({ t }) => lineOf(labels, t)), labels.listJoin) : labels.noTestimony;
}

/** Hover note of a testimony on the board. */
export function lineNote(labels: Labels, why: Reasons, t: Testimony, state: { struck: boolean; clash: boolean }) {
  return match(state)
    .with({ struck: true }, () => fill(labels.noteStruck, { line: lineOf(labels, t) }))
    .with({ clash: true }, () => fill(labels.noteClash, { a: t.a, b: t.b, chain: why.kin(t.a, t.b) }))
    .otherwise(() => fill(t.kin ? labels.noteKin : labels.noteNot, { a: t.a, b: t.b }));
}
