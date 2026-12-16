import { filter, includes, map, sortBy } from "lodash-es";
import type { CutLevel, CutUnionWords } from "@/data/schema/cuts-lab";
import { frac, int, sub } from "./cut-frac";
import { approxReal, fromValue, rat, type Real } from "./cut-real";
import { below, between, nearTop } from "./cut-set";
import { coveringStep, highest, judgeBeta } from "./cut-ops";

export type UnionMode = "finite" | "endless";

/** A flood drawn on the bench: its level and its plain name. */
export interface Flood {
  id: string;
  level: Real;
}

/** The floods of the chosen mode, lowest first. */
export function floodsOf(words: CutUnionWords, mode: UnionMode, chosen: string[]): Flood[] {
  if (mode === "endless") return map(words.endless.steps, (s, i) => ({ id: `step-${i}`, level: rat(frac(s.p, s.q)) }));
  const picked: CutLevel[] = filter(words.floods, (f) => includes(chosen, f.id));
  return sortBy(map(picked, (f) => ({ id: f.id, level: fromValue(f.value) })), (f) => approxReal(f.level));
}

/**
 * Everything the bench shows for a set S of floods: λ = ⋃S, the witnesses of the proof that λ is a cut, and the
 * verdict on a proposed upper bound β. Null when S is empty (then ⋃S = ∅ is no cut).
 */
export function unionView(words: CutUnionWords, mode: UnionMode, floods: Flood[], beta: Real | null) {
  const levels = map(floods, "level");
  const top = highest(levels);
  if (!top) return null;
  const lambda = mode === "endless" ? fromValue(words.endless.limit) : top;
  /** The sample flood α holding the sample mark q: the highest one, or in the endless run the second step. */
  const endless = mode === "endless";
  const q = endless ? (words.endless.steps[1] ? frac(words.endless.steps[1].p, words.endless.steps[1].q) : int(0)) : nearTop(below(top)[0]);
  const cover = q && endless ? coveringStep(q, words.endless.steps) : null;
  const alpha = cover ? rat(frac(cover.a.p, cover.a.q)) : top;
  return {
    lambda,
    alpha,
    member: q,
    outside: frac(words.bound.p, words.bound.q),
    p: q ? sub(q, int(1)) : null,
    q,
    bigger: q ? between(rat(q), alpha) : null,
    beta: beta ? judgeBeta(beta, levels, lambda) : null,
  };
}
