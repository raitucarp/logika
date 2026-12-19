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
  const { idle, good, toast, finish, sync, mistake } = flow;
  const { floatMiss, parityDone, nextClaim, knownFloor, floorOdd, floatEven, floorEven, panelFirst, knownPanel, panelOdd, panelEven, halveEarly, floatHalve, halved } = labels;
  const claims = () => {
    const step = flow.step();
    return step.kind === "parity" ? step.claims : [];
  };
  const live = () => idle() && flow.step().kind === "parity";

  /** The claim is refuted: on to the next one, or the step is done. */
  const refuted = async (why: string, where: THREE.Vector3) => {
    state.isBusy = true;
    good(where, floatMiss);
    toast(why, "good");
    await tween.wait(2.6);
    if (state.isDone) return;
    if (state.claimIdx + 1 >= claims().length) return finish(parityDone, at(null), 2.6);
    const claim = parseClaim(claims()[state.claimIdx + 1]);
    Object.assign(state, { claimIdx: state.claimIdx + 1, claim, parF: "unknown", parP: "unknown", isBusy: false });
    sync();
    toast(fill(nextClaim, claimVars(claim)), "info");
  };

  const floor = () => {
    if (!live()) return;
    if (state.parF !== "unknown") return toast(fill(knownFloor, claimVars(state.claim)), "info");
    state.parF = parityOf(state.claim.m);
    if (state.parF === "odd") return void refuted(fill(floorOdd, claimVars(state.claim)), at(2));
    good(at(null), floatEven);
    toast(fill(floorEven, { ...claimVars(state.claim), r: state.claim.m / 2 }), "info");
  };

  const panel = () => {
    if (!live()) return;
    if (state.parF === "unknown") return mistake(fill(panelFirst, claimVars(state.claim)), wait());
    if (state.parP !== "unknown") return toast(fill(knownPanel, claimVars(state.claim)), "info");
    state.parP = parityOf(state.claim.n);
    if (state.parP === "odd") return void refuted(fill(panelOdd, { ...claimVars(state.claim), r: state.claim.m / 2 }), wait());
    good(wait(), floatEven);
    toast(fill(panelEven, claimVars(state.claim)), "info");
  };

  const halveIt = () => {
    if (!live()) return;
    if (state.parF !== "even" || state.parP !== "even") return mistake(fill(halveEarly, claimVars(state.claim)), at(null));
    const old = state.claim;
    const claim = halve(old);
    Object.assign(state, { claim, parF: "unknown", parP: "unknown" });
    good(at(null), floatHalve);
    toast(fill(halved, { ...claimVars(claim), m0: old.m, n0: old.n }), "info");
  };

  return { floor, panel, halve: halveIt };
}

export type Pairing = ReturnType<typeof createPairing>;
