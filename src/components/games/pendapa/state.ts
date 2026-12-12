import { ceil, compact, some } from "lodash-es";
import type { HudItem } from "../engine";
import type { BasketId } from "./crate";
import { nameOf } from "./text";
import type { Labels, Spec, Station } from "./types";

/** What a pointer or the keyboard cursor can point at. */
export interface Target {
  token?: string;
  basket?: BasketId;
  station?: Station;
  tile?: string;
  slot?: number;
  gong?: boolean;
  grand?: boolean;
}

/** Mutable session state (kept in the session closure). */
export interface SessionState {
  task: number;
  trust: number;
  mistakes: number;
  elapsed: number;
  /** Tray token held for packing (stays held until another is picked). */
  holding: string | null;
  small: string[];
  big: string[];
  /** Tokens clicked so far while reading a box. */
  reading: string[];
  /** Tile ids in the three sentence slots. */
  slots: (string | null)[];
  hover: Target | null;
  cursor: number;
  /** Hover explanations wait until this time, so feedback toasts stay readable. */
  quietUntil: number;
  seen: string[];
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  task: 0,
  trust: spec.trust,
  mistakes: 0,
  elapsed: 0,
  holding: null,
  small: [],
  big: [],
  reading: [],
  slots: [null, null, null],
  hover: null,
  cursor: -1,
  quietUntil: 0,
  seen: [],
  busy: false,
  done: false,
});

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a &&
  !!b &&
  a.token === b.token &&
  a.basket === b.basket &&
  a.station === b.station &&
  a.tile === b.tile &&
  a.slot === b.slot &&
  a.gong === b.gong &&
  a.grand === b.grand;

export const timeLeft = (spec: Spec, state: SessionState) => Math.max(0, ceil(spec.seconds - state.elapsed));

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const left = timeLeft(spec, state);
  const packs = some(spec.tasks, { kind: "pack" });
  return compact<HudItem>([
    { label: labels.hudTask, value: `${Math.min(state.task + 1, spec.tasks.length)}/${spec.tasks.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudTime, value: `${left} ${labels.seconds}`, tone: left <= 20 ? "warn" : "default" },
    packs ? { label: labels.hudHolding, value: state.holding ? nameOf(spec, state.holding) : labels.none } : null,
  ]);
}
