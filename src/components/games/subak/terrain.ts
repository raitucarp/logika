import * as THREE from "three";
import { forEach, map, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { allTiles, boardSize, cellAt, FREE, type Tile } from "./rules";
import type { Spec } from "./types";

/** Terraced sawah: each row steps up towards the back, framed by a stone plinth and a canal. */

const STEP = 0.13;
export const FLOOR = -0.42;
/** Top of the stone bank around the terraces (tray and kentongan stand here). */
export const BANK_TOP = FLOOR - 0.04;

export interface Terrain {
  group: THREE.Group;
  tiles: THREE.Object3D[];
  topY: (tile: Tile) => number;
}

const tileColor = (cell: string, spec: Spec) =>
  match(cell)
    .with(FREE, () => "#d9c79e")
    .with("t", "x", () => "#c9b48a")
    .otherwise(() => (spec.crops[cell]?.kind === "pura" ? "#e2cfae" : "#a6b47a"));

function addScenery(group: THREE.Group, cell: string, at: THREE.Vector3, palette: GamePalette) {
  match(cell)
    .with("t", () => {
      const tree = makeTree(palette.sage, palette.clay, 1.1);
      tree.position.copy(at);
      tree.rotation.y = at.x * 1.7 + at.z;
      group.add(tree);
    })
    .with("x", () => {
      const rock = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), makeRisoMaterial({ color: palette.inkSoft, halftone: 0.5 })));
      rock.position.copy(at).setY(at.y + 0.14);
      rock.scale.set(1.2, 0.7, 1);
      group.add(rock);
    })
    .otherwise(() => undefined);
}

export function buildTerrain(spec: Spec, palette: GamePalette): Terrain {
  const { cols, rows } = boardSize(spec);
  const group = new THREE.Group();
  const topY = ([, z]: Tile) => (rows - 1 - z) * STEP;
  const plinth = makeBlock(cols + 0.7, 0.5, rows + 0.7, { color: palette.clay, halftone: 0.4 }, 0.2);
  plinth.position.set((cols - 1) / 2, FLOOR - 0.5, (rows - 1) / 2);
  group.add(plinth);

  const blocks = new Map(
    map(range(rows), (z) => [z, makeBlock(0.9, topY([0, z]) - FLOOR - 0.05, 0.9, { color: "#ffffff", halftone: 0.3 }, 0.08)] as const)
  );
  const materials = new Map(
    map(uniq(map(allTiles(spec), (t) => tileColor(cellAt(spec, t), spec))), (c) => [c, makeRisoMaterial({ color: c, halftone: 0.3 })] as const)
  );
  const tiles = map(allTiles(spec), (tile) => {
    const cell = cellAt(spec, tile);
    const template = blocks.get(tile[1]);
    const mesh = template ? (template.clone() as THREE.Mesh) : new THREE.Mesh();
    mesh.material = materials.get(tileColor(cell, spec)) ?? mesh.material;
    mesh.position.set(tile[0], FLOOR, tile[1]);
    group.add(pickable(mesh, { tile }));
    addScenery(group, cell, new THREE.Vector3(tile[0], topY(tile), tile[1]), palette);
    return mesh;
  });
  forEach([...blocks.values()], (b) => (b.material as THREE.Material).dispose());

  const canal = new THREE.Mesh(new THREE.BoxGeometry(cols + 1, 0.06, 0.4), makeWaterMaterial(palette.nila, palette.water));
  canal.position.set((cols - 1) / 2 + 0.15, FLOOR, rows + 0.28);
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, rows + 0.6), makeWaterMaterial(palette.nila, palette.water));
  side.position.set(cols + 0.28, FLOOR, (rows - 1) / 2 + 0.15);
  const bank = makeBlock(cols + 3.4, 0.36, rows + 1.6, { color: palette.paperDeep, halftone: 0.35 }, 0.25);
  bank.position.set((cols - 1) / 2 - 0.7, FLOOR - 0.55, (rows - 1) / 2 + 0.2);
  group.add(canal, side, bank);
  return { group, tiles, topY };
}
