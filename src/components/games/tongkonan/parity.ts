import * as THREE from "three";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { halve, parityOf, parseClaim, type Corner } from "./rules";
import type { SessionState } from "./state";
import { claimVars, fill } from "./text";
import type { Labels } from "./types";

/**
 * The pairing. If m² = 2n², the floor's tiles split into pairs, so m² is
 * even, so m is even (an odd side leaves one tile over). Then m = 2r and
 * the floor is four squares of r × r; two of them hold as many tiles as one
 * panel (2r² = n²), so the panel's tiles split into pairs too, so n is even.
 * Both even: the claim halves to the same fraction, (m/2)/(n/2), which a
 * fraction in lowest terms cannot do. Checking the panel first proves
 * nothing (2n² is even whatever n is), so the floor goes first.
 */
export function createPairing(labels: Labels, state: SessionState, flow: Flow, tween: Tweener, at: (c: Corner | null) => THREE.Vector3, wait: () => THREE.Vector3) {
  const claims = () => {
    const s = flow.step();
    return s.kind === "parity" ? s.claims : [];
  };
  const live = () => flow.idle() && flow.step().kind === "parity";

  /** The claim is refuted: on to the next one, or the step is done. */
  const refuted = async (why: string, where: THREE.Vector3) => {
    state.busy = true;
    flow.good(where, labels.floatMiss);
    flow.toast(why, "good");
    await tween.wait(2.6);
    if (state.done) return;
    if (state.claimIdx + 1 >= claims().length) return flow.finish(labels.parityDone, at(null), 2.6);
    const claim = parseClaim(claims()[state.claimIdx + 1]);
    Object.assign(state, { claimIdx: state.claimIdx + 1, claim, parF: "unknown", parP: "unknown", busy: false });
    flow.sync();
    flow.toast(fill(labels.nextClaim, claimVars(claim)), "info");
  };

  const floor = () => {
    if (!live()) return;
    if (state.parF !== "unknown") return flow.toast(fill(labels.knownFloor, claimVars(state.claim)), "info");
    state.parF = parityOf(state.claim.m);
    if (state.parF === "odd") return void refuted(fill(labels.floorOdd, claimVars(state.claim)), at(2));
    flow.good(at(null), labels.floatEven);
    flow.toast(fill(labels.floorEven, { ...claimVars(state.claim), r: state.claim.m / 2 }), "info");
  };

  const panel = () => {
    if (!live()) return;
    if (state.parF === "unknown") return flow.mistake(fill(labels.panelFirst, claimVars(state.claim)), wait());
    if (state.parP !== "unknown") return flow.toast(fill(labels.knownPanel, claimVars(state.claim)), "info");
    state.parP = parityOf(state.claim.n);
    if (state.parP === "odd") return void refuted(fill(labels.panelOdd, { ...claimVars(state.claim), r: state.claim.m / 2 }), wait());
    flow.good(wait(), labels.floatEven);
    flow.toast(fill(labels.panelEven, claimVars(state.claim)), "info");
  };

  const halveIt = () => {
    if (!live()) return;
    if (state.parF !== "even" || state.parP !== "even") return flow.mistake(fill(labels.halveEarly, claimVars(state.claim)), at(null));
    const old = state.claim;
    const claim = halve(old);
    Object.assign(state, { claim, parF: "unknown", parP: "unknown" });
    flow.good(at(null), labels.floatHalve);
    flow.toast(fill(labels.halved, { ...claimVars(claim), m0: old.m, n0: old.n }), "info");
  };

  return { floor, panel, halve: halveIt };
}

export type Pairing = ReturnType<typeof createPairing>;
