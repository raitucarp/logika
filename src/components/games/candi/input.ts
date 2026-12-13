import { match, P } from "ts-pattern";
import { findPath } from "./grid";
import { canStand } from "./play-move";
import type { Ctx } from "./play-core";
import type { Coord } from "./types";

export type KeyAction = { kind: "move"; dir: Coord } | { kind: "act"; index?: number } | { kind: "take" };

/**
 * Keys → actions. Arrows/WASD follow the screen diagonals of the isometric
 * view: up = north-east, right = south-east, down = south-west, left = north-west.
 * On portrait phones the courtyard is turned and `turnStep` makes them follow the screen.
 */
export const keyAction = (key: string): KeyAction | null =>
  match(key)
    .with("ArrowUp", "w", "W", () => ({ kind: "move" as const, dir: { x: 0, z: -1 } }))
    .with("ArrowDown", "s", "S", () => ({ kind: "move" as const, dir: { x: 0, z: 1 } }))
    .with("ArrowLeft", "a", "A", () => ({ kind: "move" as const, dir: { x: -1, z: 0 } }))
    .with("ArrowRight", "d", "D", () => ({ kind: "move" as const, dir: { x: 1, z: 0 } }))
    .with(" ", "e", "E", "Enter", () => ({ kind: "act" as const }))
    .with("q", "Q", "Backspace", () => ({ kind: "take" as const }))
    .with(P.string.regex(/^[1-9]$/), (k) => ({ kind: "act" as const, index: Number(k) - 1 }))
    .otherwise(() => null);

const same = (a: Coord, b: Coord) => a.x === b.x && a.z === b.z;

/**
 * Walking route for a clicked tile. Prefers paths that do not cross relics,
 * springs or the exit (so a click never grabs things by surprise); a closed gate may only
 * be the destination, where it gets tested.
 */
export function routeTo(ctx: Ctx, target: Coord): Coord[] {
  const { world, state } = ctx;
  if (world.grid.isSolid(target) || same(target, state.pos)) return [];
  const isGoal = (c: Coord) => same(c, target);
  const closedGoal = (c: Coord) => isGoal(c) && Boolean(world.gateAt(c));
  const quiet = (c: Coord) => isGoal(c) || (!world.floorAt(c) && !world.springAt(c) && world.grid.at(c) !== "X");
  const careful = findPath(state.pos, target, (c) => closedGoal(c) || (canStand(ctx, c) && quiet(c)));
  return careful.length ? careful : findPath(state.pos, target, (c) => closedGoal(c) || canStand(ctx, c));
}
