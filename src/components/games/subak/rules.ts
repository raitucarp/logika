import { compact, every, filter, flatMap, includes, intersection, map, range, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CropSpec, ReachShape, SetExpr, SourceSpec, Spec } from "./types";

/** Pure rules of the subak: who waters which plot, and which plots are happy. */

export type Tile = [number, number];

export interface SpringState {
  readonly id: string;
  readonly at: Tile | null;
  readonly open: boolean;
}

export interface PlotResult {
  readonly at: Tile;
  readonly crop: CropSpec;
  readonly wet: string[];
  readonly isOk: boolean;
}

export interface Clash {
  readonly pair: [string, string];
  readonly tiles: Tile[];
}

export const FREE = ".";
const SCENERY = ["t", "x"];

export const boardSize = ({ map }: Spec) => ({ cols: map[0]?.length ?? 0, rows: map.length });

export const cellAt = ({ map }: Spec, [x, z]: Tile) => map[z]?.[x] ?? "";

export const allTiles = (spec: Spec): Tile[] => {
  const { cols, rows } = boardSize(spec);
  return flatMap(range(rows), (z) => map(range(cols), (x): Tile => [x, z]));
};

export const sameTile = (tile: Tile | null, otherTile: Tile | null) => !!tile && !!otherTile && tile[0] === otherTile[0] && tile[1] === otherTile[1];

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

export const reachOf = (spec: Spec, { shape, radius }: SourceSpec, at: Tile): Tile[] =>
  filter(allTiles(spec), (tile) => inReach(shape ?? "diamond", radius, at, tile));

export const sourceById = ({ sources }: Spec, id: string) => sources.find((source) => source.id === id);

/** Springs that actually release water: placed on the board and with the gate open. */
export const flowing = (spec: Spec, springs: SpringState[]) =>
  filter(springs, ({ at, open, id }) => !!at && open && !!sourceById(spec, id));

/** Ids of the springs whose water reaches `tile`. */
export const wetAt = (spec: Spec, springs: SpringState[], tile: Tile): string[] =>
  compact(
    map(flowing(spec, springs), ({ id, at }) => {
      const source = sourceById(spec, id);
      return source && at && inReach(source.shape ?? "diamond", source.radius, at, tile) ? id : null;
    })
  );

/** Membership test `x ∈ expr` for a plot watered by `wet`; `family` = flowing spring ids. */
export const member = (expr: SetExpr, wet: string[], family: string[]): boolean =>
  match(expr)
    .with(P.string, (id) => includes(wet, id))
    .with({ union: "*" }, () => some(family, (id) => includes(wet, id)))
    .with({ inter: "*" }, () => family.length > 0 && every(family, (id) => includes(wet, id)))
    .with({ union: P.array() }, ({ union }) => some(union, (expression) => member(expression, wet, family)))
    .with({ inter: P.array() }, ({ inter }) => every(inter, (expression) => member(expression, wet, family)))
    .with({ diff: P.array() }, ({ diff: [a, b] }) => member(a, wet, family) && !member(b, wet, family))
    .otherwise(() => false);

export const plotHappy = ({ need, dry }: CropSpec, wet: string[], family: string[]) => member(need, wet, family) !== !!dry;

export const cropTiles = (spec: Spec) => filter(allTiles(spec), (tile) => !!spec.crops[cellAt(spec, tile)]);

export function evaluate(spec: Spec, springs: SpringState[]) {
  const { crops, disjoint } = spec;
  const family = map(flowing(spec, springs), "id");
  const plots: PlotResult[] = map(cropTiles(spec), (at) => {
    const crop = crops[cellAt(spec, at)];
    const wet = wetAt(spec, springs, at);
    return { at, crop, wet, isOk: plotHappy(crop, wet, family) };
  });
  const clashes: Clash[] = filter(
    map(disjoint ?? [], (pair): Clash => ({
      pair,
      tiles: filter(allTiles(spec), (tile) => intersection(wetAt(spec, springs, tile), pair).length === 2),
    })),
    ({ tiles }) => tiles.length > 0
  );
  const happy = filter(plots, "isOk").length;
  return { plots, clashes, happy, total: plots.length, isWin: happy === plots.length && clashes.length === 0 };
}

export type Evaluation = ReturnType<typeof evaluate>;

/** Springs may only be set on a free plot that no other spring occupies. */
export const canPlace = (spec: Spec, springs: SpringState[], id: string, tile: Tile) =>
  cellAt(spec, tile) === FREE && !some(springs, (springState) => springState.id !== id && sameTile(springState.at, tile));

export const isScenery = (cell: string) => includes(SCENERY, cell);

export const initialSprings = ({ sources }: Spec): SpringState[] =>
  map(sources, ({ id, at, open }) => ({ id, at: at ?? null, open: open ?? true }));

/** Indices of open gates, the index set I of an indexed family. */
export const openIndex = (spec: Spec, springs: SpringState[]) =>
  map(filter(springs, ({ open, id }) => open && !!sourceById(spec, id)?.gate), "id");

/** Three stars: first release and within the move target; two: at most two releases. */
export const starsFor = (flowsUsed: number, moves: number, par: number): 1 | 2 | 3 =>
  match({ isFirst: flowsUsed <= 1, isTidy: moves <= par, isFew: flowsUsed <= 2 })
    .with({ isFirst: true, isTidy: true }, () => 3 as const)
    .with({ isFew: true }, () => 2 as const)
    .otherwise(() => 1 as const);
