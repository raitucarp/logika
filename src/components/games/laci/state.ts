import { compact, fromPairs, map, range } from "lodash-es";
import type { HudItem } from "../engine";
import { blemishOf, codeOf, itemAt } from "./rules";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a visible drawer slot, a tray cell or a button. */
export interface Target {
  slot?: number;
  cell?: string;
  button?: "prev" | "next" | "aman";
}

/** Drawers and cells lit after a move. */
export interface Flash {
  drawers: number[];
  cells: string[];
  tone: "good" | "bad";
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
  busy: boolean;
  done: boolean;
}

/** The rack before the first step: drawers 0 … prefill − 1 filled by the zig-zag rule. */
function prefilled(spec: Spec) {
  const codes = range(spec.prefill ?? 0);
  const placed = fromPairs(map(codes, (c) => [c, [itemAt("zigzag", c) ?? ""]]));
  const cells = fromPairs(map(codes, (c) => [itemAt("zigzag", c) ?? "", c]));
  return { placed, cells };
}

export function createState(spec: Spec): SessionState {
  const pre = prefilled(spec);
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
    trust: spec.trust,
    mistakes: 0,
    slow: 0,
    gaps: 0,
    extra: 0,
    busy: false,
    done: false,
  };
}

/** Codes written on the tray from the start when it is a lookup table. */
export function knownCells(spec: Spec, cells: string[]) {
  if (!spec.tray?.known) return {};
  const scheme = spec.scheme === "tripel" ? "zigzag" : spec.scheme;
  return fromPairs(compact(map(cells, (id) => {
    const c = codeOf(scheme, id);
    return c === null ? null : [id, c];
  })));
}

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.slot === b.slot && a.cell === b.cell && a.button === b.button;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step];
  const blemish = blemishOf(state);
  const timer = state.timer === null ? null : Math.ceil(state.timer);
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: blemish === 0 ? "good" : blemish <= 3 ? "warn" : "bad" },
    step?.kind === "tata" ? { label: labels.hudLeft, value: String(step.items.length - state.item) } : null,
    spec.scheme === "bebas" ? { label: labels.hudGaps, value: String(state.gaps), tone: state.gaps > 0 ? "warn" : "default" } : null,
    step?.kind === "uji" ? { label: labels.hudSent, value: `${state.sent.length}/${step.par}`, tone: state.sent.length > step.par ? "warn" : "default" } : null,
    timer === null ? null : { label: labels.hudPatience, value: String(timer), tone: timer <= 0 ? "bad" : timer <= 8 ? "warn" : "default" },
  ] satisfies (HudItem | null)[]);
}
