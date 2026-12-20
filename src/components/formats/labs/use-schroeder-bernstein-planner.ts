"use client";

import { useMemo, useState } from "react";
import { head, map } from "lodash-es";
import type {
  SchroederBernsteinFleet,
  SchroederBernsteinNames,
  SchroederBernsteinPairPreset,
  SchroederBernsteinRule,
} from "@/data/schema/schroder-lab";
import type { SchroederBernsteinPlannerConfiguration } from "@/data/schema/schroder-lab-planner";
import { crossingView } from "./schroeder-bernstein-plan";
import { optionById, pairById } from "./schroeder-bernstein-presets";

export type SchroederBernsteinDirection = "forth" | "back";

interface PlannerState {
  readonly pairId: string;
  readonly forthId: string;
  readonly backId: string;
  /** Hand-edited berth tables of a small fleet (null = the chosen option's own). */
  readonly forthTable: number[] | null;
  readonly backTable: number[] | null;
}

const fresh = ({ id, forth, back }: SchroederBernsteinPairPreset): PlannerState => ({
  pairId: id,
  forthId: head(forth)?.id ?? "",
  backId: head(back)?.id ?? "",
  forthTable: null,
  backTable: null,
});

/** A rule with its table swapped for the hand-edited one, if any. */
const withTable = (rule: SchroederBernsteinRule, table: number[] | null): SchroederBernsteinRule =>
  table ? { kind: "table", table } : rule;

/** Moves boat i (from 0) of a small fleet to the next berth of a harbour of `to.size` berths. */
const bump = ({ table }: SchroederBernsteinRule, index: number, { size }: SchroederBernsteinFleet) => {
  const moveToNextBerth = (berth: number, otherIndex: number) =>
    otherIndex === index ? (berth % (size ?? 1)) + 1 : berth;
  return map(table ?? [], moveToNextBerth);
};

/** The berth planner: a pair of fleets, a berthing each way (picked, or edited by hand for small fleets), and both crossings. */
export function useSchroederBernsteinPlanner(
  configuration: SchroederBernsteinPlannerConfiguration,
  names: SchroederBernsteinNames
) {
  const createInitialState = () => fresh(pairById(names, configuration.startPair));
  const [state, setState] = useState<PlannerState>(createInitialState);
  const pair = pairById(names, state.pairId);
  const forthOption = optionById(pair.forth, state.forthId);
  const backOption = optionById(pair.back, state.backId);
  const forthRule = useMemo(() => withTable(forthOption.rule, state.forthTable), [forthOption, state.forthTable]);
  const backRule = useMemo(() => withTable(backOption.rule, state.backTable), [backOption, state.backTable]);

  const forthView = useMemo(
    () => crossingView({ from: pair.ternate, to: pair.tidore, rule: forthRule }, pair.window),
    [pair, forthRule]
  );
  const backView = useMemo(
    () => crossingView({ from: pair.tidore, to: pair.ternate, rule: backRule }, pair.window),
    [pair, backRule]
  );

  const choosePair = (id: string) => setState(fresh(pairById(names, id)));
  const choose = (direction: SchroederBernsteinDirection, id: string) => {
    const chooseBerthing = (previous: PlannerState) =>
      direction === "forth"
        ? { ...previous, forthId: id, forthTable: null }
        : { ...previous, backId: id, backTable: null };
    return setState(chooseBerthing);
  };
  const edit = (direction: SchroederBernsteinDirection, index: number) => {
    const editBerthing = (previous: PlannerState) =>
      direction === "forth"
        ? { ...previous, forthTable: bump(withTable(forthOption.rule, previous.forthTable), index, pair.tidore) }
        : { ...previous, backTable: bump(withTable(backOption.rule, previous.backTable), index, pair.ternate) };
    return setState(editBerthing);
  };
  const reset = () => setState(fresh(pair));

  return {
    pair,
    forthOption,
    backOption,
    forthView,
    backView,
    isSmall: pair.ternate.kind === "finite" && pair.tidore.kind === "finite",
    isForthEdited: state.forthTable !== null,
    isBackEdited: state.backTable !== null,
    choosePair,
    choose,
    edit,
    reset,
  };
}
