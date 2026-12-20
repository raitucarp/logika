import * as THREE from "three";
import { map, max, min } from "lodash-es";
import { makeBlock, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { GROUND_TOP } from "./layout";

/**
 * The packed-earth yard under the loom and the panels (`spots`: ground points
 * under the planks), with a rinsing stream along its front-left edge.
 */
export function buildYard(memberCount: number, palette: GamePalette, spots: THREE.Vector3[]) {
  const { nila, water } = palette;
  const group = new THREE.Group();
  const xValues = [-1.6, memberCount + 0.2, ...map(spots, "x")];
  const zValues = [-1.6, memberCount + 0.2, ...map(spots, "z")];
  const [x0, x1, z0, z1] = [
    (min(xValues) ?? 0) - 0.9,
    (max(xValues) ?? memberCount) + 0.9,
    (min(zValues) ?? 0) - 0.9,
    (max(zValues) ?? memberCount) + 0.9,
  ];

  const ground = makeBlock(x1 - x0, 0.5, z1 - z0, { color: "#d8c49a", halftone: 0.35 }, 0.25);
  ground.position.set((x0 + x1) / 2, GROUND_TOP - 0.5, (z0 + z1) / 2);
  const bank = makeBlock(x1 - x0, 0.3, 1.1, { color: "#b9a77d", halftone: 0.4 }, 0.12);
  bank.position.set((x0 + x1) / 2, GROUND_TOP - 0.62, z1 + 0.55);
  const stream = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.3, 0.12, 0.8), makeWaterMaterial(nila, water, 1));
  stream.position.set((x0 + x1) / 2, GROUND_TOP - 0.3, z1 + 0.55);
  group.add(ground, bank, stream);
  return group;
}
