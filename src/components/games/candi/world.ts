import type * as THREE from "three";
import { find, map } from "lodash-es";
import { pickable } from "../engine";
import type { IsometricStage, TokenKind } from "../engine";
import { makeAltar, type AltarView } from "./altar-view";
import { makeExit, makeSpring } from "./fixtures";
import { makeGate, type GateView } from "./gate-view";
import { parseGrid, tileKey } from "./grid";
import { disposeObject, makeFloorItem } from "./item-view";
import { canonical } from "./rules";
import { buildTerrain } from "./terrain";
import type { AltarRule, CandiLabels, CandiSpecification, Coordinate, GateRule, ItemKey } from "./types";
import type { Cell } from "./grid";

type Spring = ReturnType<typeof makeSpring>;

export interface GateState extends Coordinate {
  readonly rule: GateRule;
  readonly set: ItemKey[];
  isOpen: boolean;
  readonly view: GateView;
}

export interface AltarState extends Coordinate {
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
export function buildWorld(stage: IsometricStage, specification: CandiSpecification, labels: CandiLabels) {
  const { palette, root } = stage;
  const grid = parseGrid(specification.map);
  const flicker = buildTerrain(stage, grid);
  /** Fixtures send clicks on their tall meshes to their own tile, not to the floor behind them. */
  const add = <Value extends { group: THREE.Object3D }>(view: Value) => {
    const { x, z } = view.group.position;
    root.add(pickable(view.group, { tile: { x, z } }));
    return view;
  };
  const createGate = (cell: Cell, index: number) => {
    const gate = specification.gates[index] ?? { rule: "bagian" as const, set: [] };
    const set = map(gate.set, canonical);
    const isAlongZ = grid.isWall({ x: cell.x, z: cell.z - 1 }) || grid.isWall({ x: cell.x, z: cell.z + 1 });
    return {
      x: cell.x,
      z: cell.z,
      rule: gate.rule,
      set,
      isOpen: false,
      view: add(makeGate(cell, isAlongZ, gate.rule, set, labels, palette)),
    };
  };

  const gates: GateState[] = map(grid.marks("G"), createGate);
  const createAltar = (cell: Cell, index: number) => {
    const altar = specification.altars[index] ?? { rule: "kuasa" as const, set: [] };
    const set = map(altar.set, canonical);
    const isLocked = altar.locked ?? false;
    const view = add(makeAltar(cell, altar.rule, set, isLocked, labels, palette));
    return { x: cell.x, z: cell.z, rule: altar.rule, set, items: map(altar.fill ?? [], canonical), isLocked, view };
  };

  const altars: AltarState[] = map(grid.marks("A"), createAltar);

  const springCells = grid.marks("o");
  const springKind = (index: number): TokenKind => specification.springs[index] ?? "pala";
  const createSpringEntry = (cell: Cell, index: number) => [tileKey(cell), springKind(index)] as const;
  const springs = new Map<string, TokenKind>(map(springCells, createSpringEntry));
  const createSpringView = (cell: Cell, index: number) => add(makeSpring(cell, springKind(index), labels, palette));
  const springViews = map(springCells, createSpringView);

  const floor = new Map<string, FloorItem>();
  const putFloor = (coordinate: Coordinate, key: ItemKey, isDropped: boolean) => {
    const object = makeFloorItem(key, labels, palette, isDropped);
    object.position.set(coordinate.x, 0, coordinate.z);
    root.add(pickable(object, { tile: { x: coordinate.x, z: coordinate.z } }));
    floor.set(tileKey(coordinate), { key, isDropped, object });
  };
  const takeFloor = (coordinate: Coordinate) => {
    const item = floor.get(tileKey(coordinate));
    if (!item) return undefined;
    floor.delete(tileKey(coordinate));
    disposeObject(item.object);
    return item.key;
  };
  const putFloorCell = (cell: Cell, index: number) =>
    putFloor(cell, canonical(specification.items[index] ?? "pala"), false);
  grid.marks("r").forEach(putFloorCell);

  const exit = grid.exit ? add(makeExit(grid.exit, labels, palette)) : undefined;
  const same =
    (coordinate: Coordinate) =>
    ({ x, z }: Coordinate) =>
      x === coordinate.x && z === coordinate.z;

  return {
    grid,
    gates,
    altars,
    springs,
    floor,
    exit,
    frame: (elapsed: number) => {
      flicker(elapsed);
      const animateSpringView = ({ frame }: Spring) => frame(elapsed);
      springViews.forEach(animateSpringView);
    },
    putFloor,
    takeFloor,
    gateAt: (coordinate: Coordinate) => find(gates, same(coordinate)),
    altarAt: (coordinate: Coordinate) => find(altars, same(coordinate)),
    springAt: (coordinate: Coordinate) => springs.get(tileKey(coordinate)),
    floorAt: (coordinate: Coordinate) => floor.get(tileKey(coordinate)),
  };
}

export type World = ReturnType<typeof buildWorld>;
