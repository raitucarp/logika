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
  | { kind: "ok" }
  | { kind: "empty" }
  | { kind: "wantSet" }
  | { kind: "wantRel" }
  | {
      kind: "wrong";
      miss: string[];
      extra: string[];
      /** The splice (R | S) was wanted the other way round. */
      swapped: boolean;
      /** Id loops added to an R⁺ order. */
      notation: boolean;
      /** Only the Id loops of R* are missing. */
      needId: boolean;
      /** Closure: the chain behind the first missing pair. */
      chain: string[] | null;
    };

export function judge(info: OrderInfo, w: Work): Verdict {
  const { rel: want, set: wantSet } = info.target;
  if (!w.loaded) return { kind: "empty" };
  if (wantSet) {
    if (w.set === null) return { kind: "wantSet" };
    if (sameSet(w.set, wantSet)) return { kind: "ok" };
    const d = diff(w.set, wantSet);
    return { kind: "wrong", ...d, swapped: false, notation: false, needId: false, chain: null };
  }
  if (w.set !== null) return { kind: "wantRel" };
  if (sameRel(w.rel, want ?? [])) return { kind: "ok" };
  const d = diff(w.rel, want ?? []);
  const last = w.last;
  const swapped =
    !!last && last.kind === "sambung" && sameRel(compose(info.spools[last.spool ?? ""]?.rel ?? [], last.before), want ?? []);
  const loopsOnly = (ks: string[]) => !isEmpty(ks) && every(ks, isLoop);
  const base = info.spools[info.spec.start ?? ""]?.rel ?? [];
  const chains = info.closure ? closureChains(base) : {};
  const first = find(d.miss, (k) => k in chains);
  return {
    kind: "wrong",
    ...d,
    swapped,
    notation: info.closure && loopsOnly(d.extra) && w.idDone,
    needId: info.closure && loopsOnly(d.miss) && isEmpty(d.extra),
    chain: first ? chains[first] : null,
  };
}
