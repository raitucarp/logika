import { compact, mapValues } from "lodash-es";
import type { HudItem } from "../engine";
import { apply } from "./rulebook";
import { fleetOf, sourceIsle, type Link } from "./rules";
import { member } from "./sets";
import type { Isle, Labels, Side, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a boat, a berth, a plaque or a page button. */
export interface Target {
  boat?: { isle: Isle; id: string };
  berth?: { isle: Isle; id: string };
  plaque?: string;
  page?: -1 | 1;
}

/** Berths lit after a move, per island. */
export interface Flash {
  a: string[];
  b: string[];
  tone: "good" | "bad";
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
  bump: { boat: string; berth: string } | null;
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
  busy: boolean;
  done: boolean;
}

/** Moorings of the fixed plans (the bonus): every drawn boat sails by its rule. */
function fixedMoor(spec: Spec, side: Side) {
  const rule = spec.fixed?.[side];
  if (!rule) return {};
  const other = fleetOf(spec, side === "ab" ? "b" : "a").kind;
  const boats = fleetOf(spec, sourceIsle(side)).items;
  return Object.fromEntries(compact(boats.map((x) => {
    const to = apply(rule, x);
    return to !== null && member(other, to) ? [x, to] : null;
  })));
}

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    moor: { ab: fixedMoor(spec, "ab"), ba: fixedMoor(spec, "ba") },
    lost: { ab: [], ba: [] },
    selected: null,
    bump: null,
    offset: 0,
    hover: null,
    flash: null,
    tried: [],
    ask: 0,
    links: [],
    trust: spec.trust,
    mistakes: 0,
    moves: 0,
    wasted: 0,
    busy: false,
    done: false,
  };
}

export const sameTarget = (x: Target | null, y: Target | null) =>
  !!x && !!y && x.plaque === y.plaque && x.page === y.page &&
  x.boat?.id === y.boat?.id && x.boat?.isle === y.boat?.isle &&
  x.berth?.id === y.berth?.id && x.berth?.isle === y.berth?.isle;

/** Copy of the moorings (so a refused rule can be rolled back). */
export const cloneMoor = (m: SessionState["moor"]) => mapValues(m, (x) => ({ ...x })) as SessionState["moor"];

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step] ?? spec.steps[0];
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    step.kind === "plan" ? { label: labels.hudMoves, value: `${state.moves}/${step.par}`, tone: state.moves > step.par ? "warn" : "default" } : null,
    step.kind === "chain" ? { label: labels.hudChain, value: `${Math.min(state.ask + 1, step.asks.length)}/${step.asks.length}` } : null,
  ] satisfies (HudItem | null)[]);
}
