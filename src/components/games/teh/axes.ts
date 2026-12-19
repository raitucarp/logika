import * as THREE from "three";
import { compact, filter, map, range } from "lodash-es";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { GX, GZ, SIZE, type Plan, type Spot } from "./plan";
import { label } from "./sprites";
import { num } from "./text";
import type { Labels, Spec } from "./types";

/**
 * The numbers along the edges of the window: leaves (daun) under the front
 * row, water (air) up the left side, with the two axis signs and, on wide
 * canvases, the ravine sign at the right end of the row of water 0. Every
 * other daun number is skipped when the numbers would touch.
 */

const put = (sprite: THREE.Sprite, at: Spot) => {
  sprite.position.set(at.x, at.y, at.z);
  return sprite;
};

export function buildAxes(spec: Spec, labels: Labels, plan: Plan, palette: GamePalette) {
  const { inkSoft, ink, paper, nila, clay } = palette;
  const { every, front, left, leaves, water, ravine } = plan;
  const { axisLeaves, axisWater, ravineSign } = labels;
  const [a0, a1] = spec.window.a;
  const [b0, b1] = spec.window.b;
  const small = { color: inkSoft, size: SIZE.axis * plan.k };
  const sign = (text: string, border: string) => label(text, { color: ink, background: paper, border, size: SIZE.sign * plan.k });
  const cols = filter(range(a0, a1 + 1), (a) => every === 1 || a % 2 === 0);
  const daun = map(cols, (col) => put(label(num(col), small), { ...front, x: col * GX }));
  const air = map(range(b0, b1 + 1), (b) => put(label(num(b), b === 0 ? { ...small, color: nila } : small), { ...left, z: -b * GZ }));
  const signs = compact([
    put(sign(axisLeaves, clay), leaves),
    put(sign(axisWater, nila), water),
    ravine ? put(sign(ravineSign, nila), ravine) : null,
  ]);
  return addAll(new THREE.Group(), ...daun, ...air, ...signs);
}
