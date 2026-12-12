import * as THREE from "three";
import { forEach, fromPairs, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { KonigKnot } from "./tre-konig-math";
import { BARK, type BanyanRig } from "./tre-banyan-scene";

/** Colour roles: the traced path, its tip, the children to choose from, a dead end, and finished bushes. */
export type KnotTone = "idle" | "path" | "tip" | "choice" | "dead" | "bush";

/** `under` itself and every knot above it (their ids all start with its id). */
const insideOf = (under: string | null) => (k: KonigKnot) => under !== null && k.id.startsWith(under);

/**
 * Tones for the Kőnig walk: ids are child-number sequences, so the path is every prefix of the tip.
 * In the fan, `tip` is the root and the picked chain plays the "dead" role (it ends).
 */
export function banyanTones(knots: KonigKnot[], tip: string, dead: string | null): Record<string, KnotTone> {
  const isDead = insideOf(dead);
  const toneOf = (k: KonigKnot): KnotTone =>
    match({ tip: k.id === tip, path: tip.startsWith(k.id), dead: isDead(k), choice: k.choice, bush: k.descendants !== Infinity })
      .with({ tip: true }, (): KnotTone => "tip")
      .with({ path: true }, (): KnotTone => "path")
      .with({ dead: true }, (): KnotTone => "dead")
      .with({ choice: true }, (): KnotTone => "choice")
      .with({ bush: true }, (): KnotTone => "bush")
      .otherwise((): KnotTone => "idle");
  return fromPairs(map(knots, (k) => [k.id, toneOf(k)]));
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
  forEach(rig.knots, (k) => {
    const tone = tones[k.id] ?? "idle";
    k.mat.color.lerp(KNOT_COLORS[tone], 0.2);
    k.mat.emissive.copy(KNOT_COLORS[tone]);
    k.mat.emissiveIntensity = match(tone)
      .with("tip", () => 0.45 + Math.sin(elapsed * 3) * 0.2)
      .with("choice", () => 0.2 + Math.sin(elapsed * 2.2) * 0.12)
      .with("path", "dead", () => 0.25)
      .otherwise(() => 0);
  });
  forEach(rig.twigs, (t) => {
    const tone = tones[t.id] ?? "idle";
    t.mat.color.lerp(TWIG_COLORS[tone], 0.2);
    t.mat.emissive.copy(TWIG_COLORS[tone]);
    t.mat.emissiveIntensity = includes(["path", "tip", "dead"], tone) ? 0.22 : 0;
  });
}
