"use client";

import { useState } from "react";
import { difference, dropRight, find, includes, map } from "lodash-es";
import type { FunctionKindBenchPreset, FunctionKindMember } from "@/data/schema/function-kinds-lab";
import { fromArrows, refit, assignSeat, type Assignment } from "./function-kind-kind-math";

export interface BenchState {
  readonly dancers: string[];
  readonly places: string[];
  readonly assignment: Assignment;
  readonly selected: string | null;
  readonly presetId: string | null;
  /** True while the empty mats are rolled up, i.e. the codomain is shrunk to ran f. */
  readonly isRolled: boolean;
}

const fromPreset = (preset: FunctionKindBenchPreset | undefined): BenchState => ({
  dancers: preset?.dancers ?? [],
  places: preset?.rugs ?? [],
  assignment: refit(preset?.dancers ?? [], preset?.rugs ?? [], fromArrows(preset?.dancers ?? [], preset?.arrows ?? [])),
  selected: null,
  presetId: preset?.id ?? null,
  isRolled: false,
});

/** The next pool member not yet in the list, if any. */
const nextFrom = (pool: FunctionKindMember[], ids: string[]) => {
  const isNotYetListed = (id: string) => !includes(ids, id);
  return find(map(pool, "id"), isNotYetListed);
};

interface Pool {
  readonly dancers: FunctionKindMember[];
  readonly places: FunctionKindMember[];
}

/** Classifier-bench state: a function from some dancers to some mats, edited by clicks and size buttons. */
export function useFunctionKindBench(pool: Pool, presets: FunctionKindBenchPreset[]) {
  const createInitialState = () => fromPreset(presets[0]);
  const [state, setState] = useState<BenchState>(createInitialState);

  const edit = (next: Partial<BenchState>) => {
    const updateState = (previous: BenchState) => {
      const merged = { ...previous, ...next, presetId: null };
      return { ...merged, assignment: refit(merged.dancers, merged.places, merged.assignment) };
    };
    return setState(updateState);
  };

  const loadPreset = (id: string) => setState(fromPreset(find(presets, { id })));

  const clickDancer = (id: string) => {
    const updateSelected = (previous: BenchState) => ({ ...previous, selected: previous.selected === id ? null : id });
    return setState(updateSelected);
  };

  const clickMaterial = (id: string) => {
    if (state.selected === null) return;
    edit({ assignment: assignSeat(state.assignment, state.selected, id), selected: null });
  };

  const addDancer = () => {
    const id = nextFrom(pool.dancers, state.dancers);
    if (id !== undefined) edit({ dancers: [...state.dancers, id] });
  };
  const removeDancer = () => {
    if (state.dancers.length > 1) edit({ dancers: dropRight(state.dancers), selected: null });
  };
  const addMaterial = () => {
    const id = nextFrom(pool.places, state.places);
    if (id !== undefined) edit({ places: [...state.places, id] });
  };
  const removeMaterial = () => {
    if (state.places.length > 1) edit({ places: dropRight(state.places) });
  };

  const setRolled = (isRolled: boolean) => {
    const updateIsRolled = (previous: BenchState) => ({ ...previous, isRolled });
    return setState(updateIsRolled);
  };

  return {
    state,
    canAddDancer: difference(map(pool.dancers, "id"), state.dancers).length > 0,
    canAddMaterial: !state.isRolled && difference(map(pool.places, "id"), state.places).length > 0,
    loadPreset,
    clickDancer,
    clickMaterial,
    addDancer,
    removeDancer,
    addMaterial,
    removeMaterial,
    setRolled,
  };
}
