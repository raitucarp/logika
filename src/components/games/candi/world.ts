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
  rule: GateRule;
  set: ItemKey[];
  open: boolean;
  view: GateView;
}

export interface AltarState extends Coord {
  rule: AltarRule;
  set: ItemKey[];
  items: ItemKey[];
  locked: boolean;
  view: AltarView;
}

export interface FloorItem {
  key: ItemKey;
  /** Set down by the player: stays until taken back on purpose. */
  dropped: boolean;
  object: THREE.Object3D;
}

/** Builds the whole level diorama from its spec and keeps lookups by tile. */
export function buildWorld(stage: IsoStage, spec: CandiSpec, labels: CandiLabels) {
  const { palette } = stage;
  const grid = parseGrid(spec.map);
  const flicker = buildTerrain(stage, grid);
  /** Fixtures send clicks on their tall meshes to their own tile, not to the floor behind them. */
  const add = <T extends { group: THREE.Object3D }>(view: T) => {
    const { x, z } = view.group.position;
    stage.root.add(pickable(view.group, { tile: { x, z } }));
    return view;
  };

  const gates: GateState[] = map(grid.marks("G"), (c, i) => {
    const g = spec.gates[i] ?? { rule: "bagian" as const, set: [] };
    const set = map(g.set, canonical);
    const alongZ = grid.isWall({ x: c.x, z: c.z - 1 }) || grid.isWall({ x: c.x, z: c.z + 1 });
    return { x: c.x, z: c.z, rule: g.rule, set, open: false, view: add(makeGate(c, alongZ, g.rule, set, labels, palette)) };
  });

  const altars: AltarState[] = map(grid.marks("A"), (c, i) => {
    const a = spec.altars[i] ?? { rule: "kuasa" as const, set: [] };
    const set = map(a.set, canonical);
    const locked = a.locked ?? false;
    const view = add(makeAltar(c, a.rule, set, locked, labels, palette));
    return { x: c.x, z: c.z, rule: a.rule, set, items: map(a.fill ?? [], canonical), locked, view };
  });

  const springCells = grid.marks("o");
  const springKind = (i: number): TokenKind => spec.springs[i] ?? "pala";
  const springs = new Map<string, TokenKind>(map(springCells, (c, i) => [tileKey(c), springKind(i)] as const));
  const springViews = map(springCells, (c, i) => add(makeSpring(c, springKind(i), labels, palette)));

  const floor = new Map<string, FloorItem>();
  const putFloor = (c: Coord, key: ItemKey, dropped: boolean) => {
    const object = makeFloorItem(key, labels, palette, dropped);
    object.position.set(c.x, 0, c.z);
    stage.root.add(pickable(object, { tile: { x: c.x, z: c.z } }));
    floor.set(tileKey(c), { key, dropped, object });
  };
  const takeFloor = (c: Coord) => {
    const item = floor.get(tileKey(c));
    if (!item) return undefined;
    floor.delete(tileKey(c));
    disposeObject(item.object);
    return item.key;
  };
  grid.marks("r").forEach((c, i) => putFloor(c, canonical(spec.items[i] ?? "pala"), false));

  const exit = grid.exit ? add(makeExit(grid.exit, labels, palette)) : undefined;
  const same = (c: Coord) => (o: Coord) => o.x === c.x && o.z === c.z;

  return {
    grid,
    gates,
    altars,
    springs,
    floor,
    exit,
    frame: (elapsed: number) => {
      flicker(elapsed);
      springViews.forEach((v) => v.frame(elapsed));
    },
    putFloor,
    takeFloor,
    gateAt: (c: Coord) => find(gates, same(c)),
    altarAt: (c: Coord) => find(altars, same(c)),
    springAt: (c: Coord) => springs.get(tileKey(c)),
    floorAt: (c: Coord) => floor.get(tileKey(c)),
  };
}

export type World = ReturnType<typeof buildWorld>;
