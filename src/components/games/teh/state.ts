import { map } from "lodash-es";
import type { HudItem } from "../engine";
import { keyOf, lineOf } from "./rules";
import type { Labels, Pair, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export interface SessionState {
  /** Index of the current order. */
  order: number;
  /** Laid rails, by the key of their line's simplest blend. */
  rails: string[];
  /** Picked bushes, by key. */
  picked: string[];
  /** The aimed lattice point (by hover, tap or keys), if any. */
  aim: Pair | null;
  /** How the aim was set: a tap aims first and sends on the second tap. */
  aimBy: "move" | "tap" | "key";
  patience: number;
  mistakes: number;
  /** New rails laid. */
  aims: number;
  /** Orders served on a rail that was already laid. */
  reused: number;
  busy: boolean;
  done: boolean;
}

export function createState(spec: Spec): SessionState {
  return {
    order: 0,
    rails: map(spec.rails ?? [], (p) => keyOf(lineOf(p))),
    picked: [],
    aim: null,
    aimBy: "move",
    patience: spec.patience,
    mistakes: 0,
    aims: 0,
    reused: 0,
    busy: false,
    done: false,
  };
}

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const n = spec.orders.length;
  return [
    { label: labels.hudOrder, value: `${Math.min(state.order + 1, n)}/${n}` },
    { label: labels.hudRails, value: `${state.aims}/${spec.par}`, tone: state.aims > spec.par ? "warn" : "default" },
    { label: labels.hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
  ];
}
