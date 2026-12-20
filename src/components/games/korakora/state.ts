import { compact, mapValues } from "lodash-es";
import type { HudItem } from "../engine";
import { apply } from "./rulebook";
import { fleetOf, sourceIsle, type Link } from "./rules";
import { member } from "./sets";
import type { Isle, Labels, Side, Specification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a boat, a berth, a plaque or a page button. */
export interface Target {
  readonly boat?: { readonly isle: Isle; readonly id: string };
  readonly berth?: { readonly isle: Isle; readonly id: string };
  readonly plaque?: string;
  readonly page?: -1 | 1;
}

/** Berths lit after a move, per island. */
export interface Flash {
  readonly first: string[];
  readonly second: string[];
  readonly tone: "good" | "bad";
}

export interface SessionState {
  step: number;
  /** Per side: boat → berth it is moored at (or sent to by a rule). */
  moor: Record<Side, Record<string, string>>;
  /** Per side: boats a rule found no berth for. */
  lost: Record<Side, string[]>;
  /** The boat waiting for a berth click. */
  selected: string | null;
  /** A boat bumping into a berth for a moment (a refused move). */
  bump: { readonly boat: string; readonly berth: string } | null;
  /** First visible slot. */
  offset: number;
  hover: Target | null;
  flash: Flash | null;
  /** Cards tried in this rule step (they turn grey). */
  tried: number[];
  /** Bonus: which asked boat, and the chain traced so far (the boat itself first). */
  ask: number;
  links: Link[];
  trust: number;
  mistakes: number;
  moves: number;
  wasted: number;
  isBusy: boolean;
  isDone: boolean;
}

/** Moorings of the fixed plans (the bonus): every drawn boat sails by its rule. */
function fixedMoor(specification: Specification, side: Side) {
  const rule = specification.fixed?.[side];
  if (!rule) return {};
  const other = fleetOf(specification, side === "ab" ? "second" : "first").kind;
  const boats = fleetOf(specification, sourceIsle(side)).items;
  const pairBoatWithBerth = (boat: string) => {
    const to = apply(rule, boat);
    return to !== null && member(other, to) ? [boat, to] : null;
  };
  return Object.fromEntries(compact(boats.map(pairBoatWithBerth)));
}

export function createState(specification: Specification): SessionState {
  return {
    step: 0,
    moor: { ab: fixedMoor(specification, "ab"), ba: fixedMoor(specification, "ba") },
    lost: { ab: [], ba: [] },
    selected: null,
    bump: null,
    offset: 0,
    hover: null,
    flash: null,
    tried: [],
    ask: 0,
    links: [],
    trust: specification.trust,
    mistakes: 0,
    moves: 0,
    wasted: 0,
    isBusy: false,
    isDone: false,
  };
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.plaque === otherTarget.plaque &&
  target.page === otherTarget.page &&
  target.boat?.id === otherTarget.boat?.id &&
  target.boat?.isle === otherTarget.boat?.isle &&
  target.berth?.id === otherTarget.berth?.id &&
  target.berth?.isle === otherTarget.berth?.isle;

const copyMoorings = (entry: Record<string, string>) => ({ ...entry });

/** Copy of the moorings (so a refused rule can be rolled back). */
export const cloneMoor = (moorings: SessionState["moor"]) => mapValues(moorings, copyMoorings);

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTrust, hudMistakes, hudMoves, hudChain } = labels;
  const { steps } = specification;
  const step = steps[state.step] ?? steps[0];
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: hudTrust, value: `${state.trust}/${specification.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    step.kind === "plan"
      ? {
          label: hudMoves,
          value: `${state.moves}/${step.targetMoves}`,
          tone: state.moves > step.targetMoves ? "warn" : "default",
        }
      : null,
    step.kind === "chain"
      ? { label: hudChain, value: `${Math.min(state.ask + 1, step.asks.length)}/${step.asks.length}` }
      : null,
  ] satisfies (HudItem | null)[]);
}
