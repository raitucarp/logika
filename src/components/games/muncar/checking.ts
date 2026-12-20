import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { IsometricStage } from "../engine";
import { crateAt, inWindow } from "./board";
import { check, costs } from "./checks";
import type { Flow } from "./flow";
import type { Plan } from "./plan";
import type { CheckItem, SessionState, Target } from "./state";
import { fill, pairVariables, slipTex } from "./text";
import type { Labels, Specification } from "./types";
import { constant } from "lodash-es";

type PlanFunction = () => Plan | null;

/**
 * Mbah Sumi's ledger: press "Cek", then pick two things (crates, pads, far
 * stalls or any tile of the window). She answers with the sums a + d and
 * c + b. Checks she can answer without adding (the same slip twice, a check
 * already done the other way round, two matches that chain) are free, and
 * she says which property made them free. A bare shed number is no slip:
 * it cannot be checked until it is written as one.
 */
export function createChecking(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  plan: PlanFunction
) {
  const { idle, toast, synchronize, at } = flow;
  const { tally } = state;
  const {
    checkStart,
    checkBare,
    checkYes,
    checkNo,
    checkAgain,
    checkReflexive,
    checkSymmetric,
    checkTransitive,
    checkOver,
    checkFloatYes,
    checkFloatNo,
    checkSecond,
  } = labels;
  const { palette } = stage;
  const toggle = () => {
    if (!idle()) return;
    state.checking = state.checking ? null : { first: null };
    state.shedPick = null;
    if (state.checking) toast(checkStart, "info");
    synchronize();
  };

  /** The thing under a tap, as a check item. */
  const itemOf = (target: Target): CheckItem | null => {
    const { far, tile } = target;
    if (target.shed !== undefined)
      return {
        slip: null,
        shedNumber: (specification.shed ?? [])[target.shed],
        at: plan()?.shed[target.shed] ?? [0, 0],
      };
    if (far !== undefined) return { slip: (specification.far ?? [])[far], at: plan()?.far[far]?.at ?? [0, 0] };
    if (!tile) return null;
    const crate = crateAt(state.board, tile);
    if (crate) return { slip: crate.at, at: crate.at };
    return inWindow(specification, tile) ? { slip: tile, at: tile } : null;
  };

  const answer = (first: CheckItem, second: CheckItem) => {
    const { slip } = first;
    state.checking = null;
    const bare = match(slip)
      .when(constant(slip === null), constant(first))
      .when(constant(second.slip === null), constant(second))
      .otherwise(constant(null));
    if (bare || !slip || !second.slip)
      return toast(
        fill(checkBare, { n: bare?.shedNumber ?? 0, r: slipTex(labels, [bare?.shedNumber ?? 0, 0]) }),
        "info"
      );
    const verdict = check(state.log, slip, second.slip);
    state.log = [...state.log, { firstSlip: slip, secondSlip: second.slip, isOk: verdict.isOk }];
    if (costs(verdict)) tally.checks += 1;
    const variables = {
      ...pairVariables(labels, slip, second.slip),
      r: verdict.via ? slipTex(labels, verdict.via) : "",
    };
    const whenComputed = () => (verdict.isOk ? checkYes : checkNo);
    const base = match(verdict.how)
      .with("computed", whenComputed)
      .with("again", constant(checkAgain))
      .with("reflexive", constant(checkReflexive))
      .with("symmetric", constant(checkSymmetric))
      .with("transitive", constant(checkTransitive))
      .exhaustive();
    const over = costs(verdict) && tally.checks > specification.checks ? ` ${checkOver}` : "";
    const sums = fill(verdict.isOk ? checkFloatYes : checkFloatNo, { l: verdict.left, r: verdict.right });
    floatText(stage, at(second.at, 1.4), sums, verdict.isOk ? palette.sage : palette.soga);
    toast(
      `${fill(base, { ...variables, ok: verdict.isOk ? "\\sim" : "\\not\\sim" })}${over}`,
      verdict.isOk ? "good" : "info"
    );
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
    synchronize();
  };

  return { toggle, pick };
}

export type Checking = ReturnType<typeof createChecking>;
