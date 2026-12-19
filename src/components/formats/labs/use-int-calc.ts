"use client";

import { useState } from "react";
import { clamp, find, take } from "lodash-es";
import type { IntCalcConfig, IntOpId, IntSlip } from "@/data/schema/integers-lab";
import { leqSlips, nextInBox, sameBox } from "./int-math";
import { resultOf } from "./int-calc-tex";

/** One computation the learner made: the two slips used and the operation. */
export interface IntLogRow {
  readonly op: IntOpId;
  readonly x: IntSlip;
  readonly y: IntSlip;
}

export type IntSide = "x" | "y";
export type IntField = keyof IntSlip;

interface CalcState {
  readonly op: IntOpId;
  readonly x: IntSlip;
  readonly y: IntSlip;
  readonly m: number;
  readonly n: number;
  /** Newest first. */
  readonly log: IntLogRow[];
}

const LOG_ROWS = 6;

/**
 * What the last two rows of the log say about well-definedness: "steady" when both used the same two boxes and
 * the results agree (same box for + and ×, same verdict for ≤), "changed" when a box changed between them.
 */
export function steadiness(log: IntLogRow[]) {
  const [now, before] = log;
  if (!now || !before || now.op !== before.op) return { kind: "none" as const };
  if (!sameBox(now.x, before.x) || !sameBox(now.y, before.y)) return { kind: "changed" as const, now, before };
  const isAgreed = now.op === "leq"
    ? leqSlips(now.x, now.y) === leqSlips(before.x, before.y)
    : sameBox(resultOf(now.op, now.x, now.y), resultOf(before.op, before.x, before.y));
  return { kind: isAgreed ? ("steady" as const) : ("broken" as const), now, before };
}

/** The box calculator's state: the operation, slips X and Y, the embed tab's m and n, and the log of results. */
export function useIntCalc(config: IntCalcConfig) {
  const { start, max } = config;
  const [state, setState] = useState<CalcState>(() => ({
    op: config.ops[0]?.id ?? "add",
    x: start.x,
    y: start.y,
    m: start.m,
    n: start.n,
    log: [{ op: config.ops[0]?.id ?? "add", x: start.x, y: start.y }],
  }));
  const op = find(config.ops, { id: state.op }) ?? config.ops[0];

  /** A new pair of slips: logged, newest first. */
  const put = (s: CalcState, x: IntSlip, y: IntSlip): CalcState => ({ ...s, x, y, log: take([{ op: s.op, x, y }, ...s.log], LOG_ROWS) });
  const setField = (side: IntSide, field: IntField, v: number) =>
    setState((s) => {
      const next = { ...s[side], [field]: clamp(v, 0, max) };
      return side === "x" ? put(s, next, s.y) : put(s, s.x, next);
    });
  const swap = (side: IntSide) =>
    setState((s) => (side === "x" ? put(s, nextInBox(s.x, max), s.y) : put(s, s.x, nextInBox(s.y, max))));
  const chooseOp = (id: IntOpId) => setState((s) => ({ ...s, op: id, log: [{ op: id, x: s.x, y: s.y }] }));
  const clearLog = () => setState((s) => ({ ...s, log: [{ op: s.op, x: s.x, y: s.y }] }));
  const setM = (v: number) => setState((s) => ({ ...s, m: clamp(v, 0, max) }));
  const setN = (v: number) => setState((s) => ({ ...s, n: clamp(v, 0, max) }));

  return { ...state, opWords: op, steady: steadiness(state.log), setField, swap, chooseOp, clearLog, setM, setN };
}
