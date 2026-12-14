import * as THREE from "three";
import { filter, forEach, includes, map, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbArrow } from "@/data/schema/function-basics-lab";
import { statusOf } from "./fnb-function-math";
import { RIDE, chuteSigOf, rebuildChutes, type ChuteRig } from "./fnb-mill-chutes";
import type { MillRig, SackRig } from "./fnb-mill-scene";

export interface MillView {
  arrows: FnbArrow[];
  /** 0 = sacks wait on the loft; each press of the run button gives a new id and restarts the roll. */
  runId: number;
  picked: string | null;
}

/** Seconds a sack takes down its chute, the delay between sacks, and where a split chute forks. */
const TRAVEL = 1.6;
const STAGGER = 0.45;
const FORK = 0.16;
const GOLD = 0xe6be5c;
const CORAL = 0xf06449;
const TEAL = 0x2bb3a3;

interface SackState {
  sack: SackRig;
  index: number;
  chutes: ChuteRig[];
  /** Progress down the chute: below 0 still waiting, 1 = in the bakul. */
  p: number;
}

const ease = (cur: number, target: number, k: number) => cur + (target - cur) * k;

function stayOnLoft(st: SackState, elapsed: number) {
  const { sack, p } = st;
  sack.g.position.copy(sack.rest);
  sack.g.position.y += Math.sin(elapsed * 2 + st.index) * 0.012;
  sack.g.rotation.set(0, 0, p > 0 ? Math.sin(elapsed * 9) * 0.1 : 0);
}

function rideOne(st: SackState, elapsed: number) {
  const { sack, chutes, p } = st;
  if (p <= 0) return stayOnLoft(st, elapsed);
  const along = THREE.MathUtils.smootherstep(Math.min(1, p / 0.9), 0, 1);
  const drop = THREE.MathUtils.smoothstep(p, 0.9, 1);
  sack.g.position.copy(chutes[0].curve.getPointAt(along)).add(new THREE.Vector3(0, RIDE - drop * 0.42, 0));
  sack.g.rotation.set(along * Math.PI * 2, 0, 0);
}

function stallAtFork(st: SackState, elapsed: number) {
  const { sack, chutes, p } = st;
  if (p <= 0) return stayOnLoft(st, elapsed);
  const k = Math.min(p, FORK) / FORK;
  const point = sack.rest.clone().lerp(chutes[0].curve.getPointAt(0.05), k);
  sack.g.position.copy(point).add(new THREE.Vector3(Math.sin(elapsed * 38) * 0.03 * k, RIDE * k, 0));
  sack.g.rotation.set(0, 0, Math.sin(elapsed * 30) * 0.12 * k);
}

/**
 * One frame of the mill. Each sack with one chute rolls down into its bakul; a sack with no chute
 * rocks on the loft; a sack with two chutes shakes at the fork and the kincir jams.
 */
export function stepMill(rig: MillRig | null, view: MillView, elapsed: number) {
  if (!rig) return;
  if (chuteSigOf(view.arrows) !== rig.chuteSig) rebuildChutes(rig, view.arrows);
  if (view.runId !== rig.run.id) rig.run = { id: view.runId, at: elapsed };
  const since = view.runId > 0 ? elapsed - rig.run.at : -1;
  const states = map(rig.sacks, (sack, index): SackState => ({
    sack,
    index,
    chutes: filter(rig.chutes, { from: sack.id }),
    p: since < 0 ? -1 : (since - index * STAGGER) / TRAVEL,
  }));
  const jammed = some(states, (st) => st.chutes.length > 1 && st.p >= FORK);
  const arrived = uniq(map(filter(states, (st) => st.chutes.length === 1 && st.p >= 1), (st) => st.chutes[0].to));
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5);

  forEach(states, (st) => {
    const status = statusOf(st.chutes.length);
    match(status)
      .with("one", () => rideOne(st, elapsed))
      .with("many", () => stallAtFork(st, elapsed))
      .with("none", () => stayOnLoft(st, elapsed))
      .exhaustive();
    const trouble = status !== "one" && st.p > 0;
    const picked = view.picked === st.sack.id;
    st.sack.haloMat.color.set(trouble ? CORAL : GOLD);
    st.sack.haloMat.opacity = ease(st.sack.haloMat.opacity, trouble || picked ? 0.45 + pulse * 0.4 : 0, 0.2);
    forEach(st.chutes, (c) => {
      c.mat.emissive.set(trouble ? CORAL : picked ? GOLD : 0x000000);
      c.mat.emissiveIntensity = trouble ? 0.35 + pulse * 0.3 : 0.35;
    });
  });
  forEach(rig.baskets, (b) => {
    b.haloMat.color.set(TEAL);
    b.haloMat.opacity = ease(b.haloMat.opacity, includes(arrived, b.id) ? 0.6 : 0, 0.12);
  });
  rig.wheelSpeed = ease(rig.wheelSpeed, jammed ? 0 : since >= 0 ? 1.1 : 0.5, jammed ? 0.25 : 0.04);
  rig.wheel.rotation.z -= rig.wheelSpeed * 0.016;
  if (jammed) rig.wheel.rotation.z += Math.sin(elapsed * 42) * 0.004;
}
