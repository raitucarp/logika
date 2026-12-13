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
  return map(path.segments, (g) => {
    const horizontal = g.from.z === g.to.z;
    const len = g.length + PATH_W;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(horizontal ? len : PATH_W, 0.05, horizontal ? PATH_W : len), stone);
    slab.position.set((g.from.x + g.to.x) / 2, 0.02, (g.from.z + g.to.z) / 2);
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
  const end = endOf(path);
  const last = path.segments[path.segments.length - 1];
  const group = new THREE.Group();
  const wall = { color: palette.soga, halftone: 0.4 };
  const pillars = map([-0.55, 0.55], (dz) => {
    const pillar = makeBlock(0.34, 1.15, 0.34, wall, 0.06);
    pillar.position.set(0, 0, dz);
    return pillar;
  });
  const lintel = makeBlock(0.42, 0.24, 1.5, { color: palette.clay, halftone: 0.4 }, 0.06);
  lintel.position.y = 1.15;
  const flag = makeBlock(0.04, 0.3, 0.36, { color: palette.gold }, 0.02);
  flag.position.set(0, 1.5, 0.18);
  group.add(...pillars, lintel, flag);
  group.rotation.y = last.from.z === last.to.z ? 0 : Math.PI / 2;
  group.position.set(end.x, 0, end.z);
  return group;
}

export function makePads(spec: Spec, palette: GamePalette): THREE.Mesh[] {
  return map(spec.pads, ([x, z], i) => {
    const pad = makeBlock(0.82, 0.08, 0.82, { color: palette.paperDeep, halftone: 0.45, ink: palette.clay }, 0.1);
    pad.position.set(x, 0, z);
    return pickable(pad, { pad: i });
  });
}

function palms(path: PathGeo, spec: Spec, palette: GamePalette): THREE.Object3D[] {
  const near = (x: number, z: number) =>
    some(path.tiles, (t) => Math.abs(t.x - x) + Math.abs(t.z - z) <= 1) || some(spec.pads, ([px, pz]) => px === x && pz === z);
  const border = [
    ...map(range(COLS), (x) => ({ x, z: 0 })),
    ...map(range(COLS), (x) => ({ x, z: ROWS - 1 })),
    ...map(range(ROWS), (z) => ({ x: COLS - 1, z })),
    ...map(range(ROWS), (z) => ({ x: 0, z })),
  ];
  const free = border.filter((t) => !near(t.x, t.z));
  return map(sampleSize(free, 7), (t) => {
    const tree = makeTree(palette.sage, palette.clay, random(1.1, 1.6, true));
    tree.position.set(t.x + random(-0.15, 0.15, true), 0, t.z + random(-0.15, 0.15, true));
    return tree;
  });
}

export function buildIsland(root: THREE.Object3D, spec: Spec, path: PathGeo, palette: GamePalette) {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), makeWaterMaterial(palette.nila, palette.water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(COLS / 2, -0.45, ROWS / 2);
  const board = shadowed(makeBoard(COLS, ROWS, palette.sage, palette.clay), false, true);
  const pads = makePads(spec, palette);
  const backdrop = [board, ...paving(path, palette), cave(path.segments[0].from, palette), gate(path, palette)];
  const trees = palms(path, spec, palette);
  root.add(sea, ...backdrop, ...pads, ...trees);
  return { pads, backdrop, trees };
}
