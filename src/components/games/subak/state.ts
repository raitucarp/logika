import { clamp, filter, find, map } from "lodash-es";
import { initialSprings, sourceById, type SpringState } from "./rules";
import { boardSize, type Tile } from "./board-tiles";
import type { HudItem } from "../engine";
import { cropTiles, openIndex } from "./rules";
import { indexText } from "./notation";
import type { Labels, Specification } from "./types";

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

export const createState = (specification: Specification): SessionState => ({
  springs: initialSprings(specification),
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

export const springOf = (state: SessionState, id: string) => {
  const isRequestedSpring = (springState: SpringState) => springState.id === id;
  return find(state.springs, isRequestedSpring);
};

export const withSpringAt = (springs: SpringState[], id: string, at: Tile) => {
  const moveSpring = (springState: SpringState) => (springState.id === id ? { ...springState, at } : springState);
  return map(springs, moveSpring);
};

export const withGateToggled = (springs: SpringState[], id: string) => {
  const toggleSpringGate = (springState: SpringState) =>
    springState.id === id ? { ...springState, open: !springState.open } : springState;
  return map(springs, toggleSpringGate);
};

/** Movable springs still waiting in the tray. */
export const unplaced = (specification: Specification, state: SessionState) => {
  const isWaitingSpring = ({ at, id }: SpringState) => !at && !sourceById(specification, id)?.fixed;
  return filter(state.springs, isWaitingSpring);
};

export const moveCursor = (specification: Specification, [x, z]: Tile, deltaX: number, deltaZ: number): Tile => {
  const { columns, rows } = boardSize(specification);
  return [clamp(x + deltaX, 0, columns - 1), clamp(z + deltaZ, 0, rows - 1)];
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudFlows, hudMoves, hudHappy, hudIndex } = labels;
  const { flows, parMoves, indexed } = specification;
  const left = flows - state.flowsUsed;
  const base: HudItem[] = [
    { label: hudFlows, value: `${left}`, tone: left <= 1 ? "warn" : "default" },
    { label: hudMoves, value: `${state.moves}/${parMoves}`, tone: state.moves > parMoves ? "warn" : "default" },
    {
      label: hudHappy,
      value: state.lastHappy === null ? "–" : `${state.lastHappy}/${cropTiles(specification).length}`,
      tone: state.lastHappy === null ? "default" : "bad",
    },
  ];
  return indexed
    ? [...base, { label: hudIndex, value: `I = ${indexText(openIndex(specification, state.springs), labels)}` }]
    : base;
}
