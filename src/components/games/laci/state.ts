import { compact, fromPairs, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { blemishOf, codeOf, itemAt } from "./rules";
import type { Labels, Spec } from "./types";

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

/** The rack before the first step: drawers 0 … prefill − 1 filled by the zig-zag rule. */
function prefilled(spec: Spec) {
  const codes = range(spec.prefill ?? 0);
  const placed = fromPairs(map(codes, (code) => [code, [itemAt("zigzag", code) ?? ""]]));
  const cells = fromPairs(map(codes, (code) => [itemAt("zigzag", code) ?? "", code]));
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
    isBusy: false,
    isDone: false,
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

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.slot === otherTarget.slot && target.cell === otherTarget.cell && target.button === otherTarget.button;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTrust, hudBlemish, hudLeft, hudGaps, hudSent, hudPatience } = labels;
  const { steps, scheme } = spec;
  const step = steps[state.step];
  const blemish = blemishOf(state);
  const timer = state.timer === null ? null : Math.ceil(state.timer);
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: hudBlemish, value: String(blemish), tone: match(blemish)
      .returnType<"good" | "bad" | "default" | "warn" | undefined>()
      .when(() => blemish === 0, () => "good")
      .when(() => blemish <= 3, () => "warn")
      .otherwise(() => "bad") },
    step?.kind === "tata" ? { label: hudLeft, value: String(step.items.length - state.item) } : null,
    scheme === "bebas" ? { label: hudGaps, value: String(state.gaps), tone: state.gaps > 0 ? "warn" : "default" } : null,
    step?.kind === "uji" ? { label: hudSent, value: `${state.sent.length}/${step.par}`, tone: state.sent.length > step.par ? "warn" : "default" } : null,
    timer === null ? null : { label: hudPatience, value: String(timer), tone: match(timer)
      .returnType<"good" | "bad" | "default" | "warn" | undefined>()
      .when(() => timer <= 0, () => "bad")
      .when(() => timer <= 8, () => "warn")
      .otherwise(() => "default") },
  ] satisfies (HudItem | null)[]);
}
