import { flatMap, includes, join, map } from "lodash-es";
import type { ReflexiveSetItem } from "@/data/schema/reflections-lab";
import { pairTex } from "./pairs-math";

/** x ∈ y, read straight from the data: y lists the ids of its members. */
export const isMember = ({ id }: ReflexiveSetItem, { members }: ReflexiveSetItem) => includes(members, id);

/** The universe items switched on, kept in universe order. */
export const fenceItems = (universe: ReflexiveSetItem[], ids: string[]) => {
  const isInIds = ({ id }: ReflexiveSetItem) => includes(ids, id);
  return universe.filter(isInIds);
};

/** E_A = {⟨x, y⟩ ∈ A × A | x ∈ y}: sifted from A × A, so it always exists. */
export const membershipPairs = (fence: ReflexiveSetItem[]) => {
  const createMembershipPair = (x: ReflexiveSetItem) => {
    const pairIfMember = (y: ReflexiveSetItem) => (isMember(x, y) ? [[x, y] as const] : []);
    return flatMap(fence, pairIfMember);
  };
  return flatMap(fence, createMembershipPair);
};

export const membershipTex = (name: string, fence: ReflexiveSetItem[]) => {
  const pairs = membershipPairs(fence);
  const writePairTex = ([x, y]: readonly [ReflexiveSetItem, ReflexiveSetItem]) => pairTex(x.tex, y.tex);
  const body = pairs.length === 0 ? "\\emptyset" : `\\{ ${join(map(pairs, writePairTex), ",\\; ")} \\}`;
  return `${name} = ${body}`;
};
