import { compact, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import type { OrderInfo } from "./order";
import { startWork, type Work } from "./work";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  peg?: string;
  tool?: number;
  spool?: string;
  thread?: string;
  action?: "antar" | "urai";
  card?: boolean;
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
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec, first: OrderInfo): SessionState => ({
  order: 0,
  work: startWork(first),
  history: [],
  marked: [],
  uses: 0,
  totalUses: 0,
  threads: spec.threads,
  mistakes: 0,
  hover: null,
  time: spec.time ?? null,
  busy: false,
  done: false,
});

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.peg === b.peg && a.tool === b.tool && a.spool === b.spool && a.thread === b.thread && a.action === b.action && a.card === b.card;

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, info: OrderInfo, state: SessionState, labels: Labels): HudItem[] {
  const par = info.spec.par;
  return compact([
    { label: labels.hudThreads, value: `${state.threads}/${spec.threads}`, tone: state.threads <= 2 ? "bad" : "default" },
    { label: labels.hudOrder, value: `${state.order + 1}/${spec.orders.length}` },
    { label: labels.hudUses, value: `${state.uses}/${par}`, tone: state.uses > par ? "warn" : "default" },
    state.time !== null ? { label: labels.hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
