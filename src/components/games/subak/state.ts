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
  keyboard: boolean;
  moves: number;
  flowsUsed: number;
  lastHappy: number | null;
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  springs: initialSprings(spec),
  held: null,
  pressAt: null,
  hover: null,
  cursor: [0, 0],
  keyboard: false,
  moves: 0,
  flowsUsed: 0,
  lastHappy: null,
  busy: false,
  done: false,
});

export const springOf = (state: SessionState, id: string) => find(state.springs, (s) => s.id === id);

export const withSpringAt = (springs: SpringState[], id: string, at: Tile) =>
  map(springs, (s) => (s.id === id ? { ...s, at } : s));

export const withGateToggled = (springs: SpringState[], id: string) =>
  map(springs, (s) => (s.id === id ? { ...s, open: !s.open } : s));

/** Movable springs still waiting in the tray. */
export const unplaced = (spec: Spec, state: SessionState) =>
  filter(state.springs, (s) => !s.at && !sourceById(spec, s.id)?.fixed);

export const moveCursor = (spec: Spec, [x, z]: Tile, dx: number, dz: number): Tile => {
  const { cols, rows } = boardSize(spec);
  return [clamp(x + dx, 0, cols - 1), clamp(z + dz, 0, rows - 1)];
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const left = spec.flows - state.flowsUsed;
  const base: HudItem[] = [
    { label: labels.hudFlows, value: `${left}`, tone: left <= 1 ? "warn" : "default" },
    { label: labels.hudMoves, value: `${state.moves}/${spec.parMoves}`, tone: state.moves > spec.parMoves ? "warn" : "default" },
    {
      label: labels.hudHappy,
      value: state.lastHappy === null ? "–" : `${state.lastHappy}/${cropTiles(spec).length}`,
      tone: state.lastHappy === null ? "default" : "bad",
    },
  ];
  return spec.indexed
    ? [...base, { label: labels.hudIndex, value: `I = ${indexText(openIndex(spec, state.springs), labels)}` }]
    : base;
}
