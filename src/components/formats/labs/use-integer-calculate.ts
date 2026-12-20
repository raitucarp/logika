"use client";

import { useState } from "react";
import { clamp, find, take } from "lodash-es";
import type { IntegerCalculateConfiguration, IntegerOperationId, IntegerSlip } from "@/data/schema/integers-lab";
import { lessOrEqualSlips, nextInBox, sameBox } from "./integer-math";
import { resultOf } from "./integer-calculate-tex";

/** One computation the learner made: the two slips used and the operation. */
export interface IntegerLogRow {
  readonly operation: IntegerOperationId;
  readonly x: IntegerSlip;
  readonly y: IntegerSlip;
}

export type IntegerSide = "x" | "y";
export type IntegerField = keyof IntegerSlip;

interface CalculateState {
  readonly operation: IntegerOperationId;
  readonly x: IntegerSlip;
  readonly y: IntegerSlip;
  readonly firstNatural: number;
  readonly secondNatural: number;
  /** Newest first. */
  readonly log: IntegerLogRow[];
}

const LOG_ROWS = 6;

/**
 * What the last two rows of the log say about well-definedness: "steady" when both used the same two boxes and
 * the results agree (same box for + and ×, same verdict for ≤), "changed" when a box changed between them.
 */
export function steadiness(log: IntegerLogRow[]) {
  const [now, before] = log;
  if (!now || !before || now.operation !== before.operation) return { kind: "none" as const };
  if (!sameBox(now.x, before.x) || !sameBox(now.y, before.y)) return { kind: "changed" as const, now, before };
  const isAgreed =
    now.operation === "leq"
      ? lessOrEqualSlips(now.x, now.y) === lessOrEqualSlips(before.x, before.y)
      : sameBox(resultOf(now.operation, now.x, now.y), resultOf(before.operation, before.x, before.y));
  return { kind: isAgreed ? ("steady" as const) : ("broken" as const), now, before };
}

const updateLog = (previous: CalculateState) => ({
  ...previous,
  log: [{ operation: previous.operation, x: previous.x, y: previous.y }],
});

/** The box calculator's state: the operation, slips X and Y, the embed tab's m and n, and the log of results. */
export function useIntegerCalculate(configuration: IntegerCalculateConfiguration) {
  const { start, max } = configuration;
  const createInitialState = () => ({
    operation: configuration.operations[0]?.id ?? "add",
    x: start.x,
    y: start.y,
    firstNatural: start.firstNumber,
    secondNatural: start.secondNumber,
    log: [{ operation: configuration.operations[0]?.id ?? "add", x: start.x, y: start.y }],
  });
  const [state, setState] = useState<CalculateState>(createInitialState);
  const words = find(configuration.operations, { id: state.operation }) ?? configuration.operations[0];

  /** A new pair of slips: logged, newest first. */
  const put = (previousState: CalculateState, x: IntegerSlip, y: IntegerSlip): CalculateState => ({
    ...previousState,
    x,
    y,
    log: take([{ operation: previousState.operation, x, y }, ...previousState.log], LOG_ROWS),
  });
  const setField = (side: IntegerSide, field: IntegerField, crateCount: number) => {
    const changeSlipField = (previous: CalculateState) => {
      const next = { ...previous[side], [field]: clamp(crateCount, 0, max) };
      return side === "x" ? put(previous, next, previous.y) : put(previous, previous.x, next);
    };
    return setState(changeSlipField);
  };
  const swap = (side: IntegerSide) => {
    const swapSlipInBox = (previous: CalculateState) =>
      side === "x"
        ? put(previous, nextInBox(previous.x, max), previous.y)
        : put(previous, previous.x, nextInBox(previous.y, max));
    return setState(swapSlipInBox);
  };
  const chooseOperation = (id: IntegerOperationId) => {
    const updateOperationAndLog = (previous: CalculateState) => ({
      ...previous,
      operation: id,
      log: [{ operation: id, x: previous.x, y: previous.y }],
    });
    return setState(updateOperationAndLog);
  };
  const clearLog = () => setState(updateLog);
  const setFirstNatural = (natural: number) => {
    const updateFirstNatural = (previous: CalculateState) => ({ ...previous, firstNatural: clamp(natural, 0, max) });
    return setState(updateFirstNatural);
  };
  const setSecondNatural = (natural: number) => {
    const updateSecondNatural = (previous: CalculateState) => ({ ...previous, secondNatural: clamp(natural, 0, max) });
    return setState(updateSecondNatural);
  };

  return {
    ...state,
    operationWords: words,
    steady: steadiness(state.log),
    setField,
    swap,
    chooseOperation,
    clearLog,
    setFirstNatural,
    setSecondNatural,
  };
}
