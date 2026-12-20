import * as THREE from "three";
import { constant, filter, includes, map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette, IsometricStage } from "../engine";
import type { Cell, Grid } from "./grid";

type Brazier = ReturnType<typeof buildBrazier>;

/** Deterministic 0..1 noise per tile, so restarts look identical. */
export const hash = (x: number, z: number) => {
  const noise = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return noise - Math.floor(noise);
};

const STONE = "#b9ab8f";
const ANDESITE = "#8d8576";
const LOTUS = "#e7a3ad";
const FLAME = "#ffb347";
const MAX_LIGHTS = 4;

type YFunction = (cell: Cell) => number;

type TintFunction = (cell: Cell) => THREE.Color;

function instanced(geometry: THREE.BufferGeometry, cells: Cell[], y: YFunction, tint: TintFunction) {
  const mesh = new THREE.InstancedMesh(
    geometry,
    makeRisoMaterial({ color: "#ffffff", halftone: 0.38 }),
    Math.max(1, cells.length)
  );
  const matrix = new THREE.Matrix4();
  const placeInstance = (cell: Cell, index: number) => {
    mesh.setMatrixAt(index, matrix.makeTranslation(cell.x, y(cell), cell.z));
    mesh.setColorAt(index, tint(cell));
  };
  cells.forEach(placeInstance);
  mesh.count = cells.length;
  mesh.instanceMatrix.needsUpdate = true;
  return shadowed(mesh);
}

const mossy =
  (base: string, moss: string, amount: number) =>
  ({ x, z }: Cell) =>
    new THREE.Color(base).lerp(new THREE.Color(moss), hash(x, z) * amount);

function buildPond(cells: Cell[], palette: GamePalette) {
  const { nila, sage } = palette;
  const group = new THREE.Group();
  const plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const water = makeWaterMaterial(nila, palette.water, 0.94);
  const padGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14);
  const padMaterial = makeRisoMaterial({ color: sage, halftone: 0.4 });
  const flowerGeometry = new THREE.ConeGeometry(0.08, 0.13, 6);
  const flowerMaterial = makeRisoMaterial({ color: LOTUS, emissive: LOTUS, emissiveIntensity: 0.15 });
  const plantPondCell = (cell: Cell) => {
    const surface = new THREE.Mesh(plane, water);
    surface.position.set(cell.x, -0.12, cell.z);
    group.add(surface);
    if (hash(cell.z, cell.x) < 0.55) return;
    const pad = new THREE.Mesh(padGeometry, padMaterial);
    pad.position.set(cell.x + (hash(cell.x, 7) - 0.5) * 0.4, -0.1, cell.z + (hash(7, cell.z) - 0.5) * 0.4);
    const flower = new THREE.Mesh(flowerGeometry, flowerMaterial);
    flower.position.set(pad.position.x, -0.02, pad.position.z);
    group.add(pad, flower);
  };
  cells.forEach(plantPondCell);
  return group;
}

function buildBrazier(cell: Cell, palette: GamePalette, isLit: boolean) {
  const group = new THREE.Group();
  const pillar = makeBlock(0.34, 0.62, 0.34, { color: ANDESITE, halftone: 0.4 }, 0.05);
  const bowl = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.12, 0.13, 12), makeRisoMaterial({ color: palette.ink }))
  );
  bowl.position.y = 0.72;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.32, 8),
    makeRisoMaterial({ color: FLAME, emissive: FLAME, emissiveIntensity: 1.6, halftone: 0.1 })
  );
  flame.position.y = 0.94;
  group.add(pillar, bowl, flame);
  const light = isLit ? new THREE.PointLight(FLAME, 5, 5, 1.6) : null;
  if (light) {
    light.position.y = 1.2;
    group.add(light);
  }
  group.position.set(cell.x, 0, cell.z);
  return { group, flame, light };
}

/**
 * Mossy stone diorama: plinth, floor slabs, stepped candi walls, lotus ponds,
 * trees and torch-lit braziers. Returns a per-frame flicker update.
 */
export function buildTerrain(stage: IsometricStage, grid: Grid) {
  const { cells, columns, rows } = grid;
  const { palette, root } = stage;
  const walls = filter(cells, { symbol: "#" });
  const ponds = filter(cells, { symbol: "~" });
  const isFloorCell = ({ symbol }: Cell) => !includes(["#", "~", " "], symbol);
  const floors = filter(cells, isFloorCell);
  const plinth = makeBlock(columns + 0.5, 0.5, rows + 0.5, { color: palette.clay, halftone: 0.45 }, 0.18);
  plinth.position.set((columns - 1) / 2, -0.9, (rows - 1) / 2);
  const slab = makeBlock(0.96, 0.2, 0.96, { color: STONE }, 0.05).geometry;
  const basin = makeBlock(0.98, 0.2, 0.98, { color: STONE }, 0.05).geometry;
  const body = makeBlock(0.98, 0.56, 0.98, { color: ANDESITE }, 0.06).geometry;
  const cap = makeBlock(0.74, 0.2, 0.74, { color: ANDESITE }, 0.05).geometry;
  const createBasinColor = () => new THREE.Color(palette.nila);
  root.add(
    plinth,
    instanced(slab, floors, constant(-0.23), mossy(STONE, palette.sage, 0.35)),
    instanced(basin, ponds, constant(-0.5), createBasinColor),
    instanced(body, walls, constant(0), mossy(ANDESITE, palette.sage, 0.5)),
    instanced(cap, walls, constant(0.62), mossy(ANDESITE, palette.clay, 0.25)),
    buildPond(ponds, palette)
  );
  const plantTree = (cell: Cell) => {
    const tree = makeTree(palette.sage, palette.clay, 1.1 + hash(cell.x, cell.z) * 0.5);
    tree.position.set(cell.x, 0, cell.z);
    root.add(tree);
  };
  filter(cells, { symbol: "t" }).forEach(plantTree);
  const createLamp = (cell: Cell, index: number) => buildBrazier(cell, palette, index < MAX_LIGHTS);
  const lamps = map(filter(cells, { symbol: "L" }), createLamp);
  const addRoot = ({ group }: Brazier) => root.add(group);
  lamps.forEach(addRoot);
  return (elapsed: number) => {
    const flickerLamp = ({ flame, light }: Brazier, index: number) => {
      const flicker = Math.sin(elapsed * 11 + index * 1.7) * 0.5 + Math.sin(elapsed * 17 + index) * 0.5;
      flame.scale.set(1 + flicker * 0.06, 1 + flicker * 0.16, 1 + flicker * 0.06);
      if (light) light.intensity = 5 + flicker * 1.2;
    };
    return lamps.forEach(flickerLamp);
  };
}
