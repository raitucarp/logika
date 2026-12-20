import * as THREE from "three";
import { filter, forEach, includes, map, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionBasicsArrow } from "@/data/schema/function-basics-lab";
import { statusOf } from "./function-basics-function-math";
import { RIDE, chuteSignatureOf, rebuildChutes, type ChuteRig } from "./function-basics-mill-chutes";
import type { MillRig, SackRig, BasketRig } from "./function-basics-mill-scene";

export interface MillView {
  readonly arrows: FunctionBasicsArrow[];
  /** 0 = sacks wait on the loft; each press of the run button gives a new id and restarts the roll. */
  readonly runId: number;
  readonly picked: string | null;
}

/** Seconds a sack takes down its chute, the delay between sacks, and where a split chute forks. */
const TRAVEL = 1.6;
const STAGGER = 0.45;
const FORK = 0.16;
const GOLD = 0xe6be5c;
const CORAL = 0xf06449;
const TEAL = 0x2bb3a3;

interface SackState {
  readonly sack: SackRig;
  readonly index: number;
  readonly chutes: ChuteRig[];
  /** Progress down the chute: below 0 still waiting, 1 = in the bakul. */
  readonly progress: number;
}

const ease = (current: number, target: number, rate: number) => current + (target - current) * rate;

function stayOnLoft(state: SackState, elapsed: number) {
  const { sack, progress } = state;
  sack.group.position.copy(sack.rest);
  sack.group.position.y += Math.sin(elapsed * 2 + state.index) * 0.012;
  sack.group.rotation.set(0, 0, progress > 0 ? Math.sin(elapsed * 9) * 0.1 : 0);
}

function rideOne(state: SackState, elapsed: number) {
  const { sack, chutes, progress } = state;
  if (progress <= 0) return stayOnLoft(state, elapsed);
  const along = THREE.MathUtils.smootherstep(Math.min(1, progress / 0.9), 0, 1);
  const drop = THREE.MathUtils.smoothstep(progress, 0.9, 1);
  sack.group.position.copy(chutes[0].curve.getPointAt(along)).add(new THREE.Vector3(0, RIDE - drop * 0.42, 0));
  sack.group.rotation.set(along * Math.PI * 2, 0, 0);
}

function stallAtFork(state: SackState, elapsed: number) {
  const { sack, chutes, progress } = state;
  if (progress <= 0) return stayOnLoft(state, elapsed);
  const forkProgress = Math.min(progress, FORK) / FORK;
  const point = sack.rest.clone().lerp(chutes[0].curve.getPointAt(0.05), forkProgress);
  sack.group.position
    .copy(point)
    .add(new THREE.Vector3(Math.sin(elapsed * 38) * 0.03 * forkProgress, RIDE * forkProgress, 0));
  sack.group.rotation.set(0, 0, Math.sin(elapsed * 30) * 0.12 * forkProgress);
}

const isLengthAboveOneAndProgressAboveFork = ({ chutes, progress }: SackState) => chutes.length > 1 && progress >= FORK;
const isLengthOfOneAndProgressAboveOne = ({ chutes, progress }: SackState) => chutes.length === 1 && progress >= 1;
const readArrivalBasket = ({ chutes }: SackState) => chutes[0].to;

/**
 * One frame of the mill. Each sack with one chute rolls down into its bakul; a sack with no chute
 * rocks on the loft; a sack with two chutes shakes at the fork and the kincir jams.
 */
export function stepMill(rig: MillRig | null, view: MillView, elapsed: number) {
  if (!rig) return;
  if (chuteSignatureOf(view.arrows) !== rig.chuteSignature) rebuildChutes(rig, view.arrows);
  if (view.runId !== rig.run.id) rig.run = { id: view.runId, at: elapsed };
  const since = view.runId > 0 ? elapsed - rig.run.at : -1;
  const createState = (sack: SackRig, index: number): SackState => ({
    sack,
    index,
    chutes: filter(rig.chutes, { from: sack.id }),
    progress: since < 0 ? -1 : (since - index * STAGGER) / TRAVEL,
  });
  const states = map(rig.sacks, createState);
  const isJammed = some(states, isLengthAboveOneAndProgressAboveFork);
  const arrived = uniq(map(filter(states, isLengthOfOneAndProgressAboveOne), readArrivalBasket));
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5);
  const animateSack = (state: SackState) => {
    const status = statusOf(state.chutes.length);
    const whenOne = () => rideOne(state, elapsed);
    const whenMany = () => stallAtFork(state, elapsed);
    const whenNone = () => stayOnLoft(state, elapsed);
    match(status).with("one", whenOne).with("many", whenMany).with("none", whenNone).exhaustive();
    const isInTrouble = status !== "one" && state.progress > 0;
    const isPicked = view.picked === state.sack.id;
    state.sack.haloMaterial.color.set(isInTrouble ? CORAL : GOLD);
    state.sack.haloMaterial.opacity = ease(
      state.sack.haloMaterial.opacity,
      isInTrouble || isPicked ? 0.45 + pulse * 0.4 : 0,
      0.2
    );
    const restingGlow = isPicked ? GOLD : 0x000000;
    const tintChute = ({ material }: ChuteRig) => {
      material.emissive.set(isInTrouble ? CORAL : restingGlow);
      material.emissiveIntensity = isInTrouble ? 0.35 + pulse * 0.3 : 0.35;
    };
    forEach(state.chutes, tintChute);
  };

  forEach(states, animateSack);
  const glowBasketHalo = ({ haloMaterial, id }: BasketRig) => {
    haloMaterial.color.set(TEAL);
    haloMaterial.opacity = ease(haloMaterial.opacity, includes(arrived, id) ? 0.6 : 0, 0.12);
  };
  forEach(rig.baskets, glowBasketHalo);
  const freeSpeed = since >= 0 ? 1.1 : 0.5;
  rig.wheelSpeed = ease(rig.wheelSpeed, isJammed ? 0 : freeSpeed, isJammed ? 0.25 : 0.04);
  rig.wheel.rotation.z -= rig.wheelSpeed * 0.016;
  if (isJammed) rig.wheel.rotation.z += Math.sin(elapsed * 42) * 0.004;
}
