import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import {
  CLOTH_HEIGHT,
  CLOTH_WIDTH,
  GRID,
  VALUES,
  cellAt,
  moriSheet,
  pole,
  waxDot,
  type BatikMaterials,
} from "./sculpt-batik-materials";

/** Height of the cloth centre on the gawangan. */
export const CLOTH_Y = 0.78;
const SPAN = CLOTH_WIDTH / 2 + 0.16;
const TOP = CLOTH_Y + CLOTH_HEIGHT / 2 + 0.08;

/** Step 1 · the pemidangan (gawangan): two bamboo posts on feet, a top rail, and a gridded mori sheet hanging from it (A × B). */
export function makeGawangan(materials: BatikMaterials) {
  const { darkTeak, iron } = materials;
  const group = new THREE.Group();
  const addFramePost = (x: number) => {
    group.add(pole(materials, new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, TOP + 0.06, 0), 0.032));
    group.add(place(new THREE.BoxGeometry(0.08, 0.04, 0.42), darkTeak, x, 0.02, 0));
  };
  forEach([-SPAN, SPAN], addFramePost);
  group.add(pole(materials, new THREE.Vector3(-SPAN - 0.06, TOP, 0), new THREE.Vector3(SPAN + 0.06, TOP, 0), 0.026));
  const sheet = moriSheet(materials);
  sheet.position.y = CLOTH_Y;
  group.add(sheet);
  const addSide = (side: number) =>
    group.add(place(new THREE.TorusGeometry(0.03, 0.008, 6, 14), iron, side * (CLOTH_WIDTH / 2 - 0.05), TOP - 0.03, 0));
  forEach([-1, 1], addSide);
  return group;
}

/** A copper canting with a bamboo handle, lying with its spout down. */
function canting(materials: BatikMaterials) {
  const { copper, bamboo } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.SphereGeometry(0.045, 16, 10), copper, 0, 0, 0));
  const spout = place(new THREE.ConeGeometry(0.01, 0.07, 8), copper, 0, -0.05, 0);
  spout.rotation.x = Math.PI;
  const handle = place(new THREE.CylinderGeometry(0.012, 0.015, 0.34, 8), bamboo, 0, 0.17, 0.08);
  handle.rotation.x = -0.45;
  group.add(spout, handle);
  return group;
}

/**
 * Step 2 · the graph R_f: one wax dot in every column, in the row of f(x), with the canting and a
 * wajan of molten wax on a clay anglo at the foot of the frame.
 */
export function makeWaxedGraph(materials: BatikMaterials) {
  const { wax, clay, iron } = materials;
  const group = new THREE.Group();
  const sheetDots = new THREE.Group();
  const placeGraphDot = (value: number, index: number) => waxDot(wax, index, value);
  sheetDots.add(...map(VALUES, placeGraphDot));
  sheetDots.position.set(0, CLOTH_Y, 0);
  group.add(sheetDots);
  const stove = new THREE.Group();
  stove.add(
    place(new THREE.CylinderGeometry(0.11, 0.14, 0.18, 18), clay, 0, 0.09, 0),
    place(new THREE.CylinderGeometry(0.14, 0.08, 0.06, 18), iron, 0, 0.21, 0),
    place(new THREE.CylinderGeometry(0.12, 0.12, 0.012, 18), wax, 0, 0.235, 0)
  );
  stove.position.set(SPAN + 0.32, 0, 0.32);
  const tool = canting(materials);
  tool.position.set(SPAN + 0.32, 0.36, 0.32);
  tool.rotation.z = 0.5;
  group.add(stove, tool);
  return group;
}

/**
 * Step 3 · the light test: a glowing lantern on a stand behind the cloth, and under every column a
 * teal tag that lights only because that column holds exactly one dot.
 */
export function makeLightTest(materials: BatikMaterials, clothZ: number) {
  const { darkTeak, glow, copper, ribbonTeal, ribbonGhost } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.02, 0.02, CLOTH_Y, 10), darkTeak, 0, CLOTH_Y / 2, 0));
  group.add(place(new THREE.CylinderGeometry(0.12, 0.14, 0.03, 18), darkTeak, 0, 0.015, 0));
  const lantern = place(new THREE.SphereGeometry(0.1, 18, 12), glow, 0, CLOTH_Y, 0);
  const cap = place(new THREE.ConeGeometry(0.11, 0.08, 18), copper, 0, CLOTH_Y + 0.13, 0);
  const lamp = new THREE.PointLight(0xffd58a, 1.4, 2.4, 1.6);
  lamp.position.set(0, CLOTH_Y, 0.05);
  group.add(lantern, cap, lamp);
  const tagY = CLOTH_Y - CLOTH_HEIGHT / 2 - 0.06;
  const placeColumnTag = (_: number, index: number) => {
    const tag = place(
      new THREE.BoxGeometry(GRID.cell * 0.7, 0.05, 0.04),
      ribbonTeal,
      cellAt(index, 0).x,
      tagY,
      clothZ + 0.03
    );
    group.add(tag);
  };
  forEach(VALUES, placeColumnTag);
  const beam = place(
    new THREE.CylinderGeometry(CLOTH_WIDTH / 2.4, 0.02, Math.abs(clothZ), 20, 1, true),
    ribbonGhost,
    0,
    CLOTH_Y,
    clothZ / 2
  );
  beam.rotation.x = Math.PI / 2;
  group.add(beam);
  return group;
}
