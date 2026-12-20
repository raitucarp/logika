"use client";

import { useMemo, useState } from "react";
import { map, range } from "lodash-es";
import type { RedBankConfiguration, RedNames, RedSetRule } from "@/data/schema/reduction-lab";
import { DIAGONAL_ROW, type BankView } from "./red-bank-motion";
import { diagonalBits, patternOf, presetById } from "./red-math";

export interface BankState {
  readonly list: string[];
  readonly recorded: number;
  readonly isDiagonalShown: boolean;
  readonly shot: { id: number; rows: number[] } | null;
  /** Volleys fired so far; never reset, so every new volley has a fresh id for the 3D stage. */
  readonly volleyCount: number;
  readonly picked: number | null;
}

/** The riverbank's state: Iman's list of sets, how many rows were fired and recorded, the diagonal, the last volley. */
export function useRedBank(configuration: RedBankConfiguration, names: RedNames) {
  const count = configuration.count;
  const initial = (): BankState => {
    const readInitialSetId = (index: number) => configuration.list[index]?.setId ?? names.sets[0]?.id ?? "";
    return {
      list: map(range(count), readInitialSetId),
      recorded: 0,
      isDiagonalShown: false,
      shot: null,
      volleyCount: 0,
      picked: null,
    };
  };
  const [state, setState] = useState<BankState>(initial);
  const presets = useMemo(() => {
    const findPreset = (id: string) => presetById(names.sets, id);
    return map(state.list, findPreset);
  }, [state.list, names.sets]);
  const rules = useMemo(() => map(presets, "rule"), [presets]);
  const rows = useMemo(() => {
    const readPattern = (rule: RedSetRule) => patternOf(rule, count);
    return map(rules, readPattern);
  }, [rules, count]);
  const otherDiagonalBits = useMemo(() => diagonalBits(rules), [rules]);

  const volley = ({ volleyCount }: BankState, rowsToPlay: number[]) => ({
    volleyCount: volleyCount + 1,
    shot: { id: volleyCount + 1, rows: rowsToPlay },
  });
  const setRow = (rowIndex: number, id: string) => {
    const replaceRowSet = (previous: BankState) => {
      const chooseRowSetId = (x: string, index: number) => (index === rowIndex ? id : x);
      return { ...previous, list: map(previous.list, chooseRowSetId), recorded: 0, isDiagonalShown: false, shot: null };
    };
    return setState(replaceRowSet);
  };
  const fireNext = () => {
    const fireNextRow = (previous: BankState) =>
      previous.recorded >= count
        ? previous
        : { ...previous, recorded: previous.recorded + 1, ...volley(previous, [previous.recorded]) };
    return setState(fireNextRow);
  };
  const fireAll = () => {
    const fireRemainingRows = (previous: BankState) =>
      previous.recorded >= count
        ? previous
        : { ...previous, recorded: count, ...volley(previous, range(previous.recorded, count)) };
    return setState(fireRemainingRows);
  };
  const playDiagonal = () => {
    const fireDiagonalRow = (previous: BankState) =>
      previous.recorded < count
        ? previous
        : { ...previous, isDiagonalShown: true, ...volley(previous, [DIAGONAL_ROW]) };
    return setState(fireDiagonalRow);
  };
  const pick = (cannonNumber: number) => {
    const updatePicked = (previous: BankState) => ({
      ...previous,
      picked: previous.picked === cannonNumber ? null : cannonNumber,
    });
    return setState(updatePicked);
  };
  const reset = () => {
    const updateVolleyCount = ({ volleyCount }: BankState) => ({ ...initial(), volleyCount });
    return setState(updateVolleyCount);
  };

  const view: BankView = useMemo(
    () => ({
      recorded: state.recorded,
      isDiagonalShown: state.isDiagonalShown,
      shot: state.shot,
      rows,
      diagonalBits: otherDiagonalBits,
    }),
    [state.recorded, state.isDiagonalShown, state.shot, rows, otherDiagonalBits]
  );
  return {
    state,
    presets,
    rules,
    rows,
    otherDiagonalBits,
    view,
    count,
    setRow,
    fireNext,
    fireAll,
    playDiagonal,
    pick,
    reset,
  };
}
