import { mapValues, reject, some, without, xor } from "lodash-es";
import { match } from "ts-pattern";
import { exists, sameTile, type World } from "./rules";
import type { Spec, Tile } from "./types";

/** Pure edits of the hall (each returns a new world) and the scoring rule. */

export const toggled = (world: World, cab: string, x: string) => ({
  ...world,
  contents: { ...world.contents, [cab]: xor(world.contents[cab] ?? [], [x]) },
});

/** The cabinet vanishes; every cord pointing at it is cut. */
export const removed = (world: World, cab: string): World => ({
  ...world,
  gone: [...world.gone, cab],
  contents: mapValues(world.contents, (ids) => without(ids, cab)),
});

export const moved = (world: World, cab: string, to: Tile): World => ({ ...world, pos: { ...world.pos, [cab]: to } });

/** Empty pedestals (no cabinet standing on them). */
export const freeSpots = ({ spots, cabinets }: Spec, world: World) =>
  reject(spots ?? [], (tile) => some(cabinets, ({ id }) => exists(world, id) && sameTile(world.pos[id], tile)));

/** Three stars: no mistakes within the move target; two: at most one mistake. */
export const starsFor = (mistakes: number, moves: number, par: number): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0, isTidy: moves <= par, isFew: mistakes <= 1 })
    .with({ isClean: true, isTidy: true }, () => 3 as const)
    .with({ isFew: true }, () => 2 as const)
    .otherwise(() => 1 as const);
