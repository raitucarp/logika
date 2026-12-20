import { compact, filter, intersection, map, some } from "lodash-es";
import { match } from "ts-pattern";
import type { CropSpecification, SourceSpecification, Specification } from "./types";
import { allTiles, cellAt, FREE, inReach, sameTile, Tile } from "./board-tiles";
import { member } from "./crop-membership";

export interface SpringState {
  readonly id: string;
  readonly at: Tile | null;
  readonly open: boolean;
}

export interface PlotResult {
  readonly at: Tile;
  readonly crop: CropSpecification;
  readonly wet: string[];
  readonly isOk: boolean;
}

export interface Clash {
  readonly pair: [string, string];
  readonly tiles: Tile[];
}

export const sourceById = ({ sources }: Specification, id: string) => {
  const isRequestedSource = (source: SourceSpecification) => source.id === id;
  return sources.find(isRequestedSource);
};

/** Springs that actually release water: placed on the board and with the gate open. */
export const flowing = (specification: Specification, springs: SpringState[]) => {
  const isFlowingSpring = ({ at, open, id }: SpringState) => !!at && open && !!sourceById(specification, id);
  return filter(springs, isFlowingSpring);
};

/** Ids of the springs whose water reaches `tile`. */
export const wetAt = (specification: Specification, springs: SpringState[], tile: Tile): string[] => {
  const findWateringSpring = ({ id, at }: SpringState) => {
    const source = sourceById(specification, id);
    return source && at && inReach(source.shape ?? "diamond", source.radius, at, tile) ? id : null;
  };
  return compact(map(flowing(specification, springs), findWateringSpring));
};

export const plotHappy = ({ need, dry }: CropSpecification, wet: string[], family: string[]) =>
  member(need, wet, family) !== !!dry;

export const cropTiles = (specification: Specification) => {
  const isCropTile = (tile: Tile) => !!specification.crops[cellAt(specification, tile)];
  return filter(allTiles(specification), isCropTile);
};

const isLengthAboveZero = ({ tiles }: Clash) => tiles.length > 0;

export function evaluate(specification: Specification, springs: SpringState[]) {
  const { crops, disjoint } = specification;
  const family = map(flowing(specification, springs), "id");
  const createPlot = (at: Tile) => {
    const crop = crops[cellAt(specification, at)];
    const wet = wetAt(specification, springs, at);
    return { at, crop, wet, isOk: plotHappy(crop, wet, family) };
  };
  const plots: PlotResult[] = map(cropTiles(specification), createPlot);
  const createClash = (pair: [string, string]): Clash => {
    const isLengthOfTwo = (tile: Tile) => intersection(wetAt(specification, springs, tile), pair).length === 2;
    return {
      pair,
      tiles: filter(allTiles(specification), isLengthOfTwo),
    };
  };
  const clashes: Clash[] = filter(map(disjoint ?? [], createClash), isLengthAboveZero);
  const happy = filter(plots, "isOk").length;
  return { plots, clashes, happy, total: plots.length, isWin: happy === plots.length && clashes.length === 0 };
}

export type Evaluation = ReturnType<typeof evaluate>;

/** Springs may only be set on a free plot that no other spring occupies. */
export const canPlace = (specification: Specification, springs: SpringState[], id: string, tile: Tile) => {
  const isOccupiedByOther = (springState: SpringState) => springState.id !== id && sameTile(springState.at, tile);
  return cellAt(specification, tile) === FREE && !some(springs, isOccupiedByOther);
};

export const initialSprings = ({ sources }: Specification): SpringState[] => {
  const createInitialSpring = ({ id, at, open }: SourceSpecification) => ({ id, at: at ?? null, open: open ?? true });
  return map(sources, createInitialSpring);
};

/** Indices of open gates, the index set I of an indexed family. */
export const openIndex = (specification: Specification, springs: SpringState[]) => {
  const hasOpenAndGate = ({ open, id }: SpringState) => open && !!sourceById(specification, id)?.gate;
  return map(filter(springs, hasOpenAndGate), "id");
};

const whenFirstAndTidy = () => 3 as const;
const whenFew = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Three stars: first release and within the move target; two: at most two releases. */
export const starsFor = (flowsUsed: number, moves: number, parent: number): 1 | 2 | 3 =>
  match({ isFirst: flowsUsed <= 1, isTidy: moves <= parent, isFew: flowsUsed <= 2 })
    .with({ isFirst: true, isTidy: true }, whenFirstAndTidy)
    .with({ isFew: true }, whenFew)
    .otherwise(otherwiseOneStar);
