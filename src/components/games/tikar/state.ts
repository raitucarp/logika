import { compact, fromPairs, map, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import { cellsOf } from "./rules";
import { toolWords } from "./text";
import type { Cell, Labels, Order, Spec, ToolKind } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */
export interface SessionState {
  orderIx: number;
  /** Dyed crossings (keys "i,j"). */
  dyed: Set<string>;
  /** An old mat on the loom (decode orders) cannot be changed. */
  locked: boolean;
  tool: ToolKind;
  /** Tool whose plaque is hovered: its pattern is previewed on the mat. */
  preview: ToolKind | null;
  /** Drops of dye and stamp charges left. */
  uses: Partial<Record<ToolKind, number>>;
  chances: number;
  failed: number;
  elapsed: number;
  hover: Cell | null;
  /** Keyboard cursor on the loom. */
  cursor: Cell | null;
  /** Explanations of inspected crossings, re-shown on hover. */
  why: Map<string, string>;
  /** Readings of the current old mat already rejected. */
  wrong: number[];
  hoverKey: string;
  hinted: boolean;
  busy: boolean;
  done: boolean;
}

export const orderOf = (spec: Spec, state: SessionState): Order => spec.orders[state.orderIx];

/** The mat the loom starts an order with: plain, or the old mat to be read. */
export const startingMat = (spec: Spec, order: Order) => new Set(order.kind === "decode" ? cellsOf(spec, order.rule) : []);

export const createState = (spec: Spec): SessionState => ({
  orderIx: 0,
  dyed: startingMat(spec, spec.orders[0]),
  locked: spec.orders[0].kind === "decode",
  tool: "dot",
  preview: null,
  uses: fromPairs(map(spec.tools, (t) => [t.kind, t.uses])),
  chances: spec.chances,
  failed: 0,
  elapsed: 0,
  hover: null,
  cursor: null,
  why: new Map(),
  wrong: [],
  hoverKey: "",
  hinted: false,
  busy: false,
  done: false,
});

export const timeLeft = (spec: Spec, state: SessionState) => Math.max(0, spec.time - state.elapsed);

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const left = timeLeft(spec, state);
  const drops = state.uses.dot;
  const weaving = orderOf(spec, state).kind === "weave";
  return compact([
    { label: labels.hudOrder, value: `${state.orderIx + 1}/${spec.orders.length}` },
    drops !== undefined ? { label: labels.hudDye, value: `${drops}`, tone: drops <= 1 ? "warn" : "default" } : null,
    { label: labels.hudChances, value: `${state.chances}`, tone: state.chances <= 1 ? "bad" : "default" },
    { label: labels.hudTime, value: clock(left), tone: left <= 20 ? "bad" : "default" },
    weaving ? { label: labels.hudTool, value: toolWords(state.tool, labels).name, tone: state.tool === "dot" ? "default" : "good" } : null,
  ] satisfies (HudItem | null)[]);
}
