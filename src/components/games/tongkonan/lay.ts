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
  const corner = (c: Corner) => {
    if (!flow.idle() || flow.step().kind !== "lay") return;
    if (includes(state.placed, c)) {
      state.placed = without(state.placed, c);
      return flow.waste(labels.lifted);
    }
    if (state.placed.length === 0) {
      state.placed = [c];
      return flow.good(at(c), labels.floatOk);
    }
    if (c !== opposite(state.placed[0])) {
      panels.b.bump();
      return flow.mistake(labels.notOpposite, at(c));
    }
    state.placed = [...state.placed, c];
    void flow.finish(fill(labels.laid, claimVars(state.claim)), at(null));
  };

  const verdict = (v: Verdict) => {
    if (!flow.idle() || flow.step().kind !== "compare") return;
    const right = verdictOf(state.claim);
    if (v !== right) return flow.mistake(fill(labels.verdictWrong[v], claimVars(state.claim)), at(null));
    state.revealed = true;
    void flow.finish(fill(labels.verdictRight[right], claimVars(state.claim)), at(null), 3.2);
  };

  return { corner, verdict };
}

export type Laying = ReturnType<typeof createLaying>;
