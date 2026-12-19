import { filter, fromPairs, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { Labels, Spec } from "./types";

/** Session state (kept when the village is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export type RunStatus = "queued" | "open" | "moving" | "done";

/** One order on its way through the level. */
export interface OrderRun {
  readonly index: number;
  status: RunStatus;
  /** Seconds left before it is late (counts while open or moving). */
  left: number;
  isLate: boolean;
  /** Clock time it reached the board. */
  arrived: number;
  /** Stations in visiting order. */
  route: string[];
}

export interface Target {
  readonly station?: string;
  readonly tab?: number;
  readonly button?: string;
  readonly pot?: string;
  readonly house?: boolean;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.station === otherTarget.station && target.tab === otherTarget.tab && target.button === otherTarget.button && target.pot === otherTarget.pot && target.house === otherTarget.house;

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
  isDone: boolean;
}

/** Most orders on the board at once. */
export const MAX_OPEN = 3;

export const createState = (spec: Spec): SessionState => ({
  clock: 0,
  runs: map(spec.orders, (order, index) => ({
    index,
    status: "queued",
    left: order.due,
    isLate: false,
    arrived: 0,
    route: order.kind === "make" ? (order.draft ?? []) : [],
  })),
  chosen: null,
  spare: spec.spare,
  wasted: 0,
  wrong: 0,
  late: 0,
  served: 0,
  pots: fromPairs(map(spec.pots ?? [], (pot) => [pot, []])),
  moving: 0,
  hover: null,
  isDone: false,
});

/** Orders on the board (open or on the way), by arrival. */
export const activeRuns = (state: SessionState) =>
  sortBy(filter(state.runs, ({ status }) => status === "open" || status === "moving"), ["arrived", "index"]);

export const penaltyOf = ({ late, wasted, wrong }: SessionState) => late + wasted + wrong;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  return [
    { label: labels.hudOrders, value: `${state.served}/${spec.orders.length}`, tone: "default" },
    { label: labels.hudSpare, value: String(state.spare), tone: match(state)
      .when(() => state.spare <= 0, () => "bad" as const)
      .when(() => state.spare === 1, () => "warn" as const)
      .otherwise(() => "default" as const) },
    { label: labels.hudLate, value: String(state.late), tone: state.late > 0 ? "warn" : "default" },
  ];
}
