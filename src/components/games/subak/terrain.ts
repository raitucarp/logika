import * as THREE from "three";
import { constant, forEach, map, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { allTiles, boardSize, cellAt, FREE, type Tile } from "./board-tiles";
import type { Specification } from "./types";

/** Terraced sawah: each row steps up towards the back, framed by a stone plinth and a canal. */

const STEP = 0.13;
export const FLOOR = -0.42;
/** Top of the stone bank around the terraces (tray and kentongan stand here). */
export const BANK_TOP = FLOOR - 0.04;

export interface Terrain {
  readonly group: THREE.Group;
  readonly tiles: THREE.Object3D[];
  readonly topY: (tile: Tile) => number;
}

const tileColor = (cell: string, { crops }: Specification) => {
  const otherwisePuraOrGrass = () => (crops[cell]?.kind === "pura" ? "#e2cfae" : "#a6b47a");
  return match(cell)
    .with(FREE, constant("#d9c79e"))
    .with("t", "x", constant("#c9b48a"))
    .otherwise(otherwisePuraOrGrass);
};

function addScenery(group: THREE.Group, cell: string, at: THREE.Vector3, palette: GamePalette) {
  const { sage, clay, inkSoft } = palette;
  const whenTree = () => {
    const tree = makeTree(sage, clay, 1.1);
    tree.position.copy(at);
    tree.rotation.y = at.x * 1.7 + at.z;
    group.add(tree);
  };
  const whenX = () => {
    const rock = shadowed(
      new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), makeRisoMaterial({ color: inkSoft, halftone: 0.5 }))
    );
    rock.position.copy(at).setY(at.y + 0.14);
    rock.scale.set(1.2, 0.7, 1);
    group.add(rock);
  };
  match(cell).with("t", whenTree).with("x", whenX).otherwise(constant(undefined));
}

const createMaterialEntry = (color: string) => [color, makeRisoMaterial({ color, halftone: 0.3 })] as const;
const disposeMaterial = ({ material }: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>) =>
  material.dispose();

export function buildTerrain(specification: Specification, palette: GamePalette): Terrain {
  const { clay, nila, water, paperDeep } = palette;
  const { columns, rows } = boardSize(specification);
  const group = new THREE.Group();
  const topY = ([, z]: Tile) => (rows - 1 - z) * STEP;
  const plinth = makeBlock(columns + 0.7, 0.5, rows + 0.7, { color: clay, halftone: 0.4 }, 0.2);
  plinth.position.set((columns - 1) / 2, FLOOR - 0.5, (rows - 1) / 2);
  group.add(plinth);
  const createTerraceBlock = (z: number) =>
    [z, makeBlock(0.9, topY([0, z]) - FLOOR - 0.05, 0.9, { color: "#ffffff", halftone: 0.3 }, 0.08)] as const;

  const blocks = new Map(map(range(rows), createTerraceBlock));
  const readTileColor = (tile: Tile) => tileColor(cellAt(specification, tile), specification);
  const materials = new Map(map(uniq(map(allTiles(specification), readTileColor)), createMaterialEntry));
  const createTile = (tile: Tile) => {
    const cell = cellAt(specification, tile);
    const template = blocks.get(tile[1]);
    const mesh = template ? template.clone() : new THREE.Mesh();
    mesh.material = materials.get(tileColor(cell, specification)) ?? mesh.material;
    mesh.position.set(tile[0], FLOOR, tile[1]);
    group.add(pickable(mesh, { tile }));
    addScenery(group, cell, new THREE.Vector3(tile[0], topY(tile), tile[1]), palette);
    return mesh;
  };
  const tiles = map(allTiles(specification), createTile);
  forEach([...blocks.values()], disposeMaterial);

  const canal = new THREE.Mesh(new THREE.BoxGeometry(columns + 1, 0.06, 0.4), makeWaterMaterial(nila, water));
  canal.position.set((columns - 1) / 2 + 0.15, FLOOR, rows + 0.28);
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, rows + 0.6), makeWaterMaterial(nila, water));
  side.position.set(columns + 0.28, FLOOR, (rows - 1) / 2 + 0.15);
  const bank = makeBlock(columns + 3.4, 0.36, rows + 1.6, { color: paperDeep, halftone: 0.35 }, 0.25);
  bank.position.set((columns - 1) / 2 - 0.7, FLOOR - 0.55, (rows - 1) / 2 + 0.2);
  group.add(canal, side, bank);
  return { group, tiles, topY };
}
