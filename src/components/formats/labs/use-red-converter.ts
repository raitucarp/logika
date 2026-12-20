"use client";

import { useMemo, useState } from "react";
import { find } from "lodash-es";
import type { RedConverterConfiguration, RedNames, RedSetRule } from "@/data/schema/reduction-lab";
import { customRule, isFiniteSet, membersUpTo, patternOf, setTex, toggleMember } from "./red-math";

export type RedMode = "set" | "pattern";

interface ConverterState {
  readonly mode: RedMode;
  readonly setId: string;
  readonly patternId: string;
  /** Cannons switched on by hand; null while a named set or pattern is played. */
  readonly custom: number[] | null;
  /** The cannon last clicked, whose reason is spelled out. */
  readonly inspect: number | null;
}

const clearCannons = (previous: ConverterState) => ({ ...previous, custom: [], inspect: null });

/** Iman's firing sheet: which set (or pattern) is played, whether it was toggled by hand, and which cannon is inspected. */
export function useRedConverter(configuration: RedConverterConfiguration, names: RedNames) {
  const [state, setState] = useState<ConverterState>({
    mode: "set",
    setId: names.sets[0]?.id ?? "",
    patternId: configuration.patterns[0]?.id ?? "",
    custom: null,
    inspect: null,
  });
  const presets = state.mode === "set" ? names.sets : configuration.patterns;
  const chosenId = state.mode === "set" ? state.setId : state.patternId;
  const preset = find(presets, { id: chosenId }) ?? presets[0];
  const rule: RedSetRule = useMemo(
    () => (state.custom ? customRule(state.custom) : (preset?.rule ?? { kind: "empty" })),
    [state.custom, preset]
  );

  const setMode = (mode: RedMode) => {
    const updateState = (previous: ConverterState) => ({ ...previous, mode, custom: null, inspect: null });
    return setState(updateState);
  };
  const choose = (id: string) => {
    const chooseSetOrPattern = (previous: ConverterState) => ({
      ...previous,
      ...(previous.mode === "set" ? { setId: id } : { patternId: id }),
      custom: null,
      inspect: null,
    });
    return setState(chooseSetOrPattern);
  };
  const toggle = (cannonNumber: number) => {
    const toggleCannon = (previous: ConverterState) => ({
      ...previous,
      custom: toggleMember(previous.custom ?? membersUpTo(rule, configuration.count), cannonNumber),
      inspect: cannonNumber,
    });
    return setState(toggleCannon);
  };
  const clear = () => setState(clearCannons);

  const bits = useMemo(() => patternOf(rule, configuration.count), [rule, configuration.count]);
  return {
    state,
    preset: state.custom ? null : preset,
    presets,
    rule,
    bits,
    tex: setTex(rule, configuration.count),
    finite: isFiniteSet(rule),
    setMode,
    choose,
    toggle,
    clear,
  };
}
