"use client";

import React from "react";
import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlSignal } from "@/data/schema/partial-lab";
import type { SignalStatus } from "./ptl-book-math";
import { LAB_LOOKS } from "./lab-looks";

export const LEFT = 86;

export const RIGHT = 222;

const INK = "var(--ink-secondary)";

export const RED = "var(--accent-primary)";

const GOLD = "var(--accent-gold)";

const MUTED = "var(--ink-muted)";

const ringOf = (status: SignalStatus) =>
  match(status)
    .with("defined", () => ({ stroke: GOLD, width: 3.2, dash: undefined, opacity: 1 }))
    .with("clash", () => ({ stroke: RED, width: 3.2, dash: undefined, opacity: 1 }))
    .otherwise(() => ({ stroke: MUTED, width: 1.6, dash: "3 3", opacity: 0.55 }));

export const PTL_ARROW_STEPS = {
  arrow: { strokeWidth: 2.4 },
  signalDisc: { cx: LEFT, r: 13 },
  signalLabel: { x: LEFT, textAnchor: "middle", fontSize: "13", fontWeight: "bold", fill: "#111827" },
  signalMark: { x: LEFT - 48, textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
  replyDisc: { cx: RIGHT, r: 13 },
  replyLabel: { x: RIGHT, textAnchor: "middle", fontSize: "13", fontWeight: "bold" },
  drawing: { className: LAB_LOOKS.drawing, fill: "none" },
  domainOval: { cx: LEFT, rx: 34, stroke: INK, strokeWidth: "1.4" },
  codomainOval: { cx: RIGHT, rx: 34, stroke: INK, strokeWidth: "1.4" },
  domainLabel: { x: LEFT, y: 22, textAnchor: "middle", fontSize: "15", fontStyle: "italic", fill: "var(--ink-primary)" },
  codomainLabel: { x: RIGHT, y: 22, textAnchor: "middle", fontSize: "15", fontStyle: "italic", fill: "var(--ink-primary)" },
} as const;

interface ReplyNodeProps {
  readonly yAt: (count: number, idx: number) => number;
  readonly replies: PtlMember[];
  readonly i: number;
  readonly litY: string[];
  readonly id: string;
}

/** One reply of the codomain. */
export function ReplyNode({ yAt, replies, i, litY, id }: ReplyNodeProps) {
  const cy = yAt(replies.length, i);
  const isLit = includes(litY, id);
  const replyFill = isLit ? GOLD : "var(--bg-surface)";
  const replyStroke = isLit ? GOLD : INK;
  const replyStrokeWidth = isLit ? 2.6 : 1.4;
  const replyTextFill = isLit ? "#111827" : "var(--ink-primary)";
  const replyLabelY = cy + 4.5;
  return (
    <g>
      <circle {...PTL_ARROW_STEPS.replyDisc} cy={cy} fill={replyFill} stroke={replyStroke} strokeWidth={replyStrokeWidth} />
      <text {...PTL_ARROW_STEPS.replyLabel} y={replyLabelY} fill={replyTextFill}>
        {id}
      </text>
    </g>
  );
}

interface SignalNodeProps {
  readonly yAt: (count: number, idx: number) => number;
  readonly signals: PtlSignal[];
  readonly i: number;
  readonly statusOf: (x: string) => SignalStatus;
  readonly id: string;
  readonly definedMark: string;
  readonly undefinedMark: string;
  readonly color: string;
}

/** One signal, crossed out when the book says nothing about it. */
export function SignalNode({ yAt, signals, i, statusOf, id, definedMark, undefinedMark, color }: SignalNodeProps) {
  const cy = yAt(signals.length, i);
  const status = statusOf(id);
  const ring = ringOf(status);
  const mark = match(status)
    .with("defined", () => definedMark)
    .with("undefined", () => undefinedMark)
    .otherwise(() => "");
  const markFill = status === "defined" ? GOLD : MUTED;
  const signalLabelY = cy + 4.5;
  const signalMarkY = cy + 5;
  return (
    <g>
      <circle
        {...PTL_ARROW_STEPS.signalDisc}
        cy={cy}
        fill={color}
        stroke={ring.stroke}
        strokeWidth={ring.width}
        strokeDasharray={ring.dash}
        opacity={ring.opacity}
      />
      <text {...PTL_ARROW_STEPS.signalLabel} y={signalLabelY}>
        {id}
      </text>
      <text {...PTL_ARROW_STEPS.signalMark} y={signalMarkY} fill={markFill}>
        {mark}
      </text>
    </g>
  );
}
