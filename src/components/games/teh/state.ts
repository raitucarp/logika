import { map } from "lodash-es";
import type { HudItem } from "../engine";
import { keyOf, lineOf } from "./rules";
import type { Labels, Pair, Specification } from "./types";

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
  isBusy: boolean;
  isDone: boolean;
}

export function createState(specification: Specification): SessionState {
  const createRail = (pair: Pair) => keyOf(lineOf(pair));
  return {
    order: 0,
    rails: map(specification.rails ?? [], createRail),
    picked: [],
    aim: null,
    aimBy: "move",
    patience: specification.patience,
    mistakes: 0,
    aims: 0,
    reused: 0,
    isBusy: false,
    isDone: false,
  };
}

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudOrder, hudRails, hudMistakes, hudPatience } = labels;
  const { orders, par } = specification;
  const length = orders.length;
  return [
    { label: hudOrder, value: `${Math.min(state.order + 1, length)}/${length}` },
    { label: hudRails, value: `${state.aims}/${par}`, tone: state.aims > par ? "warn" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    {
      label: hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
  ];
}
