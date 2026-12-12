import { compact, every, filter, flatMap, includes, intersection, map, range, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CropSpec, ReachShape, SetExpr, SourceSpec, Spec } from "./types";

/** Pure rules of the subak: who waters which plot, and which plots are happy. */

export type Tile = [number, number];

export interface SpringState {
  id: string;
  at: Tile | null;
  open: boolean;
}

export interface PlotResult {
  at: Tile;
  crop: CropSpec;
  wet: string[];
  ok: boolean;
}

export interface Clash {
  pair: [string, string];
  tiles: Tile[];
}

export const FREE = ".";
const SCENERY = ["t", "x"];

export const boardSize = (spec: Spec) => ({ cols: spec.map[0]?.length ?? 0, rows: spec.map.length });

export const cellAt = (spec: Spec, [x, z]: Tile) => spec.map[z]?.[x] ?? "";

export const allTiles = (spec: Spec): Tile[] => {
  const { cols, rows } = boardSize(spec);
  return flatMap(range(rows), (z) => map(range(cols), (x): Tile => [x, z]));
};

export const sameTile = (a: Tile | null, b: Tile | null) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

/** Is `tile` inside the reach of a spring of this shape and radius sitting at `at`? */
export const inReach = (shape: ReachShape, radius: number, at: Tile, tile: Tile) => {
  const dx = Math.abs(tile[0] - at[0]);
  const dz = Math.abs(tile[1] - at[1]);
  return match(shape)
    .with("diamond", () => dx + dz <= radius)
    .with("square", () => Math.max(dx, dz) <= radius)
    .with("cross", () => (dx === 0 || dz === 0) && dx + dz <= radius)
    .exhaustive();
};

export const reachOf = (spec: Spec, source: SourceSpec, at: Tile): Tile[] =>
  filter(allTiles(spec), (tile) => inReach(source.shape ?? "diamond", source.radius, at, tile));

export const sourceById = (spec: Spec, id: string) => spec.sources.find((s) => s.id === id);

/** Springs that actually release water: placed on the board and with the gate open. */
export const flowing = (spec: Spec, springs: SpringState[]) =>
  filter(springs, (s) => !!s.at && s.open && !!sourceById(spec, s.id));

/** Ids of the springs whose water reaches `tile`. */
export const wetAt = (spec: Spec, springs: SpringState[], tile: Tile): string[] =>
  compact(
    map(flowing(spec, springs), (s) => {
      const src = sourceById(spec, s.id);
      return src && s.at && inReach(src.shape ?? "diamond", src.radius, s.at, tile) ? s.id : null;
    })
  );

/** Membership test `x ∈ expr` for a plot watered by `wet`; `family` = flowing spring ids. */
export const member = (expr: SetExpr, wet: string[], family: string[]): boolean =>
  match(expr)
    .with(P.string, (id) => includes(wet, id))
    .with({ union: "*" }, () => some(family, (id) => includes(wet, id)))
    .with({ inter: "*" }, () => family.length > 0 && every(family, (id) => includes(wet, id)))
    .with({ union: P.array() }, ({ union }) => some(union, (e) => member(e, wet, family)))
    .with({ inter: P.array() }, ({ inter }) => every(inter, (e) => member(e, wet, family)))
    .with({ diff: P.array() }, ({ diff: [a, b] }) => member(a, wet, family) && !member(b, wet, family))
    .otherwise(() => false);

export const plotHappy = (crop: CropSpec, wet: string[], family: string[]) => member(crop.need, wet, family) !== !!crop.dry;

export const cropTiles = (spec: Spec) => filter(allTiles(spec), (t) => !!spec.crops[cellAt(spec, t)]);

export function evaluate(spec: Spec, springs: SpringState[]) {
  const family = map(flowing(spec, springs), "id");
  const plots: PlotResult[] = map(cropTiles(spec), (at) => {
    const crop = spec.crops[cellAt(spec, at)];
    const wet = wetAt(spec, springs, at);
    return { at, crop, wet, ok: plotHappy(crop, wet, family) };
  });
  const clashes: Clash[] = filter(
    map(spec.disjoint ?? [], (pair): Clash => ({
      pair,
      tiles: filter(allTiles(spec), (t) => intersection(wetAt(spec, springs, t), pair).length === 2),
    })),
    (c) => c.tiles.length > 0
  );
  const happy = filter(plots, "ok").length;
  return { plots, clashes, happy, total: plots.length, win: happy === plots.length && clashes.length === 0 };
}

export type Evaluation = ReturnType<typeof evaluate>;

/** Springs may only be set on a free plot that no other spring occupies. */
export const canPlace = (spec: Spec, springs: SpringState[], id: string, tile: Tile) =>
  cellAt(spec, tile) === FREE && !some(springs, (s) => s.id !== id && sameTile(s.at, tile));

export const isScenery = (cell: string) => includes(SCENERY, cell);

export const initialSprings = (spec: Spec): SpringState[] =>
  map(spec.sources, (s) => ({ id: s.id, at: s.at ?? null, open: s.open ?? true }));

/** Indices of open gates, the index set I of an indexed family. */
export const openIndex = (spec: Spec, springs: SpringState[]) =>
  map(filter(springs, (s) => s.open && !!sourceById(spec, s.id)?.gate), "id");

/** Three stars: first release and within the move target; two: at most two releases. */
export const starsFor = (flowsUsed: number, moves: number, par: number): 1 | 2 | 3 =>
  match({ first: flowsUsed <= 1, tidy: moves <= par, few: flowsUsed <= 2 })
    .with({ first: true, tidy: true }, () => 3 as const)
    .with({ few: true }, () => 2 as const)
    .otherwise(() => 1 as const);
