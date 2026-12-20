import { mapValues, reject, some, without, xor } from "lodash-es";
import { match } from "ts-pattern";
import { exists, sameTile, type World } from "./hall-world";
import type { Specification, Tile, CabinetSpecification } from "./types";

/** Pure edits of the hall (each returns a new world) and the scoring rule. */

export const toggled = (world: World, cab: string, x: string) => ({
  ...world,
  contents: { ...world.contents, [cab]: xor(world.contents[cab] ?? [], [x]) },
});

/** The cabinet vanishes; every cord pointing at it is cut. */
export const removed = (world: World, cab: string): World => {
  const createContent = (ids: string[]) => without(ids, cab);
  return {
    ...world,
    gone: [...world.gone, cab],
    contents: mapValues(world.contents, createContent),
  };
};

export const moved = (world: World, cab: string, to: Tile): World => ({
  ...world,
  positions: { ...world.positions, [cab]: to },
});

/** Empty pedestals (no cabinet standing on them). */
export const freeSpots = ({ spots, cabinets }: Specification, world: World) => {
  const isOccupiedSpot = (tile: Tile) => {
    const standsOnTile = ({ id }: CabinetSpecification) => exists(world, id) && sameTile(world.positions[id], tile);
    return some(cabinets, standsOnTile);
  };
  return reject(spots ?? [], isOccupiedSpot);
};

const whenCleanAndTidy = () => 3 as const;
const whenFew = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Three stars: no mistakes within the move target; two: at most one mistake. */
export const starsFor = (mistakes: number, moves: number, parent: number): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0, isTidy: moves <= parent, isFew: mistakes <= 1 })
    .with({ isClean: true, isTidy: true }, whenCleanAndTidy)
    .with({ isFew: true }, whenFew)
    .otherwise(otherwiseOneStar);
