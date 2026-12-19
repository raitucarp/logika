import { match, P } from "ts-pattern";
import { findPath } from "./grid";
import { canStand } from "./play-move";
import type { Ctx } from "./play-core";
import type { Coord } from "./types";

export type KeyAction = { readonly kind: "move"; readonly dir: Coord } | { readonly kind: "act"; readonly index?: number } | { readonly kind: "take" };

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

const same = ({ x, z }: Coord, otherCoord: Coord) => x === otherCoord.x && z === otherCoord.z;

/**
 * Walking route for a clicked tile. Prefers paths that do not cross relics,
 * springs or the exit (so a click never grabs things by surprise); a closed gate may only
 * be the destination, where it gets tested.
 */
export function routeTo(context: Ctx, target: Coord): Coord[] {
  const { world, state } = context;
  if (world.grid.isSolid(target) || same(target, state.pos)) return [];
  const isGoal = (coord: Coord) => same(coord, target);
  const closedGoal = (coord: Coord) => isGoal(coord) && Boolean(world.gateAt(coord));
  const quiet = (coord: Coord) => isGoal(coord) || (!world.floorAt(coord) && !world.springAt(coord) && world.grid.at(coord) !== "X");
  const careful = findPath(state.pos, target, (coord) => closedGoal(coord) || (canStand(context, coord) && quiet(coord)));
  return careful.length ? careful : findPath(state.pos, target, (coord) => closedGoal(coord) || canStand(context, coord));
}
