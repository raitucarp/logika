import * as THREE from "three";
import { clamp } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { IsoStage } from "../engine/types";

/**
 * In-world text size per orientation. Portrait phones fit the island to the
 * narrow width (24–30 px per world unit instead of 58), so every sign and
 * label grows there until it reads at about 12 px; the layout switches back
 * and forth on resize.
 */

export interface Look {
  portrait: boolean;
  /** Multiplier for every text sprite (1 on wide canvases). */
  text: number;
  /** Portrait only: world height of the sign over each pad (see `planSigns`); empty on wide canvases. */
  signY: number[];
}

/** Portrait text multiplier to start from, its bounds, and the target: text multiplier × CSS px per world unit. */
export const PORTRAIT_TEXT = 1.85;
const TEXT_RANGE = [1.4, 2.4] as const;
const READABLE = 48;

/** Multiplier that makes the smallest sign (0.38 world units, glyph 2/3 of it) about 12 CSS px. */
export const textFor = (perUnit: number) => clamp(READABLE / perUnit, ...TEXT_RANGE);

export const lookFor = (portrait: boolean): Look => ({ portrait, text: portrait ? PORTRAIT_TEXT : 1, signY: [] });

interface TextBase {
  sx: number;
  sy: number;
  y: number;
}

/** Remember a text sprite's own size and height so a new look can rescale it (its bottom edge stays put). */
export function markText<T extends THREE.Sprite>(sprite: T): T {
  sprite.userData.text = { sx: sprite.scale.x, sy: sprite.scale.y, y: sprite.position.y } satisfies TextBase;
  return sprite;
}

/** Height of a marked text sprite under the text multiplier `k`. */
export const textY = (sprite: THREE.Object3D, k: number) => {
  const base = sprite.userData.text as TextBase | undefined;
  return base ? base.y + (base.sy / 2) * (k - 1) : sprite.position.y;
};

/** Apply the text multiplier to every marked sprite under `obj`. */
export const restyle = (obj: THREE.Object3D, k: number) =>
  obj.traverse((o) => {
    const base = o.userData.text as TextBase | undefined;
    if (!base) return;
    o.scale.set(base.sx * k, base.sy * k, 1);
    o.position.y = textY(o, k);
  });

/** Text that rises and fades above a point ("+10", "∉ ℕ"), sized for the current look. */
export function riseText(stage: IsoStage, look: Look, at: THREE.Vector3, text: string, color: string) {
  const sprite = makeTextSprite(text, { color, size: 0.5 * Math.min(look.text, 1.5) });
  sprite.position.copy(at);
  stage.root.add(sprite);
  const life = { t: 0 };
  const stop = stage.onFrame((dt) => {
    life.t += dt;
    sprite.position.y += dt * 0.9;
    sprite.material.opacity = Math.max(0, 1 - life.t / 1.2);
    if (life.t < 1.2) return;
    stop();
    sprite.removeFromParent();
    sprite.material.map?.dispose();
    sprite.material.dispose();
  });
}
