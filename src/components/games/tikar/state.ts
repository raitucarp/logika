import { compact, fromPairs, map, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import { cellsOf } from "./rules";
import { toolWords } from "./text";
import type { Cell, Labels, Order, Specification, ToolKind, ToolSpecification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */
export interface SessionState {
  orderIndex: number;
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

export const orderOf = ({ orders }: Specification, { orderIndex }: SessionState): Order => orders[orderIndex];

/** The mat the loom starts an order with: plain, or the old mat to be read. */
export const startingMaterial = (specification: Specification, { kind, rule }: Order) =>
  new Set(kind === "decode" ? cellsOf(specification, rule) : []);

export const createState = (specification: Specification): SessionState => {
  const readToolUses = ({ kind, uses }: ToolSpecification): [ToolKind, number] => [kind, uses];
  return {
    orderIndex: 0,
    dyed: startingMaterial(specification, specification.orders[0]),
    isLocked: specification.orders[0].kind === "decode",
    tool: "dot",
    preview: null,
    uses: fromPairs(map(specification.tools, readToolUses)),
    chances: specification.chances,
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
  };
};

export const timeLeft = ({ time }: Specification, { elapsed }: SessionState) => Math.max(0, time - elapsed);

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudOrder, hudDye, hudChances, hudTime, hudTool } = labels;
  const left = timeLeft(specification, state);
  const drops = state.uses.dot;
  const isWeaving = orderOf(specification, state).kind === "weave";
  return compact([
    { label: hudOrder, value: `${state.orderIndex + 1}/${specification.orders.length}` },
    drops !== undefined ? { label: hudDye, value: `${drops}`, tone: drops <= 1 ? "warn" : "default" } : null,
    { label: hudChances, value: `${state.chances}`, tone: state.chances <= 1 ? "bad" : "default" },
    { label: hudTime, value: clock(left), tone: left <= 20 ? "bad" : "default" },
    isWeaving
      ? { label: hudTool, value: toolWords(state.tool, labels).name, tone: state.tool === "dot" ? "default" : "good" }
      : null,
  ] satisfies (HudItem | null)[]);
}
