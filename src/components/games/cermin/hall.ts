import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeBoard, makeRisoMaterial, makeTextSprite, makeTree } from "../engine";
import type { GamePalette } from "../engine";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import { buildVortex, MIRROR } from "./hall-helpers";

/**
 * The mirror hall diorama: tiled floor on a plinth, two carved back walls with
 * mirror panels, the swirling mirror vortex in the far corner, potted trees,
 * and (when the level has one) the carpeted hall A with its serambi.
 */

const WALL_TOP = 1.75;
/** Outer edge of the vortex's hoops, from its centre. */
export const VORTEX_RADIUS = 0.8;
/** Height of the walls' top edge (with the band along it). */
export const WALL_RIM = WALL_TOP + 0.05;
const FLOOR = "#eadcc0";
const WALL = "#d9c6a2";

/** Text painted flat on the floor, reading left to right on screen. */
export function makeFloorText(text: string, color: string, size: number) {
  const sprite = makeTextSprite(text, { color, size });
  const map0 = sprite.material.map;
  sprite.material.dispose();
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(sprite.scale.x, sprite.scale.y),
    new THREE.MeshBasicMaterial({ map: map0, transparent: true, depthWrite: false })
  );
  // Lie flat (X), then turn so the text runs along the screen's horizontal (Y).
  plane.rotation.set(-Math.PI / 2, Math.PI / 4, 0, "YXZ");
  plane.renderOrder = 2;
  return plane;
}

export const mirrorMaterial = ({ inkSoft }: GamePalette, isDimmed = false) =>
  makeRisoMaterial({
    color: MIRROR,
    emissive: isDimmed ? inkSoft : "#a9cfd4",
    emissiveIntensity: isDimmed ? 0.2 : 0.35,
    roughness: 0.18,
    metalness: 0.3,
    halftone: 0.15,
  });

function buildWalls(columns: number, rows: number, palette: GamePalette) {
  const { soga } = palette;
  const group = new THREE.Group();
  const back = makeBlock(columns + 0.9, WALL_TOP, 0.22, { color: WALL, halftone: 0.4 }, 0.06);
  back.position.set((columns - 1) / 2 + 0.05, 0, -0.72);
  const side = makeBlock(0.22, WALL_TOP, rows + 0.9, { color: WALL, halftone: 0.4 }, 0.06);
  side.position.set(-0.72, 0, (rows - 1) / 2 + 0.05);
  const bandBack = makeBlock(columns + 0.95, 0.14, 0.28, { color: soga, halftone: 0.3 }, 0.04);
  bandBack.position.set((columns - 1) / 2 + 0.05, WALL_TOP - 0.1, -0.72);
  const bandSide = makeBlock(0.28, 0.14, rows + 0.95, { color: soga, halftone: 0.3 }, 0.04);
  bandSide.position.set(-0.72, WALL_TOP - 0.1, (rows - 1) / 2 + 0.05);
  group.add(back, side, bandBack, bandSide);
  const panelMaterial = mirrorMaterial(palette, true);
  const panel = new THREE.PlaneGeometry(0.55, 0.9);
  const addBackPanel = (x: number) => {
    const mesh = new THREE.Mesh(panel, panelMaterial);
    mesh.position.set(x, 0.85, -0.6);
    group.add(mesh);
  };
  range(1, columns, 2).forEach(addBackPanel);
  const addSidePanel = (z: number) => {
    const mesh = new THREE.Mesh(panel, panelMaterial);
    mesh.position.set(-0.6, 0.85, z);
    mesh.rotation.y = Math.PI / 2;
    group.add(mesh);
  };
  range(1, rows, 2).forEach(addSidePanel);
  return group;
}

function buildHallCarpet(
  specification: Specification,
  labels: Labels,
  palette: GamePalette
): { group: THREE.Group; texts: THREE.Mesh<THREE.PlaneGeometry>[] } {
  const { nila, inkSoft } = palette;
  const { hallSign, serambiSign } = labels;
  const group = new THREE.Group();
  const { hall, size } = specification;
  if (!hall) return { group, texts: [] };
  const [columns, rows] = size;
  const width = hall.to[0] - hall.from[0] + 1;
  const hallDepth = hall.to[1] - hall.from[1] + 1;
  const centerX = (hall.from[0] + hall.to[0]) / 2;
  const centerZ = (hall.from[1] + hall.to[1]) / 2;
  const border = makeBlock(width - 0.04, 0.03, hallDepth - 0.04, { color: nila, halftone: 0.3 }, 0.05);
  border.position.set(centerX, 0, centerZ);
  const carpet = makeBlock(width - 0.3, 0.035, hallDepth - 0.3, { color: "#d6dfd6", halftone: 0.25 }, 0.05);
  carpet.position.set(centerX, 0.005, centerZ);
  const name = makeFloorText(fill(hallSign, { hall: hall.name }), nila, 0.5);
  name.position.set(hall.to[0] - 0.6, 0.05, hall.to[1] + 0.62);
  const outX = (hall.to[0] + 1 + columns - 1) / 2;
  const porch = makeFloorText(serambiSign, inkSoft, 0.42);
  porch.position.set(outX, 0.03, rows - 1);
  porch.visible = hall.to[0] < columns - 1;
  group.add(border, carpet, name, porch);
  return { group, texts: porch.visible ? [name, porch] : [name] };
}

export function buildHall(specification: Specification, labels: Labels, palette: GamePalette) {
  const { clay, sage } = palette;
  const [columns, rows] = specification.size;
  const group = new THREE.Group();
  const carpet = buildHallCarpet(specification, labels, palette);
  group.add(makeBoard(columns, rows, FLOOR, clay), buildWalls(columns, rows, palette), carpet.group);
  const vortex = buildVortex(palette);
  group.add(vortex.group);
  const pots: [number, number][] = [
    [columns + 0.3, -0.72],
    [-0.72, rows + 0.3],
  ];
  const createTree = ([x, z]: [number, number]) => {
    const pot = makeBlock(0.5, 1.25, 0.5, { color: clay, halftone: 0.4 }, 0.08);
    const tree = makeTree(sage, clay, 1.15);
    pot.position.set(x, -0.95, z);
    tree.position.set(x, 0.3, z);
    group.add(pot, tree);
    return tree;
  };
  const trees = map(pots, createTree);
  /** Words painted on the floor (hall name, porch), which the portrait layout enlarges; the vortex and trees, which it keeps clear of. */
  return { group, tick: vortex.tick, texts: carpet.texts, vortex: vortex.group, trees };
}
