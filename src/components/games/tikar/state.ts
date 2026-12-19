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
  isLocked: boolean;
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
  readonly why: Map<string, string>;
  /** Readings of the current old mat already rejected. */
  wrong: number[];
  hoverKey: string;
  isHinted: boolean;
  isBusy: boolean;
  isDone: boolean;
}

export const orderOf = ({ orders }: Spec, { orderIx }: SessionState): Order => orders[orderIx];

/** The mat the loom starts an order with: plain, or the old mat to be read. */
export const startingMat = (spec: Spec, { kind, rule }: Order) => new Set(kind === "decode" ? cellsOf(spec, rule) : []);

export const createState = (spec: Spec): SessionState => ({
  orderIx: 0,
  dyed: startingMat(spec, spec.orders[0]),
  isLocked: spec.orders[0].kind === "decode",
  tool: "dot",
  preview: null,
  uses: fromPairs(map(spec.tools, ({ kind, uses }) => [kind, uses])),
  chances: spec.chances,
  failed: 0,
  elapsed: 0,
  hover: null,
  cursor: null,
  why: new Map(),
  wrong: [],
  hoverKey: "",
  isHinted: false,
  isBusy: false,
  isDone: false,
});

export const timeLeft = ({ time }: Spec, { elapsed }: SessionState) => Math.max(0, time - elapsed);

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudOrder, hudDye, hudChances, hudTime, hudTool } = labels;
  const left = timeLeft(spec, state);
  const drops = state.uses.dot;
  const isWeaving = orderOf(spec, state).kind === "weave";
  return compact([
    { label: hudOrder, value: `${state.orderIx + 1}/${spec.orders.length}` },
    drops !== undefined ? { label: hudDye, value: `${drops}`, tone: drops <= 1 ? "warn" : "default" } : null,
    { label: hudChances, value: `${state.chances}`, tone: state.chances <= 1 ? "bad" : "default" },
    { label: hudTime, value: clock(left), tone: left <= 20 ? "bad" : "default" },
    isWeaving ? { label: hudTool, value: toolWords(state.tool, labels).name, tone: state.tool === "dot" ? "default" : "good" } : null,
  ] satisfies (HudItem | null)[]);
}
