"use client";

import React from "react";
import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionMember, PartialFunctionSignal } from "@/data/schema/partial-lab";
import type { SignalStatus } from "./partial-function-book-math";
import { LAB_LOOKS } from "./lab-looks";

export const LEFT = 86;

export const RIGHT = 222;

const INK = "var(--ink-secondary)";

export const RED = "var(--accent-primary)";

const GOLD = "var(--accent-gold)";

const MUTED = "var(--ink-muted)";

const whenDefined = () => ({ stroke: GOLD, width: 3.2, dash: undefined, opacity: 1 });
const whenClash = () => ({ stroke: RED, width: 3.2, dash: undefined, opacity: 1 });
const otherwiseSilentRing = () => ({ stroke: MUTED, width: 1.6, dash: "3 3", opacity: 0.55 });

const ringOf = (status: SignalStatus) =>
  match(status).with("defined", whenDefined).with("clash", whenClash).otherwise(otherwiseSilentRing);

export const PARTIAL_FUNCTION_ARROW_STEPS = {
  arrow: { strokeWidth: 2.4 },
  signalDisc: { cx: LEFT, r: 13 },
  signalLabel: { x: LEFT, textAnchor: "middle", fontSize: "13", fontWeight: "bold", fill: "#111827" },
  signalMark: { x: LEFT - 48, textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
  replyDisc: { cx: RIGHT, r: 13 },
  replyLabel: { x: RIGHT, textAnchor: "middle", fontSize: "13", fontWeight: "bold" },
  drawing: { className: LAB_LOOKS.drawing, fill: "none" },
  domainOval: { cx: LEFT, rx: 34, stroke: INK, strokeWidth: "1.4" },
  codomainOval: { cx: RIGHT, rx: 34, stroke: INK, strokeWidth: "1.4" },
  domainLabel: {
    x: LEFT,
    y: 22,
    textAnchor: "middle",
    fontSize: "15",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  codomainLabel: {
    x: RIGHT,
    y: 22,
    textAnchor: "middle",
    fontSize: "15",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
} as const;

interface ReplyNodeProps {
  readonly yAt: (count: number, index: number) => number;
  readonly replies: PartialFunctionMember[];
  readonly replyIndex: number;
  readonly litY: string[];
  readonly id: string;
}

/** One reply of the codomain. */
export function ReplyNode({ yAt, replies, replyIndex, litY, id }: ReplyNodeProps) {
  const centerY = yAt(replies.length, replyIndex);
  const isLit = includes(litY, id);
  const replyFill = isLit ? GOLD : "var(--bg-surface)";
  const replyStroke = isLit ? GOLD : INK;
  const replyStrokeWidth = isLit ? 2.6 : 1.4;
  const replyTextFill = isLit ? "#111827" : "var(--ink-primary)";
  const replyLabelY = centerY + 4.5;
  return (
    <g>
      <circle
        {...PARTIAL_FUNCTION_ARROW_STEPS.replyDisc}
        cy={centerY}
        fill={replyFill}
        stroke={replyStroke}
        strokeWidth={replyStrokeWidth}
      />
      <text {...PARTIAL_FUNCTION_ARROW_STEPS.replyLabel} y={replyLabelY} fill={replyTextFill}>
        {id}
      </text>
    </g>
  );
}

interface SignalNodeProps {
  readonly yAt: (count: number, index: number) => number;
  readonly signals: PartialFunctionSignal[];
  readonly signalIndex: number;
  readonly statusOf: (x: string) => SignalStatus;
  readonly id: string;
  readonly definedMark: string;
  readonly undefinedMark: string;
  readonly color: string;
}

/** One signal, crossed out when the book says nothing about it. */
export function SignalNode({
  yAt,
  signals,
  signalIndex,
  statusOf,
  id,
  definedMark,
  undefinedMark,
  color,
}: SignalNodeProps) {
  const centerY = yAt(signals.length, signalIndex);
  const status = statusOf(id);
  const ring = ringOf(status);
  const mark = match(status)
    .with("defined", constant(definedMark))
    .with("undefined", constant(undefinedMark))
    .otherwise(constant(""));
  const markFill = status === "defined" ? GOLD : MUTED;
  const signalLabelY = centerY + 4.5;
  const signalMarkY = centerY + 5;
  return (
    <g>
      <circle
        {...PARTIAL_FUNCTION_ARROW_STEPS.signalDisc}
        cy={centerY}
        fill={color}
        stroke={ring.stroke}
        strokeWidth={ring.width}
        strokeDasharray={ring.dash}
        opacity={ring.opacity}
      />
      <text {...PARTIAL_FUNCTION_ARROW_STEPS.signalLabel} y={signalLabelY}>
        {id}
      </text>
      <text {...PARTIAL_FUNCTION_ARROW_STEPS.signalMark} y={signalMarkY} fill={markFill}>
        {mark}
      </text>
    </g>
  );
}
