import * as THREE from "three";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { halve, parityOf, parseClaim, type Corner } from "./rules";
import type { SessionState } from "./state";
import { claimVariables, fill } from "./text";
import type { Labels } from "./types";

type AtFunction = (targetCorner: Corner | null) => THREE.Vector3;

type WaitFunction = () => THREE.Vector3;

/**
 * The pairing. If m² = 2n², the floor's tiles split into pairs, so m² is
 * even, so m is even (an odd side leaves one tile over). Then m = 2r and
 * the floor is four squares of r × r; two of them hold as many tiles as one
 * panel (2r² = n²), so the panel's tiles split into pairs too, so n is even.
 * Both even: the claim halves to the same fraction, (m/2)/(n/2), which a
 * fraction in lowest terms cannot do. Checking the panel first proves
 * nothing (2n² is even whatever n is), so the floor goes first.
 */
export function createPairing(
  labels: Labels,
  state: SessionState,
  flow: Flow,
  tween: Tweener,
  at: AtFunction,
  wait: WaitFunction
) {
  const { idle, good, toast, finish, synchronize, mistake } = flow;
  const {
    floatMiss,
    parityDone,
    nextClaim,
    knownFloor,
    floorOdd,
    floatEven,
    floorEven,
    panelFirst,
    knownPanel,
    panelOdd,
    panelEven,
    halveEarly,
    floatHalve,
    halved,
  } = labels;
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
    if (state.claimIndex + 1 >= claims().length) return finish(parityDone, at(null), 2.6);
    const claim = parseClaim(claims()[state.claimIndex + 1]);
    Object.assign(state, {
      claimIndex: state.claimIndex + 1,
      claim,
      floorParity: "unknown",
      panelParity: "unknown",
      isBusy: false,
    });
    synchronize();
    toast(fill(nextClaim, claimVariables(claim)), "info");
  };

  const floor = () => {
    if (!live()) return;
    if (state.floorParity !== "unknown") return toast(fill(knownFloor, claimVariables(state.claim)), "info");
    state.floorParity = parityOf(state.claim.floorSide);
    if (state.floorParity === "odd") return void refuted(fill(floorOdd, claimVariables(state.claim)), at(2));
    good(at(null), floatEven);
    toast(fill(floorEven, { ...claimVariables(state.claim), r: state.claim.floorSide / 2 }), "info");
  };

  const panel = () => {
    if (!live()) return;
    if (state.floorParity === "unknown") return mistake(fill(panelFirst, claimVariables(state.claim)), wait());
    if (state.panelParity !== "unknown") return toast(fill(knownPanel, claimVariables(state.claim)), "info");
    state.panelParity = parityOf(state.claim.panelSide);
    if (state.panelParity === "odd")
      return void refuted(fill(panelOdd, { ...claimVariables(state.claim), r: state.claim.floorSide / 2 }), wait());
    good(wait(), floatEven);
    toast(fill(panelEven, claimVariables(state.claim)), "info");
  };

  const halveIt = () => {
    if (!live()) return;
    if (state.floorParity !== "even" || state.panelParity !== "even")
      return mistake(fill(halveEarly, claimVariables(state.claim)), at(null));
    const old = state.claim;
    const claim = halve(old);
    Object.assign(state, { claim, floorParity: "unknown", panelParity: "unknown" });
    good(at(null), floatHalve);
    toast(fill(halved, { ...claimVariables(claim), m0: old.floorSide, n0: old.panelSide }), "info");
  };

  return { floor, panel, halve: halveIt };
}

export type Pairing = ReturnType<typeof createPairing>;
