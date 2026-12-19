import * as THREE from "three";
import { clamp } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { IsoStage } from "../engine/types";

/**
 * In-world text size. Every sign and label grows with a multiplier chosen
 * from the canvas: phones fit the island to the narrow width (24–34 px per
 * world unit), so text grows there until it reads at about 12 px; larger
 * canvases aim at up to 16 px. The layout follows every resize.
 */

export interface Look {
  isPortrait: boolean;
  /** Multiplier for every text sprite. */
  text: number;
  /** World height of the sign over each pad (see `planSigns`); empty until the first layout. */
  signY: number[];
}

/** Text multiplier to start from and its bounds. */
export const FIRST_TEXT = 1.4;
const TEXT_RANGE = [0.8, 2.6] as const;
/** World height of the smallest text sprite (signs and pier tags); its glyphs are 2/3 of it. */
const SMALLEST = 0.38;

/** Target glyph size in CSS px: a little over 12 on phones, growing with the canvas up to 16. */
export const readablePx = (width: number, height: number) => clamp(Math.min(width, height) / 42, 12.4, 16);

/** Multiplier that brings the smallest text to `px` CSS px at `perUnit` CSS px per world unit. */
export const textFor = (perUnit: number, px: number) => clamp((px * 1.5) / (SMALLEST * perUnit), ...TEXT_RANGE);

export const lookFor = (isPortrait: boolean): Look => ({ isPortrait, text: 1, signY: [] });

interface TextBase {
  readonly sx: number;
  readonly sy: number;
  readonly y: number;
}

/** Remember a text sprite's own size and height so a new look can rescale it (its bottom edge stays put). */
export function markText<T extends THREE.Sprite>(sprite: T): T {
  sprite.userData.text = { sx: sprite.scale.x, sy: sprite.scale.y, y: sprite.position.y } satisfies TextBase;
  return sprite;
}

/** Height of a marked text sprite under the text multiplier `k`. */
export const textY = ({ userData, position }: THREE.Object3D, k: number) => {
  const base: TextBase | undefined = userData.text;
  return base ? base.y + (base.sy / 2) * (k - 1) : position.y;
};

/** Apply the text multiplier to every marked sprite under `obj`. */
export const restyle = (node: THREE.Object3D, k: number) =>
  node.traverse((otherNode) => {
    const { userData, scale, position } = otherNode;
    const base: TextBase | undefined = userData.text;
    if (!base) return;
    scale.set(base.sx * k, base.sy * k, 1);
    position.y = textY(otherNode, k);
  });

/** Text that rises and fades above a point ("+10", "∉ ℕ"), sized for the current look. */
export function riseText(stage: IsoStage, look: Look, at: THREE.Vector3, text: string, color: string) {
  const { root, onFrame } = stage;
  const sprite = makeTextSprite(text, { color, size: 0.5 * Math.min(look.text, 1.5) });
  sprite.position.copy(at);
  root.add(sprite);
  const life = { t: 0 };
  const stop = onFrame((deltaSeconds) => {
    life.t += deltaSeconds;
    sprite.position.y += deltaSeconds * 0.9;
    sprite.material.opacity = Math.max(0, 1 - life.t / 1.2);
    if (life.t < 1.2) return;
    stop();
    sprite.removeFromParent();
    sprite.material.map?.dispose();
    sprite.material.dispose();
  });
}
