"use client";

import { useState } from "react";
import { find } from "lodash-es";
import { match } from "ts-pattern";
import type { ChainChainPreset } from "@/data/schema/chains-lab";
import { fromArrows, refit, assignSeat, type Assignment } from "./function-kind-kind-math";
import type { ChainSets } from "./chain-chain-math";
import type { ChainColumn } from "./ChainChainDiagram-parts";

export interface ChainState {
  readonly presetId: string | null;
  readonly sets: ChainSets;
  readonly firstAssignment: Assignment;
  readonly secondAssignment: Assignment;
  readonly editing: "firstFunction" | "secondFunction";
  readonly selected: { column: ChainColumn; id: string } | null;
  /** The member of A whose walk is lit. */
  readonly traced: string | null;
}

const fromPreset = (preset: ChainChainPreset | undefined): ChainState => {
  const sets = {
    firstSet: preset?.firstSet ?? [],
    secondSet: preset?.secondSet ?? [],
    thirdSet: preset?.thirdSet ?? [],
  };
  return {
    presetId: preset?.id ?? null,
    sets,
    firstAssignment: refit(sets.firstSet, sets.secondSet, fromArrows(sets.firstSet, preset?.firstFunction ?? [])),
    secondAssignment: refit(sets.secondSet, sets.thirdSet, fromArrows(sets.secondSet, preset?.secondFunction ?? [])),
    editing: "firstFunction",
    selected: null,
    traced: null,
  };
};

const whenFirstFunction = () => ["firstSet", "secondSet"] as const;
const otherwiseSecondFunction = () => ["secondSet", "thirdSet"] as const;

type Editing = "firstFunction" | "secondFunction";

/** A chain f: A → B, g: B → C that the learner redraws one arrow at a time. */
export function useChainChain(presets: ChainChainPreset[]) {
  const createInitialState = () => fromPreset(presets[0]);
  const [state, setState] = useState<ChainState>(createInitialState);

  const loadPreset = (id: string) => setState(fromPreset(find(presets, { id })));
  const setEditing = (editing: Editing) => {
    const updateEditingAndSelected = (previous: ChainState) => ({ ...previous, editing, selected: null });
    return setState(updateEditingAndSelected);
  };
  const setTraced = (x: string | null) => {
    const updateTraced = (previous: ChainState) => ({ ...previous, traced: previous.traced === x ? null : x });
    return setState(updateTraced);
  };

  /** The column whose members start an arrow of the function being redrawn, and the column it ends in. */
  const ends = (editing: Editing) =>
    match(editing).with("firstFunction", whenFirstFunction).otherwise(otherwiseSecondFunction);

  const clickNode = (column: ChainColumn, id: string) => {
    const updateState = (previous: ChainState) => {
      const [start, end] = ends(previous.editing);
      const traced = column === "firstSet" ? id : previous.traced;
      if (column === start) {
        const isSame = previous.selected?.column === column && previous.selected.id === id;
        return { ...previous, traced, selected: isSame ? null : { column, id } };
      }
      if (column !== end || previous.selected === null) return { ...previous, traced };
      const from = previous.selected.id;
      const next =
        previous.editing === "firstFunction"
          ? { firstAssignment: assignSeat(previous.firstAssignment, from, id) }
          : { secondAssignment: assignSeat(previous.secondAssignment, from, id) };
      return { ...previous, ...next, selected: null, presetId: null };
    };
    return setState(updateState);
  };

  return { state, loadPreset, setEditing, setTraced, clickNode };
}
