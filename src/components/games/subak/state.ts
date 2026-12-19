import { clamp, filter, find, map } from "lodash-es";
import { boardSize, initialSprings, sourceById, type SpringState, type Tile } from "./rules";
import type { HudItem } from "../engine";
import { cropTiles, openIndex } from "./rules";
import { indexText } from "./notation";
import type { Labels, Spec } from "./types";

/** Mutable session state (kept in the session closure) plus pure helpers around it. */
export interface SessionState {
  springs: SpringState[];
  /** Spring currently lifted by the player. */
  held: string | null;
  /** Tile where the current press started (to tell a drag from a click). */
  pressAt: Tile | null;
  hover: Tile | null;
  cursor: Tile;
  isUsingKeyboard: boolean;
  moves: number;
  flowsUsed: number;
  lastHappy: number | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  springs: initialSprings(spec),
  held: null,
  pressAt: null,
  hover: null,
  cursor: [0, 0],
  isUsingKeyboard: false,
  moves: 0,
  flowsUsed: 0,
  lastHappy: null,
  isBusy: false,
  isDone: false,
});

export const springOf = (state: SessionState, id: string) => find(state.springs, (springState) => springState.id === id);

export const withSpringAt = (springs: SpringState[], id: string, at: Tile) =>
  map(springs, (springState) => (springState.id === id ? { ...springState, at } : springState));

export const withGateToggled = (springs: SpringState[], id: string) =>
  map(springs, (springState) => (springState.id === id ? { ...springState, open: !springState.open } : springState));

/** Movable springs still waiting in the tray. */
export const unplaced = (spec: Spec, state: SessionState) =>
  filter(state.springs, ({ at, id }) => !at && !sourceById(spec, id)?.fixed);

export const moveCursor = (spec: Spec, [x, z]: Tile, dx: number, dz: number): Tile => {
  const { cols, rows } = boardSize(spec);
  return [clamp(x + dx, 0, cols - 1), clamp(z + dz, 0, rows - 1)];
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudFlows, hudMoves, hudHappy, hudIndex } = labels;
  const { flows, parMoves, indexed } = spec;
  const left = flows - state.flowsUsed;
  const base: HudItem[] = [
    { label: hudFlows, value: `${left}`, tone: left <= 1 ? "warn" : "default" },
    { label: hudMoves, value: `${state.moves}/${parMoves}`, tone: state.moves > parMoves ? "warn" : "default" },
    {
      label: hudHappy,
      value: state.lastHappy === null ? "–" : `${state.lastHappy}/${cropTiles(spec).length}`,
      tone: state.lastHappy === null ? "default" : "bad",
    },
  ];
  return indexed
    ? [...base, { label: hudIndex, value: `I = ${indexText(openIndex(spec, state.springs), labels)}` }]
    : base;
}
