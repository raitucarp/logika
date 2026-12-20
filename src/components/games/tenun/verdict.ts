import { every, find, isEmpty } from "lodash-es";
import type { OrderInformation } from "./order";
import { closureChains, compose, otherDifference, isLoop, sameRelation, sameSet } from "./rules";
import type { Work } from "./work-types";

/**
 * Checks a delivered product against the order card and names the concept
 * behind a mismatch: a set where threads were wanted (or the reverse), the
 * splice taken in the wrong order, Id loops in R⁺ (the notation trap), the
 * missing zero-step loops of R*, or a chain not spliced yet.
 */

export type Verdict =
  | { readonly kind: "ok" }
  | { readonly kind: "empty" }
  | { readonly kind: "wantSet" }
  | { readonly kind: "wantRel" }
  | {
      readonly kind: "wrong";
      readonly miss: string[];
      readonly extra: string[];
      /** The splice (R | S) was wanted the other way round. */
      readonly isSwapped: boolean;
      /** Id loops added to an R⁺ order. */
      readonly hasNotation: boolean;
      /** Only the Id loops of R* are missing. */
      readonly isIdNeeded: boolean;
      /** Closure: the chain behind the first missing pair. */
      readonly chain: string[] | null;
    };

export function judge(information: OrderInformation, work: Work): Verdict {
  const { isLoaded, set, relation, isIdDone } = work;
  const { target, specification, isClosure } = information;
  const { relation: want, set: wantSet } = target;
  if (!isLoaded) return { kind: "empty" };
  if (wantSet) {
    if (set === null) return { kind: "wantSet" };
    if (sameSet(set, wantSet)) return { kind: "ok" };
    const setDifference = otherDifference(set, wantSet);
    return { kind: "wrong", ...setDifference, isSwapped: false, hasNotation: false, isIdNeeded: false, chain: null };
  }
  if (set !== null) return { kind: "wantRel" };
  if (sameRelation(relation, want ?? [])) return { kind: "ok" };
  const relationDifference = otherDifference(relation, want ?? []);
  const { last } = work;
  const isSwapped =
    !!last &&
    last.kind === "sambung" &&
    sameRelation(compose(information.spools[last.spool ?? ""]?.relation ?? [], last.before), want ?? []);
  const loopsOnly = (indices: string[]) => !isEmpty(indices) && every(indices, isLoop);
  const base = information.spools[specification.start ?? ""]?.relation ?? [];
  const chains = isClosure ? closureChains(base) : {};
  const hasChain = (pairKey: string) => pairKey in chains;
  const first = find(relationDifference.miss, hasChain);
  return {
    kind: "wrong",
    ...relationDifference,
    isSwapped,
    hasNotation: isClosure && loopsOnly(relationDifference.extra) && isIdDone,
    isIdNeeded: isClosure && loopsOnly(relationDifference.miss) && isEmpty(relationDifference.extra),
    chain: first ? chains[first] : null,
  };
}
