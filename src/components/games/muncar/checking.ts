import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { IsoStage } from "../engine";
import { crateAt, inWindow } from "./board";
import { check, costs } from "./checks";
import type { Flow } from "./flow";
import type { Plan } from "./plan";
import type { CheckItem, SessionState, Target } from "./state";
import { fill, pairVars, slipTex } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Mbah Sumi's ledger: press "Cek", then pick two things (crates, pads, far
 * stalls or any tile of the window). She answers with the sums a + d and
 * c + b. Checks she can answer without adding (the same slip twice, a check
 * already done the other way round, two matches that chain) are free, and
 * she says which property made them free. A bare shed number is no slip:
 * it cannot be checked until it is written as one.
 */
export function createChecking(stage: IsoStage, spec: Spec, labels: Labels, state: SessionState, flow: Flow, plan: () => Plan | null) {
  const { idle, toast, sync, at } = flow;
  const { tally } = state;
  const { checkStart, checkBare, checkYes, checkNo, checkAgain, checkReflexive, checkSymmetric, checkTransitive, checkOver, checkFloatYes, checkFloatNo, checkSecond } = labels;
  const { palette } = stage;
  const toggle = () => {
    if (!idle()) return;
    state.checking = state.checking ? null : { first: null };
    state.shedPick = null;
    if (state.checking) toast(checkStart, "info");
    sync();
  };

  /** The thing under a tap, as a check item. */
  const itemOf = (target: Target): CheckItem | null => {
    const { far, tile } = target;
    if (target.shed !== undefined) return { slip: null, n: (spec.shed ?? [])[target.shed], at: plan()?.shed[target.shed] ?? [0, 0] };
    if (far !== undefined) return { slip: (spec.far ?? [])[far], at: plan()?.far[far]?.at ?? [0, 0] };
    if (!tile) return null;
    const crate = crateAt(state.board, tile);
    if (crate) return { slip: crate.at, at: crate.at };
    return inWindow(spec, tile) ? { slip: tile, at: tile } : null;
  };

  const answer = (first: CheckItem, second: CheckItem) => {
    const { slip } = first;
    state.checking = null;
    const bare = match(slip)
      .when(() => slip === null, () => first)
      .when(() => second.slip === null, () => second)
      .otherwise(() => null);
    if (bare || !slip || !second.slip) return toast(fill(checkBare, { n: bare?.n ?? 0, r: slipTex(labels, [bare?.n ?? 0, 0]) }), "info");
    const verdict = check(state.log, slip, second.slip);
    state.log = [...state.log, { p: slip, q: second.slip, isOk: verdict.isOk }];
    if (costs(verdict)) tally.checks += 1;
    const vars = { ...pairVars(labels, slip, second.slip), r: verdict.via ? slipTex(labels, verdict.via) : "" };
    const base = match(verdict.how)
      .with("computed", () => (verdict.isOk ? checkYes : checkNo))
      .with("again", () => checkAgain)
      .with("reflexive", () => checkReflexive)
      .with("symmetric", () => checkSymmetric)
      .with("transitive", () => checkTransitive)
      .exhaustive();
    const over = costs(verdict) && tally.checks > spec.checks ? ` ${checkOver}` : "";
    const sums = fill(verdict.isOk ? checkFloatYes : checkFloatNo, { l: verdict.left, r: verdict.right });
    floatText(stage, at(second.at, 1.4), sums, verdict.isOk ? palette.sage : palette.soga);
    toast(`${fill(base, { ...vars, ok: verdict.isOk ? "\\sim" : "\\not\\sim" })}${over}`, verdict.isOk ? "good" : "info");
  };

  /** A tap while checking: the first item, then the second (which answers). */
  const pick = (target: Target) => {
    const item = itemOf(target);
    if (!state.checking || !item) return;
    const { first } = state.checking;
    if (!first) {
      state.checking = { first: item };
      toast(checkSecond, "info");
    } else answer(first, item);
    sync();
  };

  return { toggle, pick };
}

export type Checking = ReturnType<typeof createChecking>;
