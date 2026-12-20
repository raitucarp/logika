import { constant, filter, fromPairs, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { Labels, Specification, Order } from "./types";

interface CreateOrderRunResult {
  index: number;
  status: "queued";
  left: number;
  isLate: false;
  arrived: number;
  route: string[];
}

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
  !!target &&
  !!otherTarget &&
  target.station === otherTarget.station &&
  target.tab === otherTarget.tab &&
  target.button === otherTarget.button &&
  target.pot === otherTarget.pot &&
  target.house === otherTarget.house;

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

const createOrderRun = (order: Order, index: number): CreateOrderRunResult => ({
  index,
  status: "queued",
  left: order.due,
  isLate: false,
  arrived: 0,
  route: order.kind === "make" ? (order.draft ?? []) : [],
});
const createPot = (pot: string): [string, never[]] => [pot, []];

export const createState = (specification: Specification): SessionState => ({
  clock: 0,
  runs: map(specification.orders, createOrderRun),
  chosen: null,
  spare: specification.spare,
  wasted: 0,
  wrong: 0,
  late: 0,
  served: 0,
  pots: fromPairs(map(specification.pots ?? [], createPot)),
  moving: 0,
  hover: null,
  isDone: false,
});

const isOpenOrMoving = ({ status }: OrderRun) => status === "open" || status === "moving";

/** Orders on the board (open or on the way), by arrival. */
export const activeRuns = (state: SessionState) => sortBy(filter(state.runs, isOpenOrMoving), ["arrived", "index"]);

export const penaltyOf = ({ late, wasted, wrong }: SessionState) => late + wasted + wrong;

const whenSpareBelowZero = () => "bad" as const;
const whenSpareOfOne = () => "warn" as const;
const otherwiseTone = () => "default" as const;

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  return [
    { label: labels.hudOrders, value: `${state.served}/${specification.orders.length}`, tone: "default" },
    {
      label: labels.hudSpare,
      value: String(state.spare),
      tone: match(state)
        .when(constant(state.spare <= 0), whenSpareBelowZero)
        .when(constant(state.spare === 1), whenSpareOfOne)
        .otherwise(otherwiseTone),
    },
    { label: labels.hudLate, value: String(state.late), tone: state.late > 0 ? "warn" : "default" },
  ];
}
