"use client";

import { useState } from "react";
import { clamp, find } from "lodash-es";
import type {
  ArithmetizationRival,
  ArithmetizationTwinConfiguration,
  ArithmetizationTwinOperation,
} from "@/data/schema/arithmetic-reflections-lab";
import { representativeOf, runBon, tau } from "./arithmetization-twin-math";
import { runMirror } from "./arithmetization-rational-math";

export type ArithmetizationTwinTab = "twin" | "odd";

interface TwinState {
  readonly tab: ArithmetizationTwinTab;
  readonly rival: ArithmetizationRival;
  readonly operation: ArithmetizationTwinOperation;
  readonly x: number;
  readonly y: number;
  /** How far along its class each of Ulu's representatives was moved (0 … 3). */
  readonly shift: number;
  readonly firstNatural: number;
  readonly secondNatural: number;
}

const SHIFTS = 4;

const updateShift = (previous: TwinState) => ({ ...previous, shift: (previous.shift + 1) % SHIFTS });

/** The twin workbench: one calculation done by Ulu and a rival, and the oddity tab's natural numbers m and n. */
export function useArithmetizationTwin(configuration: ArithmetizationTwinConfiguration) {
  const [state, setState] = useState<TwinState>({
    tab: "twin",
    rival: "ilir",
    operation: "add",
    x: -1,
    y: 2,
    shift: 0,
    firstNatural: 0,
    secondNatural: 2,
  });
  const xRepresentative = representativeOf(state.x, state.shift);
  const yRepresentative = representativeOf(state.y, (state.shift * 2) % SHIFTS);
  const set = (patch: Partial<TwinState>) => {
    const updateState = (previous: TwinState) => ({ ...previous, ...patch });
    return setState(updateState);
  };
  return {
    ...state,
    xRepresentative,
    yRepresentative,
    xSign: tau(xRepresentative),
    ySign: tau(yRepresentative),
    mirror: runMirror(state.operation, xRepresentative, yRepresentative),
    bon: runBon(state.operation, xRepresentative, yRepresentative),
    operationWords: find(configuration.operations, { id: state.operation }) ?? configuration.operations[0],
    rivalWords: find(configuration.rivals, { id: state.rival }) ?? configuration.rivals[0],
    setTab: (tab: ArithmetizationTwinTab) => set({ tab }),
    setRival: (rival: ArithmetizationRival) => set({ rival }),
    setOperation: (operation: ArithmetizationTwinOperation) => set({ operation }),
    setX: (integer: number) => set({ x: clamp(integer, -configuration.max, configuration.max) }),
    setY: (integer: number) => set({ y: clamp(integer, -configuration.max, configuration.max) }),
    nextShift: () => setState(updateShift),
    setM: (natural: number) => set({ firstNatural: clamp(natural, 0, configuration.max) }),
    setN: (natural: number) => set({ secondNatural: clamp(natural, 0, configuration.max) }),
  };
}

export type ArithmetizationTwinState = ReturnType<typeof useArithmetizationTwin>;
