import { compact } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { GapPoint } from "./frac";
import type { Peg } from "./mark";
import type { Claim, Corner, Parity, Region } from "./rules";
import type { Labels, Spec, Step, Zone } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Tool = "below" | "above" | "test" | "flag";

/** What a pointer (or the keyboard cursor) points at. */
export interface Target {
  readonly plaque?: string;
  /** The floor quarter under the pointer (laying) and the piece under it (cutting). */
  readonly corner?: Corner;
  readonly region?: Region;
  readonly floor?: boolean;
  readonly panel?: boolean;
  readonly mark?: string;
  readonly beam?: number;
}

export interface SessionState {
  step: number;
  zone: Zone;
  claim: Claim;
  placed: Corner[];
  /** The tile counts are on the sign. */
  isRevealed: boolean;
  /** Descent: the overlap and a bare corner picked for the next cut; the next claim guessed. */
  isPickingO: boolean;
  pickB: Corner | null;
  isGuessed: boolean;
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
  isGolden: boolean;
  hasCord: boolean;
  tool: Tool;
  hover: Target | null;
  flash: { readonly ids: string[]; readonly tone: "good" | "bad" } | null;
  trust: number;
  mistakes: number;
  /** Measuring cuts of this step and their par; extra = cuts over par and wasted moves, all steps. */
  cuts: number;
  par: number;
  extra: number;
  isBusy: boolean;
  isDone: boolean;
}

export const zoneOf = (spec: Spec, index: number): Zone => {
  const step: Step | undefined = spec.steps[index];
  if (!step) return "floor";
  if (step.kind === "choice") return index > 0 ? zoneOf(spec, index - 1) : "ruler";
  return step.kind === "sort" || step.kind === "least" || step.kind === "fill" ? "ruler" : "floor";
};

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    zone: zoneOf(spec, 0),
    claim: { m: 3, n: 2 },
    placed: [],
    isRevealed: false,
    isPickingO: false,
    pickB: null,
    isGuessed: false,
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
    isGolden: false,
    hasCord: false,
    tool: "test",
    hover: null,
    flash: null,
    trust: spec.trust,
    mistakes: 0,
    cuts: 0,
    par: 0,
    extra: 0,
    isBusy: false,
    isDone: false,
  };
}

/** A region as one comparable word (a bare corner keeps its corner). */
const regionKey = (region: Region | undefined) =>
  match(region)
    .with(undefined, () => "")
    .with({ kind: "bare" }, ({ corner }) => `bare${corner}`)
    .otherwise(({ kind }) => kind);

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.plaque === otherTarget.plaque && target.corner === otherTarget.corner && target.floor === otherTarget.floor && target.panel === otherTarget.panel &&
  target.mark === otherTarget.mark && regionKey(target.region) === regionKey(otherTarget.region) && (target.beam === undefined) === (otherTarget.beam === undefined);

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTrust, hudMistakes, hudCuts, hudDescent, hudClaim, hudRound } = labels;
  const { steps } = spec;
  const step = steps[state.step] ?? steps[0];
  const hasRuler = step.kind === "sort" || step.kind === "least";
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    hasRuler ? { label: hudCuts, value: `${state.cuts}/${state.par}`, tone: state.cuts > state.par ? "warn" : "default" } : null,
    step.kind === "descend" ? { label: hudDescent, value: `${state.descents}/${state.need}` } : null,
    step.kind === "parity" ? { label: hudClaim, value: `${Math.min(state.claimIdx + 1, step.claims.length)}/${step.claims.length}` } : null,
    step.kind === "least" && step.set.kind === "root2" ? { label: hudRound, value: `${state.rounds}/${step.rounds}` } : null,
  ] satisfies (HudItem | null)[]);
}
