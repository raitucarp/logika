import * as THREE from "three";
import { constant, forEach, fromPairs, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { KonigKnot } from "./tree-konig-math";
import { BARK, type BanyanRig } from "./tree-banyan-scene";
import type { KnotRig, TwigRig } from "./tree-banyan-scene";

/** Colour roles: the traced path, its tip, the children to choose from, a dead end, and finished bushes. */
export type KnotTone = "idle" | "path" | "tip" | "choice" | "dead" | "bush";

/** `under` itself and every knot above it (their ids all start with its id). */
const insideOf =
  (under: string | null) =>
  ({ id }: KonigKnot) =>
    under !== null && id.startsWith(under);

/**
 * Tones for the Kőnig walk: ids are child-number sequences, so the path is every prefix of the tip.
 * In the fan, `tip` is the root and the picked chain plays the "dead" role (it ends).
 */
export function banyanTones(knots: KonigKnot[], tip: string, dead: string | null): Record<string, KnotTone> {
  const isDead = insideOf(dead);
  const toneOf = (knot: KonigKnot): KnotTone =>
    match({
      isTip: knot.id === tip,
      isOnPath: tip.startsWith(knot.id),
      isDeadEnd: isDead(knot),
      isChoice: knot.isChoice,
      isInBush: knot.descendants !== Infinity,
    })
      .with({ isTip: true }, constant("tip" as const))
      .with({ isOnPath: true }, constant("path" as const))
      .with({ isDeadEnd: true }, constant("dead" as const))
      .with({ isChoice: true }, constant("choice" as const))
      .with({ isInBush: true }, constant("bush" as const))
      .otherwise(constant("idle" as const));
  const createBanyanTone = (knot: KonigKnot): [string, KnotTone] => [knot.id, toneOf(knot)];
  return fromPairs(map(knots, createBanyanTone));
}

const KNOT_COLORS: Record<KnotTone, THREE.Color> = {
  idle: BARK,
  path: new THREE.Color(0xe6be5c),
  tip: new THREE.Color(0xffd970),
  choice: new THREE.Color(0x7fc46a),
  dead: new THREE.Color(0xf06449),
  bush: new THREE.Color(0x4f8a45),
};

const TWIG_COLORS: Record<KnotTone, THREE.Color> = {
  idle: BARK,
  path: new THREE.Color(0xd9a93c),
  tip: new THREE.Color(0xd9a93c),
  choice: BARK,
  dead: new THREE.Color(0xc4482f),
  bush: new THREE.Color(0x6b5236),
};

/** Eases every knot and twig towards its colour; the tip and the choices breathe so the eye finds them. */
export function paintBanyan(rig: BanyanRig | null, tones: Record<string, KnotTone>, elapsed: number) {
  if (!rig) return;
  const paintKnot = ({ id, material }: KnotRig) => {
    const tone = tones[id] ?? "idle";
    material.color.lerp(KNOT_COLORS[tone], 0.2);
    material.emissive.copy(KNOT_COLORS[tone]);
    const whenTip = () => 0.45 + Math.sin(elapsed * 3) * 0.2;
    const whenChoice = () => 0.2 + Math.sin(elapsed * 2.2) * 0.12;
    material.emissiveIntensity = match(tone)
      .with("tip", whenTip)
      .with("choice", whenChoice)
      .with("path", "dead", constant(0.25))
      .otherwise(constant(0));
  };
  forEach(rig.knots, paintKnot);
  const paintTwig = ({ id, material }: TwigRig) => {
    const tone = tones[id] ?? "idle";
    material.color.lerp(TWIG_COLORS[tone], 0.2);
    material.emissive.copy(TWIG_COLORS[tone]);
    material.emissiveIntensity = includes(["path", "tip", "dead"], tone) ? 0.22 : 0;
  };
  forEach(rig.twigs, paintTwig);
}
