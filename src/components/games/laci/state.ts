import { compact, constant, fromPairs, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { blemishOf } from "./rules";
import { codeOf, itemAt } from "./cabinet-codes";
import type { Labels, Specification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a visible drawer slot, a tray cell or a button. */
export interface Target {
  readonly slot?: number;
  readonly cell?: string;
  readonly button?: "prev" | "next" | "aman";
}

/** Drawers and cells lit after a move. */
export interface Flash {
  readonly drawers: number[];
  readonly cells: string[];
  readonly tone: "good" | "bad";
}

export interface SessionState {
  step: number;
  /** Next item of a delivery. */
  item: number;
  /** Drawer code → items inside (in the order they came). */
  placed: Record<number, string[]>;
  /** Tray cell → the code written on it. */
  cellCodes: Record<string, number>;
  /** Drawers opened right on a closed rack. */
  opened: number[];
  /** First visible drawer. */
  offset: number;
  /** Clicks done of a decode order (triples take two). */
  chain: number;
  /** Tray cells sent through the candidate rule. */
  sent: string[];
  /** Seconds left before Bu Darmi grows impatient (null: no order waiting). */
  timer: number | null;
  hover: Target | null;
  flash: Flash | null;
  trust: number;
  mistakes: number;
  slow: number;
  gaps: number;
  extra: number;
  isBusy: boolean;
  isDone: boolean;
}

const fillZigzagDrawer = (code: number): [number, string[]] => [code, [itemAt("zigzag", code) ?? ""]];
const createCell = (code: number): [string, number] => [itemAt("zigzag", code) ?? "", code];

/** The rack before the first step: drawers 0 … prefill − 1 filled by the zig-zag rule. */
function prefilled(specification: Specification) {
  const codes = range(specification.prefill ?? 0);
  const placed = fromPairs(map(codes, fillZigzagDrawer));
  const cells = fromPairs(map(codes, createCell));
  return { placed, cells };
}

export function createState(specification: Specification): SessionState {
  const pre = prefilled(specification);
  return {
    step: 0,
    item: 0,
    placed: pre.placed,
    cellCodes: pre.cells,
    opened: [],
    offset: 0,
    chain: 0,
    sent: [],
    timer: null,
    hover: null,
    flash: null,
    trust: specification.trust,
    mistakes: 0,
    slow: 0,
    gaps: 0,
    extra: 0,
    isBusy: false,
    isDone: false,
  };
}

/** Codes written on the tray from the start when it is a lookup table. */
export function knownCells(specification: Specification, cells: string[]) {
  if (!specification.tray?.known) return {};
  const scheme = specification.scheme === "tripel" ? "zigzag" : specification.scheme;
  const createKnownCell = (id: string) => {
    const code = codeOf(scheme, id);
    return code === null ? null : [id, code];
  };
  return fromPairs(compact(map(cells, createKnownCell)));
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.slot === otherTarget.slot &&
  target.cell === otherTarget.cell &&
  target.button === otherTarget.button;

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTrust, hudBlemish, hudLeft, hudGaps, hudSent, hudPatience } = labels;
  const { steps, scheme } = specification;
  const step = steps[state.step];
  const blemish = blemishOf(state);
  const timer = state.timer === null ? null : Math.ceil(state.timer);
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: hudTrust, value: `${state.trust}/${specification.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    {
      label: hudBlemish,
      value: String(blemish),
      tone: match(blemish)
        .returnType<"good" | "bad" | "default" | "warn" | undefined>()
        .when(constant(blemish === 0), constant("good"))
        .when(constant(blemish <= 3), constant("warn"))
        .otherwise(constant("bad")),
    },
    step?.kind === "tata" ? { label: hudLeft, value: String(step.items.length - state.item) } : null,
    scheme === "bebas"
      ? { label: hudGaps, value: String(state.gaps), tone: state.gaps > 0 ? "warn" : "default" }
      : null,
    step?.kind === "uji"
      ? {
          label: hudSent,
          value: `${state.sent.length}/${step.targetSends}`,
          tone: state.sent.length > step.targetSends ? "warn" : "default",
        }
      : null,
    timer === null
      ? null
      : {
          label: hudPatience,
          value: String(timer),
          tone: match(timer)
            .returnType<"good" | "bad" | "default" | "warn" | undefined>()
            .when(constant(timer <= 0), constant("bad"))
            .when(constant(timer <= 8), constant("warn"))
            .otherwise(constant("default")),
        },
  ] satisfies (HudItem | null)[]);
}
