import * as THREE from "three";
import { map, random, range, sampleSize, some } from "lodash-es";
import { makeBlock, makeBoard, makeRisoMaterial, makeTree, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette, TileCoordinate } from "../engine/types";
import { endOf, type PathGeometry } from "./path";
import type { Specification } from "./types";
import type { Segment } from "./path";

interface IsFreeTileInput {
  x: number;
  z: number;
}

/** The island diorama: sea, plinth board, paved path, sea cave, gate, build pads and palms. */

export const COLUMNS = 12;
export const ROWS = 7;
const PATH_WIDTH = 0.86;

function paving(path: PathGeometry, palette: GamePalette): THREE.Object3D[] {
  const stone = makeRisoMaterial({ color: palette.paper, halftone: 0.25, roughness: 0.95 });
  const createSlab = (segment: Segment) => {
    const { from, to } = segment;
    const isHorizontal = from.z === to.z;
    const length = segment.length + PATH_WIDTH;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(isHorizontal ? length : PATH_WIDTH, 0.05, isHorizontal ? PATH_WIDTH : length),
      stone
    );
    slab.position.set((from.x + to.x) / 2, 0.02, (from.z + to.z) / 2);
    slab.receiveShadow = true;
    return slab;
  };
  return map(path.segments, createSlab);
}

function cave(at: TileCoordinate, palette: GamePalette): THREE.Object3D {
  const group = new THREE.Group();
  const rock = { color: palette.inkSoft, halftone: 0.5 };
  const createSide = (offsetZ: number) => {
    const side = makeBlock(0.7, 1.1, 0.5, rock, 0.18);
    side.position.set(0, -0.3, offsetZ);
    return side;
  };
  const sides = map([-0.62, 0.62], createSide);
  const top = makeBlock(0.8, 0.4, 1.8, rock, 0.18);
  top.position.y = 0.8;
  group.add(...sides, top);
  group.position.set(at.x, 0, at.z);
  return group;
}

function gate(path: PathGeometry, palette: GamePalette): THREE.Object3D {
  const { soga, clay, gold } = palette;
  const { segments } = path;
  const end = endOf(path);
  const last = segments[segments.length - 1];
  const group = new THREE.Group();
  const wall = { color: soga, halftone: 0.4 };
  const createPillar = (offsetZ: number) => {
    const pillar = makeBlock(0.34, 1.15, 0.34, wall, 0.06);
    pillar.position.set(0, 0, offsetZ);
    return pillar;
  };
  const pillars = map([-0.55, 0.55], createPillar);
  const lintel = makeBlock(0.42, 0.24, 1.5, { color: clay, halftone: 0.4 }, 0.06);
  lintel.position.y = 1.15;
  const flag = makeBlock(0.04, 0.3, 0.36, { color: gold }, 0.02);
  flag.position.set(0, 1.5, 0.18);
  group.add(...pillars, lintel, flag);
  group.rotation.y = last.from.z === last.to.z ? 0 : Math.PI / 2;
  group.position.set(end.x, 0, end.z);
  return group;
}

export function makePads(specification: Specification, palette: GamePalette): THREE.Mesh[] {
  const { paperDeep, clay } = palette;
  const createMakePad = ([x, z]: [number, number], index: number) => {
    const pad = makeBlock(0.82, 0.08, 0.82, { color: paperDeep, halftone: 0.45, ink: clay }, 0.1);
    pad.position.set(x, 0, z);
    return pickable(pad, { pad: index });
  };
  return map(specification.pads, createMakePad);
}

const toBackEdgeTile = (x: number) => ({ x, z: 0 });
const toFrontEdgeTile = (x: number) => ({ x, z: ROWS - 1 });
const toRightEdgeTile = (z: number) => ({ x: COLUMNS - 1, z });
const toLeftEdgeTile = (z: number) => ({ x: 0, z });

function palms(path: PathGeometry, specification: Specification, palette: GamePalette): THREE.Object3D[] {
  const { sage, clay } = palette;
  const near = (x: number, z: number) => {
    const isNeighborTile = (tile: TileCoordinate) => Math.abs(tile.x - x) + Math.abs(tile.z - z) <= 1;
    const isPadAtTile = ([pixels, padZ]: [number, number]) => pixels === x && padZ === z;
    return some(path.tiles, isNeighborTile) || some(specification.pads, isPadAtTile);
  };
  const border = [
    ...map(range(COLUMNS), toBackEdgeTile),
    ...map(range(COLUMNS), toFrontEdgeTile),
    ...map(range(ROWS), toRightEdgeTile),
    ...map(range(ROWS), toLeftEdgeTile),
  ];
  const isFreeTile = ({ x, z }: IsFreeTileInput) => !near(x, z);
  const free = border.filter(isFreeTile);
  const createTree = (entry: IsFreeTileInput) => {
    const tree = makeTree(sage, clay, random(1.1, 1.6, true));
    tree.position.set(entry.x + random(-0.15, 0.15, true), 0, entry.z + random(-0.15, 0.15, true));
    return tree;
  };
  return map(sampleSize(free, 7), createTree);
}

export function buildIsland(
  root: THREE.Object3D,
  specification: Specification,
  path: PathGeometry,
  palette: GamePalette
) {
  const { nila, water, sage, clay } = palette;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), makeWaterMaterial(nila, water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(COLUMNS / 2, -0.45, ROWS / 2);
  const board = shadowed(makeBoard(COLUMNS, ROWS, sage, clay), false, true);
  const pads = makePads(specification, palette);
  const backdrop = [board, ...paving(path, palette), cave(path.segments[0].from, palette), gate(path, palette)];
  const trees = palms(path, specification, palette);
  root.add(sea, ...backdrop, ...pads, ...trees);
  return { pads, backdrop, trees };
}
