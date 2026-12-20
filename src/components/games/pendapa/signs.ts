import * as THREE from "three";
import { join, map, minBy, range } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/** In-world text sprites that can be resized when the layout switches between wide and portrait. */

/** World height that shows as one screen unit (the camera looks down, so heights look shorter). */
export const LIFT = Math.sqrt(6) / 2;

/** Remembers a text sprite's size before the portrait factor, so `restyle` can resize it later. */
export const sized = <Value extends THREE.Sprite>(value: Value, base: number) => {
  value.userData.base = base;
  return value;
};

/** Resizes every remembered text sprite under `root` to its base size × `ui` (keeping its proportions). */
export const restyle = (root: THREE.Object3D, ui: number) => {
  const resizeTextSprite = (node: THREE.Object3D) => {
    const { userData, scale } = node;
    const { base } = userData;
    if (!(node instanceof THREE.Sprite) || typeof base !== "number") return;
    scale.set((base * ui * scale.x) / scale.y, base * ui, 1);
  };
  return root.traverse(resizeTextSprite);
};

export const signSprite = (
  text: string,
  { ink }: GamePalette,
  background: string,
  foreground: string,
  base: number,
  ui = 1
) => {
  const sprite = sized(makeTextSprite(text, { color: foreground, background, border: ink, size: base * ui }), base);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
};

/** Splits text at the space that best balances the two lines. */
export const halves = (text: string): string[] => {
  const words = text.split(" ");
  const line = (from: number, to?: number) => join(words.slice(from, to), " ");
  const measureLineImbalance = (index: number) => Math.abs(line(0, index).length - line(index).length);
  const cut = minBy(range(1, words.length), measureLineImbalance);
  return cut ? [line(0, cut), line(cut)] : [text];
};

/** Stacks the line sprites of a sign upward from the group's origin (the last line at the bottom). */
export const stackLines = ({ children }: THREE.Group, ui: number) => {
  const setPositionY = ({ position, userData }: THREE.Object3D, index: number, all: THREE.Object3D[]) =>
    (position.y = (all.length - 1 - index) * userData.base * ui * LIFT * 1.08);
  return children.forEach(setPositionY);
};

/** A sign written on two balanced lines, for long names. */
export function twoLineSign(text: string, palette: GamePalette, background: string, foreground: string, base: number) {
  const group = new THREE.Group();
  const createHalfSign = (half: string) => signSprite(half, palette, background, foreground, base);
  addAll(group, ...map(halves(text), createHalfSign));
  stackLines(group, 1);
  return group;
}
