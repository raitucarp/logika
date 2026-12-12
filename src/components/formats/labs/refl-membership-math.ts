import { flatMap, includes, join, map } from "lodash-es";
import type { ReflSetItem } from "@/data/schema/reflections-lab";
import { pairTex } from "./pairs-math";

/** x ∈ y, read straight from the data: y lists the ids of its members. */
export const isMember = (x: ReflSetItem, y: ReflSetItem) => includes(y.members, x.id);

/** The universe items switched on, kept in universe order. */
export const fenceItems = (universe: ReflSetItem[], ids: string[]) => universe.filter((u) => includes(ids, u.id));

/** E_A = {⟨x, y⟩ ∈ A × A | x ∈ y}: sifted from A × A, so it always exists. */
export const membershipPairs = (fence: ReflSetItem[]) =>
  flatMap(fence, (x) => flatMap(fence, (y) => (isMember(x, y) ? [[x, y] as const] : [])));

export const membershipTex = (name: string, fence: ReflSetItem[]) => {
  const pairs = membershipPairs(fence);
  const body = pairs.length === 0 ? "\\emptyset" : `\\{ ${join(map(pairs, ([x, y]) => pairTex(x.tex, y.tex)), ",\\; ")} \\}`;
  return `${name} = ${body}`;
};
