import { filter, fromPairs, map, sortBy } from "lodash-es";
import type { HudItem } from "../engine";
import type { Labels, Spec } from "./types";

/** Session state (kept when the village is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export type RunStatus = "queued" | "open" | "moving" | "done";

/** One order on its way through the level. */
export interface OrderRun {
  index: number;
  status: RunStatus;
  /** Seconds left before it is late (counts while open or moving). */
  left: number;
  late: boolean;
  /** Clock time it reached the board. */
  arrived: number;
  /** Stations in visiting order. */
  route: string[];
}

export interface Target {
  station?: string;
  tab?: number;
  button?: string;
  pot?: string;
  house?: boolean;
}

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.station === b.station && a.tab === b.tab && a.button === b.button && a.pot === b.pot && a.house === b.house;

export interface SessionState {
  clock: number;
  runs: OrderRun[];
  chosen: number | null;
  spare: number;
  wasted: number;
  wrong: number;
  late: number;
  served: number;
  /** Arguments that landed in each pot: the graph of the line, pair by pair. */
  pots: Record<string, string[]>;
  /** Batches still on the walkways. */
  moving: number;
  hover: Target | null;
  done: boolean;
}

/** Most orders on the board at once. */
export const MAX_OPEN = 3;

export const createState = (spec: Spec): SessionState => ({
  clock: 0,
  runs: map(spec.orders, (o, index) => ({
    index,
    status: "queued",
    left: o.due,
    late: false,
    arrived: 0,
    route: o.kind === "make" ? (o.draft ?? []) : [],
  })),
  chosen: null,
  spare: spec.spare,
  wasted: 0,
  wrong: 0,
  late: 0,
  served: 0,
  pots: fromPairs(map(spec.pots ?? [], (p) => [p, []])),
  moving: 0,
  hover: null,
  done: false,
});

/** Orders on the board (open or on the way), by arrival. */
export const activeRuns = (state: SessionState) =>
  sortBy(filter(state.runs, (r) => r.status === "open" || r.status === "moving"), ["arrived", "index"]);

export const penaltyOf = (state: SessionState) => state.late + state.wasted + state.wrong;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  return [
    { label: labels.hudOrders, value: `${state.served}/${spec.orders.length}`, tone: "default" },
    { label: labels.hudSpare, value: String(state.spare), tone: state.spare <= 0 ? "bad" : state.spare === 1 ? "warn" : "default" },
    { label: labels.hudLate, value: String(state.late), tone: state.late > 0 ? "warn" : "default" },
  ];
}
