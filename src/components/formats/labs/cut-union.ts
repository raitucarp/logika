import { filter, includes, map, sortBy } from "lodash-es";
import type { CutLevel, CutUnionWords } from "@/data/schema/cuts-lab";
import { frac, int, sub } from "./cut-frac";
import { approxReal, fromValue, rat, type Real } from "./cut-real";
import { below, between, nearTop } from "./cut-set";
import { coveringStep, highest, judgeBeta } from "./cut-ops";

export type UnionMode = "finite" | "endless";

/** A flood drawn on the bench: its level and its plain name. */
export interface Flood {
  readonly id: string;
  readonly level: Real;
}

/** The floods of the chosen mode, lowest first. */
export function floodsOf(words: CutUnionWords, mode: UnionMode, chosen: string[]): Flood[] {
  if (mode === "endless") return map(words.endless.steps, ({ p, q }, i) => ({ id: `step-${i}`, level: rat(frac(p, q)) }));
  const picked: CutLevel[] = filter(words.floods, ({ id }) => includes(chosen, id));
  return sortBy(map(picked, ({ id, value }) => ({ id, level: fromValue(value) })), ({ level }) => approxReal(level));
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
  const isEndless = mode === "endless";
  const secondStep = words.endless.steps[1];
  const endlessMark = secondStep ? frac(secondStep.p, secondStep.q) : int(0);
  const q = isEndless ? endlessMark : nearTop(below(top)[0]);
  const cover = q && isEndless ? coveringStep(q, words.endless.steps) : null;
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
