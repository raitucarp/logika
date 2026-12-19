import * as THREE from "three";
import { forEach, includes, some } from "lodash-es";
import { match } from "ts-pattern";
import { lerpPoints, placeHead, tubeAlong } from "./ops-loom-ropes";
import type { GoldRig, LoomRig, ProductOrder, RopeRig } from "./ops-loom-rig";

export type LoomMode = "base" | "converse" | "productRS" | "productSR";

export interface LoomView {
  readonly mode: LoomMode;
  readonly picked: string | null;
}

const DIM = 0.16;
const ease = (cur: number, target: number, k: number) => cur + (target - cur) * k;

export const orderOf = (mode: LoomMode): ProductOrder | null =>
  match(mode)
    .with("productRS", () => "rs" as const)
    .with("productSR", () => "sr" as const)
    .otherwise(() => null);

/** Gold ropes that count under the current view: the active product's, from the picked post if there is one. */
const liveGold = ({ order, pair }: GoldRig, { mode, picked }: LoomView) => order === orderOf(mode) && (picked === null || pair[0] === picked);

const touches = ({ pair }: RopeRig, picked: string | null) => picked === null || includes(pair, picked);

function ropeOpacity(rope: RopeRig, view: LoomView, rig: LoomRig) {
  const touchedOpacity = touches(rope, view.picked) ? 1 : DIM;
  return match(view.mode)
    .with("base", () => touchedOpacity)
    .with("converse", () => (rope.kind === "s" ? 0.08 : touchedOpacity))
    .otherwise(() => (some(rig.golds, (g) => liveGold(g, view) && includes(g.uses, rope.key)) ? 1 : DIM));
}

/** Rebuilds a gold rope's tube when its shape (joined → taut) has moved on enough to be seen. */
function reshape(g: GoldRig, k: number) {
  if (Math.abs(k - g.built) < 0.012 && !(k === 1 && g.built !== 1)) return;
  g.curve = new THREE.CatmullRomCurve3(lerpPoints(g.joined, g.direct, k));
  g.mesh.geometry.dispose();
  g.mesh.geometry = tubeAlong(g.curve);
  g.built = k;
}

/**
 * One frame of the loom. Converse: every R head slides back along its rope and turns round.
 * Products: the tied ropes x → y → z appear in gold, then pull taut into a single rope x → z.
 */
export function stepLoom(rig: LoomRig | null, view: LoomView, elapsed: number) {
  if (!rig) return;
  forEach(rig.ropes, (rope) => {
    const isFlipped = view.mode === "converse" && rope.kind === "r";
    rope.t = ease(rope.t, isFlipped ? 0.05 : 0.95, 0.07);
    placeHead(rope.head, rope.curve, rope.t, isFlipped ? -1 : 1);
    rope.mat.opacity = ease(rope.mat.opacity, ropeOpacity(rope, view, rig), 0.12);
  });
  forEach(rig.golds, (g) => {
    const isActive = g.order === orderOf(view.mode);
    g.p = THREE.MathUtils.clamp(g.p + (isActive ? 0.011 : -0.04), 0, 1);
    const shape = THREE.MathUtils.smoothstep(g.p, 0.35, 0.95);
    if (isActive || g.p > 0) reshape(g, shape);
    const full = THREE.MathUtils.smoothstep(g.p, 0, 0.25) * (liveGold(g, view) ? 1 : DIM);
    g.mat.opacity = isActive ? full : ease(g.mat.opacity, 0, 0.2);
    g.mat.emissiveIntensity = 0.15 + (1 - shape) * 0.35;
    g.head.visible = g.mat.opacity > 0.04 && shape > 0.9;
    placeHead(g.head, g.curve, 0.95, 1);
  });
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
  forEach(rig.posts, ({ id, haloMat }) => {
    const isOn = view.picked === id;
    haloMat.color.set(isOn ? 0xe6be5c : 0xffffff);
    haloMat.opacity = isOn ? 0.5 + pulse * 0.4 : 0;
  });
}
