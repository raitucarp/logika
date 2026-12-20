import { match, P } from "ts-pattern";
import { findPath } from "./grid";
import { canStand } from "./play-move";
import type { Context } from "./play-core";
import type { Coordinate } from "./types";
import { constant } from "lodash-es";

export type KeyAction =
  | { readonly kind: "move"; readonly direction: Coordinate }
  | { readonly kind: "act"; readonly index?: number }
  | { readonly kind: "take" };

const whenUpKey = () => ({ kind: "move" as const, direction: { x: 0, z: -1 } });
const whenDownKey = () => ({ kind: "move" as const, direction: { x: 0, z: 1 } });
const whenLeftKey = () => ({ kind: "move" as const, direction: { x: -1, z: 0 } });
const whenRightKey = () => ({ kind: "move" as const, direction: { x: 1, z: 0 } });
const whenActKey = () => ({ kind: "act" as const });
const whenTakeKey = () => ({ kind: "take" as const });
const whenDigitKey = (digitKey: string) => ({ kind: "act" as const, index: Number(digitKey) - 1 });

/**
 * Keys → actions. Arrows/WASD follow the screen diagonals of the isometric
 * view: up = north-east, right = south-east, down = south-west, left = north-west.
 * On portrait phones the courtyard is turned and `turnStep` makes them follow the screen.
 */
export const keyAction = (key: string): KeyAction | null =>
  match(key)
    .with("ArrowUp", "w", "W", whenUpKey)
    .with("ArrowDown", "s", "S", whenDownKey)
    .with("ArrowLeft", "a", "A", whenLeftKey)
    .with("ArrowRight", "d", "D", whenRightKey)
    .with(" ", "e", "E", "Enter", whenActKey)
    .with("q", "Q", "Backspace", whenTakeKey)
    .with(P.string.regex(/^[1-9]$/), whenDigitKey)
    .otherwise(constant(null));

const same = ({ x, z }: Coordinate, otherCoordinate: Coordinate) => x === otherCoordinate.x && z === otherCoordinate.z;

/**
 * Walking route for a clicked tile. Prefers paths that do not cross relics,
 * springs or the exit (so a click never grabs things by surprise); a closed gate may only
 * be the destination, where it gets tested.
 */
export function routeTo(context: Context, target: Coordinate): Coordinate[] {
  const { world, state } = context;
  if (world.grid.isSolid(target) || same(target, state.position)) return [];
  const isGoal = (coordinate: Coordinate) => same(coordinate, target);
  const closedGoal = (coordinate: Coordinate) => isGoal(coordinate) && Boolean(world.gateAt(coordinate));
  const quiet = (coordinate: Coordinate) =>
    isGoal(coordinate) ||
    (!world.floorAt(coordinate) && !world.springAt(coordinate) && world.grid.at(coordinate) !== "X");
  const isQuietStep = (coordinate: Coordinate) =>
    closedGoal(coordinate) || (canStand(context, coordinate) && quiet(coordinate));
  const careful = findPath(state.position, target, isQuietStep);
  const isWalkableStep = (coordinate: Coordinate) => closedGoal(coordinate) || canStand(context, coordinate);
  return careful.length ? careful : findPath(state.position, target, isWalkableStep);
}
