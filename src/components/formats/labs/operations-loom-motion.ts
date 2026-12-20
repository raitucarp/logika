import * as THREE from "three";
import { constant, forEach, includes, some } from "lodash-es";
import { match } from "ts-pattern";
import { interpolatePoints, placeHead, tubeAlong } from "./operations-loom-ropes";
import type { GoldRig, LoomRig, ProductOrder, RopeRig } from "./operations-loom-rig";
import type { PostRig } from "./operations-loom-scene";

export type LoomMode = "base" | "converse" | "productRS" | "productSR";

export interface LoomView {
  readonly mode: LoomMode;
  readonly picked: string | null;
}

const DIMENSION = 0.16;
const ease = (current: number, target: number, smoothing: number) => current + (target - current) * smoothing;

const whenFirstThenSecond = () => "rs" as const;
const whenSecondThenFirst = () => "sr" as const;

export const orderOf = (mode: LoomMode): ProductOrder | null =>
  match(mode).with("productRS", whenFirstThenSecond).with("productSR", whenSecondThenFirst).otherwise(constant(null));

/** Gold ropes that count under the current view: the active product's, from the picked post if there is one. */
const liveGold = ({ order, pair }: GoldRig, { mode, picked }: LoomView) =>
  order === orderOf(mode) && (picked === null || pair[0] === picked);

const touches = ({ pair }: RopeRig, picked: string | null) => picked === null || includes(pair, picked);

function ropeOpacity(rope: RopeRig, view: LoomView, rig: LoomRig) {
  const touchedOpacity = touches(rope, view.picked) ? 1 : DIMENSION;
  const whenConverse = () => (rope.kind === "s" ? 0.08 : touchedOpacity);
  const otherwiseUsedByGold = () => {
    const isLiveGoldUsingRope = (gold: GoldRig) => liveGold(gold, view) && includes(gold.uses, rope.key);
    return some(rig.golds, isLiveGoldUsingRope) ? 1 : DIMENSION;
  };
  return match(view.mode)
    .with("base", constant(touchedOpacity))
    .with("converse", whenConverse)
    .otherwise(otherwiseUsedByGold);
}

/** Rebuilds a gold rope's tube when its shape (joined → taut) has moved on enough to be seen. */
function reshape(goldRig: GoldRig, tautness: number) {
  if (Math.abs(tautness - goldRig.built) < 0.012 && !(tautness === 1 && goldRig.built !== 1)) return;
  goldRig.curve = new THREE.CatmullRomCurve3(interpolatePoints(goldRig.joined, goldRig.direct, tautness));
  goldRig.mesh.geometry.dispose();
  goldRig.mesh.geometry = tubeAlong(goldRig.curve);
  goldRig.built = tautness;
}

/**
 * One frame of the loom. Converse: every R head slides back along its rope and turns round.
 * Products: the tied ropes x → y → z appear in gold, then pull taut into a single rope x → z.
 */
export function stepLoom(rig: LoomRig | null, view: LoomView, elapsed: number) {
  if (!rig) return;
  const animateRope = (rope: RopeRig) => {
    const isFlipped = view.mode === "converse" && rope.kind === "r";
    rope.headProgress = ease(rope.headProgress, isFlipped ? 0.05 : 0.95, 0.07);
    placeHead(rope.head, rope.curve, rope.headProgress, isFlipped ? -1 : 1);
    rope.material.opacity = ease(rope.material.opacity, ropeOpacity(rope, view, rig), 0.12);
  };
  forEach(rig.ropes, animateRope);
  const pullGoldTaut = (gold: GoldRig) => {
    const isActive = gold.order === orderOf(view.mode);
    gold.progress = THREE.MathUtils.clamp(gold.progress + (isActive ? 0.011 : -0.04), 0, 1);
    const shape = THREE.MathUtils.smoothstep(gold.progress, 0.35, 0.95);
    if (isActive || gold.progress > 0) reshape(gold, shape);
    const full = THREE.MathUtils.smoothstep(gold.progress, 0, 0.25) * (liveGold(gold, view) ? 1 : DIMENSION);
    gold.material.opacity = isActive ? full : ease(gold.material.opacity, 0, 0.2);
    gold.material.emissiveIntensity = 0.15 + (1 - shape) * 0.35;
    gold.head.visible = gold.material.opacity > 0.04 && shape > 0.9;
    placeHead(gold.head, gold.curve, 0.95, 1);
  };
  forEach(rig.golds, pullGoldTaut);
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
  const glowPostHalo = ({ id, haloMaterial }: PostRig) => {
    const isOn = view.picked === id;
    haloMaterial.color.set(isOn ? 0xe6be5c : 0xffffff);
    haloMaterial.opacity = isOn ? 0.5 + pulse * 0.4 : 0;
  };
  forEach(rig.posts, glowPostHalo);
}
