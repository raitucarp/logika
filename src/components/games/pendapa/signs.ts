import * as THREE from "three";
import { join, map, minBy, range } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/** In-world text sprites that can be resized when the layout switches between wide and portrait. */

/** World height that shows as one screen unit (the camera looks down, so heights look shorter). */
export const LIFT = Math.sqrt(6) / 2;

/** Remembers a text sprite's size before the portrait factor, so `restyle` can resize it later. */
export const sized = <T extends THREE.Sprite>(s: T, base: number) => {
  s.userData.base = base;
  return s;
};

/** Resizes every remembered text sprite under `root` to its base size × `ui` (keeping its proportions). */
export const restyle = (root: THREE.Object3D, ui: number) =>
  root.traverse((node) => {
    const { userData, scale } = node;
    const { base } = userData;
    if (!(node instanceof THREE.Sprite) || typeof base !== "number") return;
    scale.set((base * ui * scale.x) / scale.y, base * ui, 1);
  });

export const signSprite = (text: string, { ink }: GamePalette, bg: string, fg: string, base: number, ui = 1) => {
  const sprite = sized(makeTextSprite(text, { color: fg, background: bg, border: ink, size: base * ui }), base);
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
};

/** Splits text at the space that best balances the two lines. */
export const halves = (text: string): string[] => {
  const words = text.split(" ");
  const line = (from: number, to?: number) => join(words.slice(from, to), " ");
  const cut = minBy(range(1, words.length), (index) => Math.abs(line(0, index).length - line(index).length));
  return cut ? [line(0, cut), line(cut)] : [text];
};

/** Stacks the line sprites of a sign upward from the group's origin (the last line at the bottom). */
export const stackLines = ({ children }: THREE.Group, ui: number) =>
  children.forEach(({ position, userData }, index, all) => (position.y = (all.length - 1 - index) * userData.base * ui * LIFT * 1.08));

/** A sign written on two balanced lines, for long names. */
export function twoLineSign(text: string, palette: GamePalette, bg: string, fg: string, base: number) {
  const group = new THREE.Group();
  addAll(group, ...map(halves(text), (half) => signSprite(half, palette, bg, fg, base)));
  stackLines(group, 1);
  return group;
}
