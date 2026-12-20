import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import type { GapPoint } from "./fraction";
import type { Peg } from "./mark";
import type { Claim, Corner, Parity } from "./rules";
import type { Labels, Specification, Step, Zone } from "./types";
import type { Target } from "./state-targets";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Tool = "below" | "above" | "test" | "flag";

export interface SessionState {
  step: number;
  zone: Zone;
  claim: Claim;
  placed: Corner[];
  /** The tile counts are on the sign. */
  isRevealed: boolean;
  /** Descent: the overlap and a bare corner picked for the next cut; the next claim guessed. */
  isPickingOverlap: boolean;
  pickedCorner: Corner | null;
  isGuessed: boolean;
  descents: number;
  need: number;
  /** Pairing: which claim, and what the pairing showed for floor and panel. */
  claimIndex: number;
  floorParity: Parity;
  panelParity: Parity;
  /** Ruler window (drawn numbers only; every rule uses exact fractions). */
  low: number;
  high: number;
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

export const zoneOf = (specification: Specification, index: number): Zone => {
  const step: Step | undefined = specification.steps[index];
  if (!step) return "floor";
  if (step.kind === "choice") return index > 0 ? zoneOf(specification, index - 1) : "ruler";
  return step.kind === "sort" || step.kind === "least" || step.kind === "fill" ? "ruler" : "floor";
};

export function createState(specification: Specification): SessionState {
  return {
    step: 0,
    zone: zoneOf(specification, 0),
    claim: { floorSide: 3, panelSide: 2 },
    placed: [],
    isRevealed: false,
    isPickingOverlap: false,
    pickedCorner: null,
    isGuessed: false,
    descents: 0,
    need: 0,
    claimIndex: 0,
    floorParity: "unknown",
    panelParity: "unknown",
    low: 0,
    high: 2,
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
    trust: specification.trust,
    mistakes: 0,
    cuts: 0,
    par: 0,
    extra: 0,
    isBusy: false,
    isDone: false,
  };
}

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTrust, hudMistakes, hudCuts, hudDescent, hudClaim, hudRound } = labels;
  const { steps } = specification;
  const step = steps[state.step] ?? steps[0];
  const hasRuler = step.kind === "sort" || step.kind === "least";
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: hudTrust, value: `${state.trust}/${specification.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    hasRuler
      ? { label: hudCuts, value: `${state.cuts}/${state.par}`, tone: state.cuts > state.par ? "warn" : "default" }
      : null,
    step.kind === "descend" ? { label: hudDescent, value: `${state.descents}/${state.need}` } : null,
    step.kind === "parity"
      ? { label: hudClaim, value: `${Math.min(state.claimIndex + 1, step.claims.length)}/${step.claims.length}` }
      : null,
    step.kind === "least" && step.set.kind === "root2"
      ? { label: hudRound, value: `${state.rounds}/${step.rounds}` }
      : null,
  ] satisfies (HudItem | null)[]);
}
