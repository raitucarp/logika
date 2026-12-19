import type * as THREE from "three";
import { find, map } from "lodash-es";
import { pickable } from "../engine";
import type { IsoStage, TokenKind } from "../engine";
import { makeAltar, type AltarView } from "./altar-view";
import { makeExit, makeSpring } from "./fixtures";
import { makeGate, type GateView } from "./gate-view";
import { parseGrid, tileKey } from "./grid";
import { disposeObject, makeFloorItem } from "./item-view";
import { canonical } from "./rules";
import { buildTerrain } from "./terrain";
import type { AltarRule, CandiLabels, CandiSpec, Coord, GateRule, ItemKey } from "./types";

export interface GateState extends Coord {
  readonly rule: GateRule;
  readonly set: ItemKey[];
  isOpen: boolean;
  readonly view: GateView;
}

export interface AltarState extends Coord {
  readonly rule: AltarRule;
  readonly set: ItemKey[];
  items: ItemKey[];
  readonly isLocked: boolean;
  readonly view: AltarView;
}

export interface FloorItem {
  readonly key: ItemKey;
  /** Set down by the player: stays until taken back on purpose. */
  readonly isDropped: boolean;
  readonly object: THREE.Object3D;
}

/** Builds the whole level diorama from its spec and keeps lookups by tile. */
export function buildWorld(stage: IsoStage, spec: CandiSpec, labels: CandiLabels) {
  const { palette, root } = stage;
  const grid = parseGrid(spec.map);
  const flicker = buildTerrain(stage, grid);
  /** Fixtures send clicks on their tall meshes to their own tile, not to the floor behind them. */
  const add = <T extends { group: THREE.Object3D }>(view: T) => {
    const { x, z } = view.group.position;
    root.add(pickable(view.group, { tile: { x, z } }));
    return view;
  };

  const gates: GateState[] = map(grid.marks("G"), (cell, index) => {
    const gate = spec.gates[index] ?? { rule: "bagian" as const, set: [] };
    const set = map(gate.set, canonical);
    const isAlongZ = grid.isWall({ x: cell.x, z: cell.z - 1 }) || grid.isWall({ x: cell.x, z: cell.z + 1 });
    return { x: cell.x, z: cell.z, rule: gate.rule, set, isOpen: false, view: add(makeGate(cell, isAlongZ, gate.rule, set, labels, palette)) };
  });

  const altars: AltarState[] = map(grid.marks("A"), (cell, index) => {
    const altar = spec.altars[index] ?? { rule: "kuasa" as const, set: [] };
    const set = map(altar.set, canonical);
    const isLocked = altar.locked ?? false;
    const view = add(makeAltar(cell, altar.rule, set, isLocked, labels, palette));
    return { x: cell.x, z: cell.z, rule: altar.rule, set, items: map(altar.fill ?? [], canonical), isLocked, view };
  });

  const springCells = grid.marks("o");
  const springKind = (index: number): TokenKind => spec.springs[index] ?? "pala";
  const springs = new Map<string, TokenKind>(map(springCells, (cell, index) => [tileKey(cell), springKind(index)] as const));
  const springViews = map(springCells, (cell, index) => add(makeSpring(cell, springKind(index), labels, palette)));

  const floor = new Map<string, FloorItem>();
  const putFloor = (coord: Coord, key: ItemKey, isDropped: boolean) => {
    const object = makeFloorItem(key, labels, palette, isDropped);
    object.position.set(coord.x, 0, coord.z);
    root.add(pickable(object, { tile: { x: coord.x, z: coord.z } }));
    floor.set(tileKey(coord), { key, isDropped, object });
  };
  const takeFloor = (coord: Coord) => {
    const item = floor.get(tileKey(coord));
    if (!item) return undefined;
    floor.delete(tileKey(coord));
    disposeObject(item.object);
    return item.key;
  };
  grid.marks("r").forEach((cell, index) => putFloor(cell, canonical(spec.items[index] ?? "pala"), false));

  const exit = grid.exit ? add(makeExit(grid.exit, labels, palette)) : undefined;
  const same = (coord: Coord) => ({ x, z }: Coord) => x === coord.x && z === coord.z;

  return {
    grid,
    gates,
    altars,
    springs,
    floor,
    exit,
    frame: (elapsed: number) => {
      flicker(elapsed);
      springViews.forEach(({ frame }) => frame(elapsed));
    },
    putFloor,
    takeFloor,
    gateAt: (coord: Coord) => find(gates, same(coord)),
    altarAt: (coord: Coord) => find(altars, same(coord)),
    springAt: (coord: Coord) => springs.get(tileKey(coord)),
    floorAt: (coord: Coord) => floor.get(tileKey(coord)),
  };
}

export type World = ReturnType<typeof buildWorld>;
