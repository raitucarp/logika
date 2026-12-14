"use client";

import { useMemo, useState } from "react";
import { head, map } from "lodash-es";
import type { SbnFleet, SbnNames, SbnPairPreset, SbnPlannerConfig, SbnRule } from "@/data/schema/schroder-lab";
import { crossingView } from "./sbn-plan";
import { optionById, pairById } from "./sbn-presets";

export type SbnDirection = "forth" | "back";

interface PlannerState {
  pairId: string;
  forthId: string;
  backId: string;
  /** Hand-edited berth tables of a small fleet (null = the chosen option's own). */
  forthTable: number[] | null;
  backTable: number[] | null;
}

const fresh = (pair: SbnPairPreset): PlannerState => ({
  pairId: pair.id,
  forthId: head(pair.forth)?.id ?? "",
  backId: head(pair.back)?.id ?? "",
  forthTable: null,
  backTable: null,
});

/** A rule with its table swapped for the hand-edited one, if any. */
const withTable = (rule: SbnRule, table: number[] | null): SbnRule => (table ? { kind: "table", table } : rule);

/** Moves boat i (from 0) of a small fleet to the next berth of a harbour of `to.size` berths. */
const bump = (rule: SbnRule, i: number, to: SbnFleet) =>
  map(rule.table ?? [], (t, j) => (j === i ? (t % (to.size ?? 1)) + 1 : t));

/** The berth planner: a pair of fleets, a berthing each way (picked, or edited by hand for small fleets), and both crossings. */
export function useSbnPlanner(config: SbnPlannerConfig, names: SbnNames) {
  const [state, setState] = useState<PlannerState>(() => fresh(pairById(names, config.startPair)));
  const pair = pairById(names, state.pairId);
  const fOpt = optionById(pair.forth, state.forthId);
  const gOpt = optionById(pair.back, state.backId);
  const fRule = useMemo(() => withTable(fOpt.rule, state.forthTable), [fOpt, state.forthTable]);
  const gRule = useMemo(() => withTable(gOpt.rule, state.backTable), [gOpt, state.backTable]);

  const fView = useMemo(() => crossingView({ from: pair.ternate, to: pair.tidore, rule: fRule }, pair.window), [pair, fRule]);
  const gView = useMemo(() => crossingView({ from: pair.tidore, to: pair.ternate, rule: gRule }, pair.window), [pair, gRule]);

  const choosePair = (id: string) => setState(fresh(pairById(names, id)));
  const choose = (dir: SbnDirection, id: string) =>
    setState((s) => (dir === "forth" ? { ...s, forthId: id, forthTable: null } : { ...s, backId: id, backTable: null }));
  const edit = (dir: SbnDirection, i: number) =>
    setState((s) =>
      dir === "forth"
        ? { ...s, forthTable: bump(withTable(fOpt.rule, s.forthTable), i, pair.tidore) }
        : { ...s, backTable: bump(withTable(gOpt.rule, s.backTable), i, pair.ternate) }
    );
  const reset = () => setState(fresh(pair));

  return {
    pair,
    fOpt,
    gOpt,
    fView,
    gView,
    small: pair.ternate.kind === "finite" && pair.tidore.kind === "finite",
    editedForth: state.forthTable !== null,
    editedBack: state.backTable !== null,
    choosePair,
    choose,
    edit,
    reset,
  };
}
