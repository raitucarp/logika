import * as THREE from "three";
import { includes, without } from "lodash-es";
import type { Flow } from "./flow";
import type { Panels } from "./panels";
import { opposite, verdictOf, type Corner, type Verdict } from "./rules";
import type { SessionState } from "./state";
import { claimVars, fill } from "./text";
import type { Labels } from "./types";

/**
 * Laying and judging. The first panel goes into any corner; the second
 * must go into the opposite corner, so the overlap is a square in the
 * middle and the two bare corners are squares too. A laid panel can be
 * lifted back (a wasted move). Judging compares the overlap (covered twice)
 * with the two bare corners (not covered): they are equal exactly when two
 * panels hold as many tiles as the floor, m² = 2n².
 */
export function createLaying(labels: Labels, state: SessionState, flow: Flow, panels: Panels, at: (c: Corner | null) => THREE.Vector3) {
  const { idle, waste, good, mistake, finish } = flow;
  const { lifted, floatOk, notOpposite, laid, verdictWrong, verdictRight } = labels;
  const corner = (c: Corner) => {
    if (!idle() || flow.step().kind !== "lay") return;
    if (includes(state.placed, c)) {
      state.placed = without(state.placed, c);
      return waste(lifted);
    }
    if (state.placed.length === 0) {
      state.placed = [c];
      return good(at(c), floatOk);
    }
    if (c !== opposite(state.placed[0])) {
      panels.b.bump();
      return mistake(notOpposite, at(c));
    }
    state.placed = [...state.placed, c];
    void finish(fill(laid, claimVars(state.claim)), at(null));
  };

  const verdict = (verdict: Verdict) => {
    if (!idle() || flow.step().kind !== "compare") return;
    const right = verdictOf(state.claim);
    if (verdict !== right) return mistake(fill(verdictWrong[verdict], claimVars(state.claim)), at(null));
    state.isRevealed = true;
    void finish(fill(verdictRight[right], claimVars(state.claim)), at(null), 3.2);
  };

  return { corner, verdict };
}

export type Laying = ReturnType<typeof createLaying>;
