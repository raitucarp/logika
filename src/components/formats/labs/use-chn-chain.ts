"use client";

import { useState } from "react";
import { find } from "lodash-es";
import { match } from "ts-pattern";
import type { ChnChainPreset } from "@/data/schema/chains-lab";
import { fromArrows, refit, setMat, type Assignment } from "./fnk-kind-math";
import type { ChainSets } from "./chn-chain-math";
import type { ChainColumn } from "./ChnChainDiagram-parts";

export interface ChainState {
  readonly presetId: string | null;
  readonly sets: ChainSets;
  readonly f: Assignment;
  readonly g: Assignment;
  readonly editing: "f" | "g";
  readonly selected: { column: ChainColumn; id: string } | null;
  /** The member of A whose walk is lit. */
  readonly traced: string | null;
}

const fromPreset = (p: ChnChainPreset | undefined): ChainState => {
  const sets = { a: p?.a ?? [], b: p?.b ?? [], c: p?.c ?? [] };
  return {
    presetId: p?.id ?? null,
    sets,
    f: refit(sets.a, sets.b, fromArrows(sets.a, p?.f ?? [])),
    g: refit(sets.b, sets.c, fromArrows(sets.b, p?.g ?? [])),
    editing: "f",
    selected: null,
    traced: null,
  };
};

/** A chain f: A → B, g: B → C that the learner redraws one arrow at a time. */
export function useChnChain(presets: ChnChainPreset[]) {
  const [state, setState] = useState<ChainState>(() => fromPreset(presets[0]));

  const loadPreset = (id: string) => setState(fromPreset(find(presets, { id })));
  const setEditing = (editing: "f" | "g") => setState((s) => ({ ...s, editing, selected: null }));
  const setTraced = (x: string | null) => setState((s) => ({ ...s, traced: s.traced === x ? null : x }));

  /** The column whose members start an arrow of the function being redrawn, and the column it ends in. */
  const ends = (editing: "f" | "g") =>
    match(editing)
      .with("f", () => ["a", "b"] as const)
      .otherwise(() => ["b", "c"] as const);

  const clickNode = (column: ChainColumn, id: string) =>
    setState((s) => {
      const [start, end] = ends(s.editing);
      const traced = column === "a" ? id : s.traced;
      if (column === start) {
        const isSame = s.selected?.column === column && s.selected.id === id;
        return { ...s, traced, selected: isSame ? null : { column, id } };
      }
      if (column !== end || s.selected === null) return { ...s, traced };
      const from = s.selected.id;
      const next = s.editing === "f" ? { f: setMat(s.f, from, id) } : { g: setMat(s.g, from, id) };
      return { ...s, ...next, selected: null, presetId: null };
    });

  return { state, loadPreset, setEditing, setTraced, clickNode };
}
