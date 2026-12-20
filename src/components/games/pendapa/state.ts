import { ceil, compact, some } from "lodash-es";
import type { HudItem } from "../engine";
import type { BasketId } from "./crate";
import { nameOf } from "./text";
import type { Labels, Specification, Station } from "./types";

/** What a pointer or the keyboard cursor can point at. */
export interface Target {
  readonly token?: string;
  readonly basket?: BasketId;
  readonly station?: Station;
  readonly tile?: string;
  readonly slot?: number;
  readonly gong?: boolean;
  readonly grand?: boolean;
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
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ trust }: Specification): SessionState => ({
  task: 0,
  trust,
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
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.token === otherTarget.token &&
  target.basket === otherTarget.basket &&
  target.station === otherTarget.station &&
  target.tile === otherTarget.tile &&
  target.slot === otherTarget.slot &&
  target.gong === otherTarget.gong &&
  target.grand === otherTarget.grand;

export const timeLeft = ({ seconds }: Specification, { elapsed }: SessionState) => Math.max(0, ceil(seconds - elapsed));

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudTask, hudTrust, hudTime, seconds, hudHolding, none } = labels;
  const { tasks } = specification;
  const left = timeLeft(specification, state);
  const hasPacks = some(tasks, { kind: "pack" });
  return compact<HudItem>([
    { label: hudTask, value: `${Math.min(state.task + 1, tasks.length)}/${tasks.length}` },
    { label: hudTrust, value: `${state.trust}/${specification.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: hudTime, value: `${left} ${seconds}`, tone: left <= 20 ? "warn" : "default" },
    hasPacks ? { label: hudHolding, value: state.holding ? nameOf(specification, state.holding) : none } : null,
  ]);
}
