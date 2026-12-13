import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeBoard, makeRisoMaterial, makeTextSprite, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/**
 * The mirror hall diorama: tiled floor on a plinth, two carved back walls with
 * mirror panels, the swirling mirror vortex in the far corner, potted trees,
 * and (when the level has one) the carpeted hall A with its serambi.
 */

const WALL_TOP = 1.75;
const VORTEX_AT: [number, number, number] = [-0.72, 2.35, -0.72];
/** Outer edge of the vortex's hoops, from its centre. */
export const VORTEX_R = 0.8;
/** Height of the walls' top edge (with the band along it). */
export const WALL_RIM = WALL_TOP + 0.05;
const FLOOR = "#eadcc0";
const WALL = "#d9c6a2";
const MIRROR = "#cfe0e0";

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

export const mirrorMaterial = (palette: GamePalette, dim = false) =>
  makeRisoMaterial({ color: MIRROR, emissive: dim ? palette.inkSoft : "#a9cfd4", emissiveIntensity: dim ? 0.2 : 0.35, roughness: 0.18, metalness: 0.3, halftone: 0.15 });

function buildWalls(cols: number, rows: number, palette: GamePalette) {
  const group = new THREE.Group();
  const back = makeBlock(cols + 0.9, WALL_TOP, 0.22, { color: WALL, halftone: 0.4 }, 0.06);
  back.position.set((cols - 1) / 2 + 0.05, 0, -0.72);
  const side = makeBlock(0.22, WALL_TOP, rows + 0.9, { color: WALL, halftone: 0.4 }, 0.06);
  side.position.set(-0.72, 0, (rows - 1) / 2 + 0.05);
  const bandBack = makeBlock(cols + 0.95, 0.14, 0.28, { color: palette.soga, halftone: 0.3 }, 0.04);
  bandBack.position.set((cols - 1) / 2 + 0.05, WALL_TOP - 0.1, -0.72);
  const bandSide = makeBlock(0.28, 0.14, rows + 0.95, { color: palette.soga, halftone: 0.3 }, 0.04);
  bandSide.position.set(-0.72, WALL_TOP - 0.1, (rows - 1) / 2 + 0.05);
  group.add(back, side, bandBack, bandSide);
  const panelMat = mirrorMaterial(palette, true);
  const panel = new THREE.PlaneGeometry(0.55, 0.9);
  range(1, cols, 2).forEach((x) => {
    const m = new THREE.Mesh(panel, panelMat);
    m.position.set(x, 0.85, -0.6);
    group.add(m);
  });
  range(1, rows, 2).forEach((z) => {
    const m = new THREE.Mesh(panel, panelMat);
    m.position.set(-0.6, 0.85, z);
    m.rotation.y = Math.PI / 2;
    group.add(m);
  });
  return group;
}

/** The "pusaran": a round liquid mirror ringed by slowly counter-turning hoops. */
function buildVortex(palette: GamePalette) {
  const group = new THREE.Group();
  group.position.set(...VORTEX_AT);
  group.lookAt(new THREE.Vector3(VORTEX_AT[0] + 1, VORTEX_AT[1], VORTEX_AT[2] + 1));
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.5, 36), makeWaterMaterial(palette.nila, MIRROR, 1));
  const hoops = map([0.56, 0.66, 0.76], (r, i) => {
    const hoop = shadowed(
      new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 48, Math.PI * (1.2 + i * 0.3)), makeRisoMaterial({ color: i === 1 ? palette.soga : palette.gold, halftone: 0.2 }))
    );
    group.add(hoop);
    return hoop;
  });
  group.add(pool);
  return { group, tick: (t: number) => hoops.forEach((h, i) => (h.rotation.z = t * (i % 2 === 0 ? 0.5 : -0.7) + i)) };
}

function buildHallCarpet(spec: Spec, labels: Labels, palette: GamePalette): { group: THREE.Group; texts: THREE.Mesh[] } {
  const group = new THREE.Group();
  const hall = spec.hall;
  if (!hall) return { group, texts: [] };
  const [cols, rows] = spec.size;
  const w = hall.to[0] - hall.from[0] + 1;
  const d = hall.to[1] - hall.from[1] + 1;
  const cx = (hall.from[0] + hall.to[0]) / 2;
  const cz = (hall.from[1] + hall.to[1]) / 2;
  const border = makeBlock(w - 0.04, 0.03, d - 0.04, { color: palette.nila, halftone: 0.3 }, 0.05);
  border.position.set(cx, 0, cz);
  const carpet = makeBlock(w - 0.3, 0.035, d - 0.3, { color: "#d6dfd6", halftone: 0.25 }, 0.05);
  carpet.position.set(cx, 0.005, cz);
  const name = makeFloorText(fill(labels.hallSign, { hall: hall.name }), palette.nila, 0.5);
  name.position.set(hall.to[0] - 0.6, 0.05, hall.to[1] + 0.62);
  const outX = (hall.to[0] + 1 + cols - 1) / 2;
  const porch = makeFloorText(labels.serambiSign, palette.inkSoft, 0.42);
  porch.position.set(outX, 0.03, rows - 1);
  porch.visible = hall.to[0] < cols - 1;
  group.add(border, carpet, name, porch);
  return { group, texts: porch.visible ? [name, porch] : [name] };
}

export function buildHall(spec: Spec, labels: Labels, palette: GamePalette) {
  const [cols, rows] = spec.size;
  const group = new THREE.Group();
  const carpet = buildHallCarpet(spec, labels, palette);
  group.add(makeBoard(cols, rows, FLOOR, palette.clay), buildWalls(cols, rows, palette), carpet.group);
  const vortex = buildVortex(palette);
  group.add(vortex.group);
  const pots: [number, number][] = [
    [cols + 0.3, -0.72],
    [-0.72, rows + 0.3],
  ];
  const trees = map(pots, ([x, z]) => {
    const pot = makeBlock(0.5, 1.25, 0.5, { color: palette.clay, halftone: 0.4 }, 0.08);
    const tree = makeTree(palette.sage, palette.clay, 1.15);
    pot.position.set(x, -0.95, z);
    tree.position.set(x, 0.3, z);
    group.add(pot, tree);
    return tree;
  });
  /** Words painted on the floor (hall name, porch), which the portrait layout enlarges; the vortex and trees, which it keeps clear of. */
  return { group, tick: vortex.tick, texts: carpet.texts, vortex: vortex.group, trees };
}
