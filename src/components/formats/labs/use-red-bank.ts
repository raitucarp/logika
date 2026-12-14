"use client";

import { useMemo, useState } from "react";
import { map, range } from "lodash-es";
import type { RedBankConfig, RedNames } from "@/data/schema/reduction-lab";
import { DIAG_ROW, type BankView } from "./red-bank-motion";
import { diagonalBits, patternOf, presetById } from "./red-math";

interface BankState {
  list: string[];
  recorded: number;
  diag: boolean;
  shot: { id: number; rows: number[] } | null;
  /** Volleys fired so far; never reset, so every new volley has a fresh id for the 3D stage. */
  seq: number;
  picked: number | null;
}

/** The riverbank's state: Iman's list of sets, how many rows were fired and recorded, the diagonal, the last volley. */
export function useRedBank(config: RedBankConfig, names: RedNames) {
  const count = config.count;
  const initial = (): BankState => ({
    list: map(range(count), (i) => config.list[i]?.setId ?? names.sets[0]?.id ?? ""),
    recorded: 0,
    diag: false,
    shot: null,
    seq: 0,
    picked: null,
  });
  const [state, setState] = useState<BankState>(initial);
  const presets = useMemo(() => map(state.list, (id) => presetById(names.sets, id)), [state.list, names.sets]);
  const rules = useMemo(() => map(presets, "rule"), [presets]);
  const rows = useMemo(() => map(rules, (r) => patternOf(r, count)), [rules, count]);
  const diagBits = useMemo(() => diagonalBits(rules), [rules]);

  const volley = (s: BankState, rowsToPlay: number[]) => ({ seq: s.seq + 1, shot: { id: s.seq + 1, rows: rowsToPlay } });
  const setRow = (k: number, id: string) =>
    setState((s) => ({ ...s, list: map(s.list, (x, i) => (i === k ? id : x)), recorded: 0, diag: false, shot: null }));
  const fireNext = () =>
    setState((s) => (s.recorded >= count ? s : { ...s, recorded: s.recorded + 1, ...volley(s, [s.recorded]) }));
  const fireAll = () =>
    setState((s) => (s.recorded >= count ? s : { ...s, recorded: count, ...volley(s, range(s.recorded, count)) }));
  const playDiag = () => setState((s) => (s.recorded < count ? s : { ...s, diag: true, ...volley(s, [DIAG_ROW]) }));
  const pick = (n: number) => setState((s) => ({ ...s, picked: s.picked === n ? null : n }));
  const reset = () => setState((s) => ({ ...initial(), seq: s.seq }));

  const view: BankView = useMemo(
    () => ({ recorded: state.recorded, diag: state.diag, shot: state.shot, rows, diagBits }),
    [state.recorded, state.diag, state.shot, rows, diagBits]
  );
  return { state, presets, rules, rows, diagBits, view, count, setRow, fireNext, fireAll, playDiag, pick, reset };
}
