import { every, find, isEmpty } from "lodash-es";
import type { OrderInfo } from "./order";
import { closureChains, compose, diff, isLoop, sameRel, sameSet } from "./rules";
import type { Work } from "./work";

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

export function judge(info: OrderInfo, work: Work): Verdict {
  const { isLoaded, set, rel, isIdDone } = work;
  const { target, spec, isClosure } = info;
  const { rel: want, set: wantSet } = target;
  if (!isLoaded) return { kind: "empty" };
  if (wantSet) {
    if (set === null) return { kind: "wantSet" };
    if (sameSet(set, wantSet)) return { kind: "ok" };
    const d = diff(set, wantSet);
    return { kind: "wrong", ...d, isSwapped: false, hasNotation: false, isIdNeeded: false, chain: null };
  }
  if (set !== null) return { kind: "wantRel" };
  if (sameRel(rel, want ?? [])) return { kind: "ok" };
  const d = diff(rel, want ?? []);
  const { last } = work;
  const isSwapped =
    !!last && last.kind === "sambung" && sameRel(compose(info.spools[last.spool ?? ""]?.rel ?? [], last.before), want ?? []);
  const loopsOnly = (ks: string[]) => !isEmpty(ks) && every(ks, isLoop);
  const base = info.spools[spec.start ?? ""]?.rel ?? [];
  const chains = isClosure ? closureChains(base) : {};
  const first = find(d.miss, (k) => k in chains);
  return {
    kind: "wrong",
    ...d,
    isSwapped,
    hasNotation: isClosure && loopsOnly(d.extra) && isIdDone,
    isIdNeeded: isClosure && loopsOnly(d.miss) && isEmpty(d.extra),
    chain: first ? chains[first] : null,
  };
}
