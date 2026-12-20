import * as THREE from "three";
import { compact, filter, map, range } from "lodash-es";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { gridX, GRID_Z, SIZE, type Plan, type Spot } from "./plan";
import { label } from "./sprites";
import { number } from "./text";
import type { Labels, Specification } from "./types";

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

export function buildAxes(specification: Specification, labels: Labels, plan: Plan, palette: GamePalette) {
  const { inkSoft, ink, paper, nila, clay } = palette;
  const { every, front, left, leaves, water, ravine } = plan;
  const { axisLeaves, axisWater, ravineSign } = labels;
  const [minimumLeaves, maximumLeaves] = specification.window.leaves;
  const [minimumWater, maximumWater] = specification.window.water;
  const small = { color: inkSoft, size: SIZE.axis * plan.textScale };
  const sign = (text: string, border: string) =>
    label(text, { color: ink, background: paper, border, size: SIZE.sign * plan.textScale });
  const isLabeledColumn = (index: number) => every === 1 || index % 2 === 0;
  const columns = filter(range(minimumLeaves, maximumLeaves + 1), isLabeledColumn);
  const placeLeafLabel = (column: number) => put(label(number(column), small), { ...front, x: column * gridX });
  const daun = map(columns, placeLeafLabel);
  const placeWaterLabel = (index: number) =>
    put(label(number(index), index === 0 ? { ...small, color: nila } : small), { ...left, z: -index * GRID_Z });
  const air = map(range(minimumWater, maximumWater + 1), placeWaterLabel);
  const signs = compact([
    put(sign(axisLeaves, clay), leaves),
    put(sign(axisWater, nila), water),
    ravine ? put(sign(ravineSign, nila), ravine) : null,
  ]);
  return addAll(new THREE.Group(), ...daun, ...air, ...signs);
}
