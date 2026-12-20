import { constant, find, groupBy, map, range, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import { idOf, integerOf, isInteger, member, subId } from "./sets";
import type { RuleKey, SetKind } from "./types";
import { least, number, pair, sub } from "./rulebook-helpers";

interface IsBoatLostInput {
  to: string | null;
}

const negateInteger = (integer: number) => -integer;
const halveInteger = (integer: number) => Math.floor(integer / 2);
const doubleInteger = (integer: number) => 2 * integer;
const quadrupleInteger = (integer: number) => 4 * integer;
const toOddInteger = (integer: number) => 2 * integer + 1;
const addOne = (integer: number) => integer + 1;
const subtractOne = (integer: number) => integer - 1;
const addPairMembers = (first: number, second: number) => idOf(first + second);
const multiplyPairMembers = (first: number, second: number) => idOf(first * second);
const multiplyPrimePowers = (first: number, second: number) => idOf(2 ** first * 3 ** second);
const subtractPairMembers = (first: number, second: number) => idOf(first - second);
const toAbsolutePlusOne = (integer: number) => Math.abs(integer) + 1;
const toZigzagPositive = (integer: number) => (integer > 0 ? 2 * integer : 3 - 2 * integer);
const countMembers = (members: number[]) => idOf(members.length);
const raiseTwoToMember = (member: number) => 2 ** member;
const encodeMembersAsBinary = (members: number[]) => idOf(sumBy(members, raiseTwoToMember));

export function apply(rule: RuleKey, id: string): string | null {
  const whenNegated = () => number(negateInteger)(id);
  const whenHalf = () => number(halveInteger)(id);
  const whenDouble = () => number(doubleInteger)(id);
  const whenQuad = () => number(quadrupleInteger)(id);
  const whenOdd = () => number(toOddInteger)(id);
  const whenSuccessor = () => number(addOne)(id);
  const whenPredecessor = () => number(subtractOne)(id);
  const whenPairWithZero = () => (isInteger(id) ? `${integerOf(id)},0` : null);
  const whenPredecessorPair = () => (isInteger(id) ? `${integerOf(id) - 1},1` : null);
  const whenPairHalf = () => (isInteger(id) ? `${Math.floor(integerOf(id) / 2)},0` : null);
  const whenSum = () => pair(addPairMembers)(id);
  const whenProduct = () => pair(multiplyPairMembers)(id);
  const whenPrimePowers = () => pair(multiplyPrimePowers)(id);
  const whenDifference = () => pair(subtractPairMembers)(id);
  const whenAbsolute = () => number(Math.abs)(id);
  const whenAbsolutePlusOne = () => number(toAbsolutePlusOne)(id);
  const whenZigzagPositive = () => number(toZigzagPositive)(id);
  const whenZPair = () => {
    const isIntegerCandidate = () => isInteger(id);
    const whenIntegerCandidate = () => (integerOf(id) >= 0 ? `${integerOf(id)},0` : `0,${-integerOf(id)}`);
    return match(id).when(isIntegerCandidate, whenIntegerCandidate).otherwise(constant(null));
  };
  const whenZPairBad = () => (isInteger(id) ? `${Math.abs(integerOf(id))},0` : null);
  const whenSingle = () => (isInteger(id) ? subId([integerOf(id)]) : null);
  const whenCard = () => sub(countMembers)(id);
  const whenLeast = () => {
    const smallest = least(id);
    return smallest === null ? null : idOf(smallest);
  };
  const whenBin = () => sub(encodeMembersAsBinary)(id);
  return match(rule)
    .with("id", constant(id))
    .with("neg", whenNegated)
    .with("half", whenHalf)
    .with("double", whenDouble)
    .with("quad", whenQuad)
    .with("odd", whenOdd)
    .with("succ", whenSuccessor)
    .with("pred", whenPredecessor)
    .with("pairN0", whenPairWithZero)
    .with("pairPred", whenPredecessorPair)
    .with("pairHalf", whenPairHalf)
    .with("sum", whenSum)
    .with("prod", whenProduct)
    .with("pow23", whenPrimePowers)
    .with("diff", whenDifference)
    .with("abs", whenAbsolute)
    .with("abs1", whenAbsolutePlusOne)
    .with("zigPos", whenZigzagPositive)
    .with("zPair", whenZPair)
    .with("zPairBad", whenZPairBad)
    .with("single", whenSingle)
    .with("empty", constant("{}"))
    .with("card", whenCard)
    .with("least", whenLeast)
    .with("bin", whenBin)
    .exhaustive();
}

/** One drawn boat sailed by a rule: its berth, or null when the rule finds it none. */
export interface Voyage {
  readonly from: string;
  readonly to: string | null;
}

export interface Sailing {
  readonly voyages: Voyage[];
  /** Boats with no berth on the other island. */
  readonly lost: string[];
  /** Berths that two or more boats were sent to, with the boats. */
  readonly clashes: { readonly to: string; readonly from: string[] }[];
}

const isBoatLost = ({ to }: IsBoatLostInput) => to === null;
const hasBerth = ({ to }: IsBoatLostInput) => to !== null;

/** Sail every drawn boat by a rule into the berths of `kind`. */
export function sail(rule: RuleKey, boats: string[], kind: SetKind): Sailing {
  const createVoyage = (from: string) => {
    const to = apply(rule, from);
    return { from, to: to !== null && member(kind, to) ? to : null };
  };
  const voyages = map(boats, createVoyage);
  const lost = map(voyages.filter(isBoatLost), "from");
  const groups = groupBy(voyages.filter(hasBerth), "to");
  const isLengthAboveOne = (to: string) => groups[to].length > 1;
  const createClash = (to: string) => ({ to, from: map(groups[to], "from") });
  const clashes = map(Object.keys(groups).filter(isLengthAboveOne), createClash);
  return { voyages, lost, clashes };
}

/**
 * The boat of a numeric fleet of `kind` that a rule sends to `to`. The rules
 * used with it (2n, 2n + 1) never send a boat to a smaller number, so a search
 * among −|to| − 2 … |to| + 2 is exact.
 */
export function preimage(rule: RuleKey, to: string, kind: SetKind): string | null {
  const searchLimit = Math.abs(integerOf(to)) + 2;
  const isSentToTarget = (x: string) => member(kind, x) && apply(rule, x) === to;
  const hit = find(map(range(-searchLimit, searchLimit + 1), idOf), isSentToTarget);
  return hit ?? null;
}
