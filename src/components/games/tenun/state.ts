import { compact, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import type { OrderInfo } from "./order";
import { startWork, type Work } from "./work";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly peg?: string;
  readonly tool?: number;
  readonly spool?: string;
  readonly thread?: string;
  readonly action?: "antar" | "urai";
  readonly card?: boolean;
}

export interface SessionState {
  order: number;
  work: Work;
  /** Bench states before each tool use or load (Urai pops one). */
  history: Work[];
  /** Pegs of the set A. */
  marked: string[];
  /** Tool uses in this order and in the whole level. */
  uses: number;
  totalUses: number;
  threads: number;
  mistakes: number;
  hover: Target | null;
  time: number | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ threads, time }: Spec, first: OrderInfo): SessionState => ({
  order: 0,
  work: startWork(first),
  history: [],
  marked: [],
  uses: 0,
  totalUses: 0,
  threads,
  mistakes: 0,
  hover: null,
  time: time ?? null,
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.peg === otherTarget.peg && target.tool === otherTarget.tool && target.spool === otherTarget.spool && target.thread === otherTarget.thread && target.action === otherTarget.action && target.card === otherTarget.card;

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, info: OrderInfo, state: SessionState, labels: Labels): HudItem[] {
  const { hudThreads, hudOrder, hudUses, hudTime } = labels;
  const { par } = info.spec;
  return compact([
    { label: hudThreads, value: `${state.threads}/${spec.threads}`, tone: state.threads <= 2 ? "bad" : "default" },
    { label: hudOrder, value: `${state.order + 1}/${spec.orders.length}` },
    { label: hudUses, value: `${state.uses}/${par}`, tone: state.uses > par ? "warn" : "default" },
    state.time !== null ? { label: hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
