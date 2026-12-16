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
  const toggle = () => {
    if (!flow.idle()) return;
    state.checking = state.checking ? null : { first: null };
    state.shedPick = null;
    if (state.checking) flow.toast(labels.checkStart, "info");
    flow.sync();
  };

  /** The thing under a tap, as a check item. */
  const itemOf = (t: Target): CheckItem | null => {
    if (t.shed !== undefined) return { slip: null, n: (spec.shed ?? [])[t.shed], at: plan()?.shed[t.shed] ?? [0, 0] };
    if (t.far !== undefined) return { slip: (spec.far ?? [])[t.far], at: plan()?.far[t.far]?.at ?? [0, 0] };
    if (!t.tile) return null;
    const crate = crateAt(state.board, t.tile);
    if (crate) return { slip: crate.at, at: crate.at };
    return inWindow(spec, t.tile) ? { slip: t.tile, at: t.tile } : null;
  };

  const answer = (first: CheckItem, second: CheckItem) => {
    state.checking = null;
    const bare = first.slip === null ? first : second.slip === null ? second : null;
    if (bare || !first.slip || !second.slip) return flow.toast(fill(labels.checkBare, { n: bare?.n ?? 0, r: slipTex(labels, [bare?.n ?? 0, 0]) }), "info");
    const v = check(state.log, first.slip, second.slip);
    state.log = [...state.log, { p: first.slip, q: second.slip, ok: v.ok }];
    if (costs(v)) state.tally.checks += 1;
    const vars = { ...pairVars(labels, first.slip, second.slip), r: v.via ? slipTex(labels, v.via) : "" };
    const base = match(v.how)
      .with("computed", () => (v.ok ? labels.checkYes : labels.checkNo))
      .with("again", () => labels.checkAgain)
      .with("reflexive", () => labels.checkReflexive)
      .with("symmetric", () => labels.checkSymmetric)
      .with("transitive", () => labels.checkTransitive)
      .exhaustive();
    const over = costs(v) && state.tally.checks > spec.checks ? ` ${labels.checkOver}` : "";
    const sums = fill(v.ok ? labels.checkFloatYes : labels.checkFloatNo, { l: v.left, r: v.right });
    floatText(stage, flow.at(second.at, 1.4), sums, v.ok ? stage.palette.sage : stage.palette.soga);
    flow.toast(`${fill(base, { ...vars, ok: v.ok ? "\\sim" : "\\not\\sim" })}${over}`, v.ok ? "good" : "info");
  };

  /** A tap while checking: the first item, then the second (which answers). */
  const pick = (t: Target) => {
    const item = itemOf(t);
    if (!state.checking || !item) return;
    const first = state.checking.first;
    if (!first) {
      state.checking = { first: item };
      flow.toast(labels.checkSecond, "info");
    } else answer(first, item);
    flow.sync();
  };

  return { toggle, pick };
}

export type Checking = ReturnType<typeof createChecking>;
