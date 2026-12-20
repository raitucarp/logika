import { constant, filter, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { chainOf, type Indexed } from "./relation";
import type { Issue, PlaceError } from "./rules";
import type { Labels, Pair, Specification, Testimony } from "./types";

interface WhenStrangerInput {
  other: string;
}

/** Turns village state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const lineOf = ({ kinLine, notLine }: Labels, { kin, first, second }: Testimony) =>
  fill(kin ? kinLine : notLine, { a: first, b: second });

/** "[Wea]": a class named by one of its members. */
export const classOf = ({ classMark }: Labels, x: string) => fill(classMark, { x });

export const houseName = (labels: Labels, members: string[]) => classOf(labels, members[0] ?? "");

/** "{Wea, Dhiu, Lalu}" */
export const setOf = ({ setMark, listJoin }: Labels, members: string[]) =>
  fill(setMark, { list: join(members, listJoin) });

/** "[Wea] = [Dhiu] = [Lalu]": every member names the same class. */
export const sameClasses = (labels: Labels, members: string[]) => {
  const readClass = (member: string) => classOf(labels, member);
  return join(map(members, readClass), " = ");
};

/** Why a and b are related, as the village sees it (a chain of testimonies or a difference divisible by n). */
export interface Reasons {
  readonly kin: (first: string, second: string) => string;
  readonly not: (first: string, second: string) => string;
}

type LinksFunction = () => Pair[];

export function createReasons(specification: Specification, labels: Labels, links: LinksFunction): Reasons {
  const { moduloSame, chainJoin, moduloDifferent, noChain } = labels;
  const modulus = specification.modulus ?? 0;
  /** The difference written larger minus smaller, so it never turns negative. */
  const difference = (x: string, y: string) => {
    const [first, second] = Number(x) >= Number(y) ? [x, y] : [y, x];
    const numberGap = Number(first) - Number(second);
    return { a: first, b: second, d: numberGap, k: modulus ? numberGap / modulus : 0, n: modulus };
  };
  return {
    kin: (first, second) =>
      modulus
        ? fill(moduloSame, difference(first, second))
        : join(chainOf(links(), first, second) ?? [first, second], chainJoin),
    not: (first, second) =>
      modulus ? fill(moduloDifferent, difference(first, second)) : fill(noChain, { a: first, b: second }),
  };
}

/** Short explanation of one flaw of the grouping. */
export function explainIssue(labels: Labels, why: Reasons, issue: Issue) {
  const { kind, first, second } = issue;
  const { kin, not } = why;
  const { whyGate, whyOverlap, whyEmpty, whySplit, whyMixed } = labels;
  const whenGate = () => fill(whyGate, { x: first });
  const whenOverlap = () => fill(whyOverlap, { x: first });
  const whenSplit = () => fill(whySplit, { a: first, b: second, why: kin(first, second) });
  const whenMixed = () => fill(whyMixed, { a: first, b: second, why: not(first, second) });
  return match(kind)
    .with("gate", whenGate)
    .with("overlap", whenOverlap)
    .with("empty", constant(whyEmpty))
    .with("split", whenSplit)
    .with("mixed", whenMixed)
    .exhaustive();
}

export const kindName = ({ kindGate, kindOverlap, kindEmpty, kindSplit, kindMixed }: Labels, kind: Issue["kind"]) =>
  match(kind)
    .with("gate", constant(kindGate))
    .with("overlap", constant(kindOverlap))
    .with("empty", constant(kindEmpty))
    .with("split", constant(kindSplit))
    .with("mixed", constant(kindMixed))
    .exhaustive();

/** Why a strict placement was refused. */
export function explainPlace(
  labels: Labels,
  why: Reasons,
  id: string,
  error: NonNullable<PlaceError>,
  homeName: string
) {
  const { not, kin } = why;
  const { placeStranger, placeKnown } = labels;
  const whenStranger = ({ other }: WhenStrangerInput) => fill(placeStranger, { x: id, y: other, why: not(id, other) });
  const whenKnown = ({ other }: WhenStrangerInput) =>
    fill(placeKnown, { x: id, y: other, why: kin(id, other), house: homeName });
  return match(error).with({ kind: "stranger" }, whenStranger).with({ kind: "known" }, whenKnown).exhaustive();
}

/** Testimonies that name a villager, as one line, or a note that there are none yet. */
export function testimoniesOf(labels: Labels, list: Indexed[], id: string) {
  const { listJoin, noTestimony } = labels;
  const namesVillager = ({ testimony }: Indexed) => testimony.first === id || testimony.second === id;
  const mine = filter(list, namesVillager);
  const readLine = ({ testimony }: Indexed) => lineOf(labels, testimony);
  return mine.length ? join(map(mine, readLine), listJoin) : noTestimony;
}

interface State {
  readonly isStruck: boolean;
  readonly isClash: boolean;
}

/** Hover note of a testimony on the board. */
export function lineNote(labels: Labels, why: Reasons, testimony: Testimony, state: State) {
  const { first, second, kin } = testimony;
  const { noteStruck, noteClash, noteKin, noteNot } = labels;
  const whenStruck = () => fill(noteStruck, { line: lineOf(labels, testimony) });
  const whenClash = () => fill(noteClash, { a: first, b: second, chain: why.kin(first, second) });
  const otherwiseKinNote = () => fill(kin ? noteKin : noteNot, { a: first, b: second });
  return match(state)
    .with({ isStruck: true }, whenStruck)
    .with({ isClash: true }, whenClash)
    .otherwise(otherwiseKinNote);
}
