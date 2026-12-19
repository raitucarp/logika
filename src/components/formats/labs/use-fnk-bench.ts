"use client";

import { useState } from "react";
import { difference, dropRight, find, includes, map } from "lodash-es";
import type { FnkBenchPreset, FnkMember } from "@/data/schema/function-kinds-lab";
import { fromArrows, refit, setMat, type Assignment } from "./fnk-kind-math";

export interface BenchState {
  readonly dancers: string[];
  readonly mats: string[];
  readonly f: Assignment;
  readonly selected: string | null;
  readonly presetId: string | null;
  /** True while the empty mats are rolled up, i.e. the codomain is shrunk to ran f. */
  readonly isRolled: boolean;
}

const fromPreset = (p: FnkBenchPreset | undefined): BenchState => ({
  dancers: p?.dancers ?? [],
  mats: p?.mats ?? [],
  f: refit(p?.dancers ?? [], p?.mats ?? [], fromArrows(p?.dancers ?? [], p?.arrows ?? [])),
  selected: null,
  presetId: p?.id ?? null,
  isRolled: false,
});

/** The next pool member not yet in the list, if any. */
const nextFrom = (pool: FnkMember[], ids: string[]) => find(map(pool, "id"), (id) => !includes(ids, id));

/** Classifier-bench state: a function from some dancers to some mats, edited by clicks and size buttons. */
export function useFnkBench(pool: { readonly dancers: FnkMember[]; readonly mats: FnkMember[] }, presets: FnkBenchPreset[]) {
  const [state, setState] = useState<BenchState>(() => fromPreset(presets[0]));

  const edit = (next: Partial<BenchState>) =>
    setState((s) => {
      const merged = { ...s, ...next, presetId: null };
      return { ...merged, f: refit(merged.dancers, merged.mats, merged.f) };
    });

  const loadPreset = (id: string) => setState(fromPreset(find(presets, { id })));

  const clickDancer = (id: string) => setState((s) => ({ ...s, selected: s.selected === id ? null : id }));

  const clickMat = (id: string) => {
    if (state.selected === null) return;
    edit({ f: setMat(state.f, state.selected, id), selected: null });
  };

  const addDancer = () => {
    const id = nextFrom(pool.dancers, state.dancers);
    if (id !== undefined) edit({ dancers: [...state.dancers, id] });
  };
  const removeDancer = () => {
    if (state.dancers.length > 1) edit({ dancers: dropRight(state.dancers), selected: null });
  };
  const addMat = () => {
    const id = nextFrom(pool.mats, state.mats);
    if (id !== undefined) edit({ mats: [...state.mats, id] });
  };
  const removeMat = () => {
    if (state.mats.length > 1) edit({ mats: dropRight(state.mats) });
  };

  const setRolled = (isRolled: boolean) => setState((s) => ({ ...s, isRolled }));

  return {
    state,
    canAddDancer: difference(map(pool.dancers, "id"), state.dancers).length > 0,
    canAddMat: !state.isRolled && difference(map(pool.mats, "id"), state.mats).length > 0,
    loadPreset,
    clickDancer,
    clickMat,
    addDancer,
    removeDancer,
    addMat,
    removeMat,
    setRolled,
  };
}
