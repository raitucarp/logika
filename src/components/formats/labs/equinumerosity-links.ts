import { filter, flatMap, map, some, take, uniqBy } from "lodash-es";
import type { EquinumerosityLink } from "@/data/schema/equinumerosity-lab";

/** What the bench sees in a set of links from the left row to the right row, never counting either row. */
export interface MatchReport {
  /** Left members with no link yet. */
  readonly missing: string[];
  /** Left members with two or more links. */
  readonly doubled: string[];
  /** Right members reached from two or more left members, with the first two of them. */
  readonly shared: { to: string; from: string; from2: string }[];
  /** Right members nobody reaches. */
  readonly idle: string[];
  readonly isFunction: boolean;
  readonly isInjective: boolean;
  readonly isSurjective: boolean;
  readonly isBijective: boolean;
}

export const sources = (links: EquinumerosityLink[], to: string) => map(filter(links, { to }), "from");

export const targets = (links: EquinumerosityLink[], from: string) => map(filter(links, { from }), "to");

const readX = (x: string) => x;

/** Judges links between `left` and `right` (by id): function, injective, surjective, bijective. */
export function judgeLinks(left: string[], right: string[], links: EquinumerosityLink[]): MatchReport {
  const isLeftUnlinked = (leftMember: string) => targets(links, leftMember).length === 0;
  const missing = filter(left, isLeftUnlinked);
  const isLengthAboveOne = (leftMember: string) => targets(links, leftMember).length > 1;
  const doubled = filter(left, isLengthAboveOne);
  const findSharedTarget = (rightMember: string) => {
    const from = uniqBy(sources(links, rightMember), readX);
    return from.length > 1 ? [{ to: rightMember, from: from[0], from2: from[1] }] : [];
  };
  const shared = flatMap(right, findSharedTarget);
  const isRightUnreached = (rightMember: string) => sources(links, rightMember).length === 0;
  const idle = filter(right, isRightUnreached);
  const isFunction = missing.length === 0 && doubled.length === 0;
  const isInjective = isFunction && shared.length === 0;
  const isSurjective = isFunction && idle.length === 0;
  return {
    missing,
    doubled,
    shared,
    idle,
    isFunction,
    isInjective,
    isSurjective,
    isBijective: isInjective && isSurjective,
  };
}

/** Adds the link a → b, or takes it away if it is already laid. */
export const toggleLink = (links: EquinumerosityLink[], from: string, to: string) => {
  const isOtherLink = (link: EquinumerosityLink) => !(link.from === from && link.to === to);
  return some(links, { from, to }) ? filter(links, isOtherLink) : [...links, { from, to }];
};

/** Inaq Sinah's way: one plate by each diner, in order, until diners or plates run out. */
export const layInOrder = (left: string[], right: string[]): EquinumerosityLink[] => {
  const pairInOrder = (from: string, index: number) => ({ from, to: right[index] });
  return map(take(left, Math.min(left.length, right.length)), pairInOrder);
};
