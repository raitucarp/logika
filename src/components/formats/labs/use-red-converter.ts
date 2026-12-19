"use client";

import { useMemo, useState } from "react";
import { find } from "lodash-es";
import type { RedConverterConfig, RedNames, RedSetRule } from "@/data/schema/reduction-lab";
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

/** Iman's firing sheet: which set (or pattern) is played, whether it was toggled by hand, and which cannon is inspected. */
export function useRedConverter(config: RedConverterConfig, names: RedNames) {
  const [state, setState] = useState<ConverterState>({
    mode: "set",
    setId: names.sets[0]?.id ?? "",
    patternId: config.patterns[0]?.id ?? "",
    custom: null,
    inspect: null,
  });
  const presets = state.mode === "set" ? names.sets : config.patterns;
  const chosenId = state.mode === "set" ? state.setId : state.patternId;
  const preset = find(presets, { id: chosenId }) ?? presets[0];
  const rule: RedSetRule = useMemo(
    () => (state.custom ? customRule(state.custom) : (preset?.rule ?? { kind: "empty" })),
    [state.custom, preset]
  );

  const setMode = (mode: RedMode) => setState((s) => ({ ...s, mode, custom: null, inspect: null }));
  const choose = (id: string) =>
    setState((s) => ({ ...s, ...(s.mode === "set" ? { setId: id } : { patternId: id }), custom: null, inspect: null }));
  const toggle = (n: number) =>
    setState((s) => ({ ...s, custom: toggleMember(s.custom ?? membersUpTo(rule, config.count), n), inspect: n }));
  const clear = () => setState((s) => ({ ...s, custom: [], inspect: null }));

  const bits = useMemo(() => patternOf(rule, config.count), [rule, config.count]);
  return {
    state,
    preset: state.custom ? null : preset,
    presets,
    rule,
    bits,
    tex: setTex(rule, config.count),
    finite: isFiniteSet(rule),
    setMode,
    choose,
    toggle,
    clear,
  };
}
