import * as THREE from "three";
import { map, random, range, sampleSize, some } from "lodash-es";
import { makeBlock, makeBoard, makeRisoMaterial, makeTree, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette, TileCoord } from "../engine/types";
import { endOf, type PathGeo } from "./path";
import type { Spec } from "./types";

/** The island diorama: sea, plinth board, paved path, sea cave, gate, build pads and palms. */

export const COLS = 12;
export const ROWS = 7;
const PATH_W = 0.86;

function paving(path: PathGeo, palette: GamePalette): THREE.Object3D[] {
  const stone = makeRisoMaterial({ color: palette.paper, halftone: 0.25, roughness: 0.95 });
  return map(path.segments, (segment) => {
    const { from, to } = segment;
    const isHorizontal = from.z === to.z;
    const length = segment.length + PATH_W;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(isHorizontal ? length : PATH_W, 0.05, isHorizontal ? PATH_W : length), stone);
    slab.position.set((from.x + to.x) / 2, 0.02, (from.z + to.z) / 2);
    slab.receiveShadow = true;
    return slab;
  });
}

function cave(at: TileCoord, palette: GamePalette): THREE.Object3D {
  const group = new THREE.Group();
  const rock = { color: palette.inkSoft, halftone: 0.5 };
  const sides = map([-0.62, 0.62], (dz) => {
    const side = makeBlock(0.7, 1.1, 0.5, rock, 0.18);
    side.position.set(0, -0.3, dz);
    return side;
  });
  const top = makeBlock(0.8, 0.4, 1.8, rock, 0.18);
  top.position.y = 0.8;
  group.add(...sides, top);
  group.position.set(at.x, 0, at.z);
  return group;
}

function gate(path: PathGeo, palette: GamePalette): THREE.Object3D {
  const { soga, clay, gold } = palette;
  const { segments } = path;
  const end = endOf(path);
  const last = segments[segments.length - 1];
  const group = new THREE.Group();
  const wall = { color: soga, halftone: 0.4 };
  const pillars = map([-0.55, 0.55], (dz) => {
    const pillar = makeBlock(0.34, 1.15, 0.34, wall, 0.06);
    pillar.position.set(0, 0, dz);
    return pillar;
  });
  const lintel = makeBlock(0.42, 0.24, 1.5, { color: clay, halftone: 0.4 }, 0.06);
  lintel.position.y = 1.15;
  const flag = makeBlock(0.04, 0.3, 0.36, { color: gold }, 0.02);
  flag.position.set(0, 1.5, 0.18);
  group.add(...pillars, lintel, flag);
  group.rotation.y = last.from.z === last.to.z ? 0 : Math.PI / 2;
  group.position.set(end.x, 0, end.z);
  return group;
}

export function makePads(spec: Spec, palette: GamePalette): THREE.Mesh[] {
  const { paperDeep, clay } = palette;
  return map(spec.pads, ([x, z], index) => {
    const pad = makeBlock(0.82, 0.08, 0.82, { color: paperDeep, halftone: 0.45, ink: clay }, 0.1);
    pad.position.set(x, 0, z);
    return pickable(pad, { pad: index });
  });
}

function palms(path: PathGeo, spec: Spec, palette: GamePalette): THREE.Object3D[] {
  const { sage, clay } = palette;
  const near = (x: number, z: number) =>
    some(path.tiles, (tile) => Math.abs(tile.x - x) + Math.abs(tile.z - z) <= 1) || some(spec.pads, ([px, pz]) => px === x && pz === z);
  const border = [
    ...map(range(COLS), (x) => ({ x, z: 0 })),
    ...map(range(COLS), (x) => ({ x, z: ROWS - 1 })),
    ...map(range(ROWS), (z) => ({ x: COLS - 1, z })),
    ...map(range(ROWS), (z) => ({ x: 0, z })),
  ];
  const free = border.filter(({ x, z }) => !near(x, z));
  return map(sampleSize(free, 7), (entry) => {
    const tree = makeTree(sage, clay, random(1.1, 1.6, true));
    tree.position.set(entry.x + random(-0.15, 0.15, true), 0, entry.z + random(-0.15, 0.15, true));
    return tree;
  });
}

export function buildIsland(root: THREE.Object3D, spec: Spec, path: PathGeo, palette: GamePalette) {
  const { nila, water, sage, clay } = palette;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), makeWaterMaterial(nila, water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(COLS / 2, -0.45, ROWS / 2);
  const board = shadowed(makeBoard(COLS, ROWS, sage, clay), false, true);
  const pads = makePads(spec, palette);
  const backdrop = [board, ...paving(path, palette), cave(path.segments[0].from, palette), gate(path, palette)];
  const trees = palms(path, spec, palette);
  root.add(sea, ...backdrop, ...pads, ...trees);
  return { pads, backdrop, trees };
}
