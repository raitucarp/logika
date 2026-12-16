import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import type { GapPoint } from "./frac";
import type { Peg } from "./mark";
import type { Claim, Corner, Parity, Region } from "./rules";
import type { Labels, Spec, Step, Zone } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Tool = "below" | "above" | "test" | "flag";

/** What a pointer (or the keyboard cursor) points at. */
export interface Target {
  plaque?: string;
  /** The floor quarter under the pointer (laying) and the piece under it (cutting). */
  corner?: Corner;
  region?: Region;
  floor?: boolean;
  panel?: boolean;
  mark?: string;
  beam?: number;
}

export interface SessionState {
  step: number;
  zone: Zone;
  claim: Claim;
  placed: Corner[];
  /** The tile counts are on the sign. */
  revealed: boolean;
  /** Descent: the overlap and a bare corner picked for the next cut; the next claim guessed. */
  pickO: boolean;
  pickB: Corner | null;
  guessed: boolean;
  descents: number;
  need: number;
  /** Pairing: which claim, and what the pairing showed for floor and panel. */
  claimIdx: number;
  parF: Parity;
  parP: Parity;
  /** Ruler window (drawn numbers only; every rule uses exact fractions). */
  lo: number;
  hi: number;
  gap: GapPoint;
  /** Marks drawn now, every mark seen in this step, and the pegs planted. */
  marks: string[];
  seen: string[];
  pegs: Record<string, Peg>;
  flag: string | null;
  rounds: number;
  gold: boolean;
  cord: boolean;
  tool: Tool;
  hover: Target | null;
  flash: { ids: string[]; tone: "good" | "bad" } | null;
  trust: number;
  mistakes: number;
  /** Measuring cuts of this step and their par; extra = cuts over par and wasted moves, all steps. */
  cuts: number;
  par: number;
  extra: number;
  busy: boolean;
  done: boolean;
}

export const zoneOf = (spec: Spec, i: number): Zone => {
  const s: Step | undefined = spec.steps[i];
  if (!s) return "floor";
  if (s.kind === "choice") return i > 0 ? zoneOf(spec, i - 1) : "ruler";
  return s.kind === "sort" || s.kind === "least" || s.kind === "fill" ? "ruler" : "floor";
};

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    zone: zoneOf(spec, 0),
    claim: { m: 3, n: 2 },
    placed: [],
    revealed: false,
    pickO: false,
    pickB: null,
    guessed: false,
    descents: 0,
    need: 0,
    claimIdx: 0,
    parF: "unknown",
    parP: "unknown",
    lo: 0,
    hi: 2,
    gap: { kind: "root2" },
    marks: [],
    seen: [],
    pegs: {},
    flag: null,
    rounds: 0,
    gold: false,
    cord: false,
    tool: "test",
    hover: null,
    flash: null,
    trust: spec.trust,
    mistakes: 0,
    cuts: 0,
    par: 0,
    extra: 0,
    busy: false,
    done: false,
  };
}

/** A region as one comparable word (a bare corner keeps its corner). */
const regionKey = (r: Region | undefined) => (r === undefined ? "" : r.kind === "bare" ? `bare${r.corner}` : r.kind);

export const sameTarget = (x: Target | null, y: Target | null) =>
  !!x && !!y && x.plaque === y.plaque && x.corner === y.corner && x.floor === y.floor && x.panel === y.panel &&
  x.mark === y.mark && regionKey(x.region) === regionKey(y.region) && (x.beam === undefined) === (y.beam === undefined);

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step] ?? spec.steps[0];
  const ruler = step.kind === "sort" || step.kind === "least";
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    ruler ? { label: labels.hudCuts, value: `${state.cuts}/${state.par}`, tone: state.cuts > state.par ? "warn" : "default" } : null,
    step.kind === "descend" ? { label: labels.hudDescent, value: `${state.descents}/${state.need}` } : null,
    step.kind === "parity" ? { label: labels.hudClaim, value: `${Math.min(state.claimIdx + 1, step.claims.length)}/${step.claims.length}` } : null,
    step.kind === "least" && step.set.kind === "root2" ? { label: labels.hudRound, value: `${state.rounds}/${step.rounds}` } : null,
  ] satisfies (HudItem | null)[]);
}
