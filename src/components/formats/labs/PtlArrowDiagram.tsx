"use client";

import React, { useId } from "react";
import { find, findIndex, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlMember, PtlSignal } from "@/data/schema/partial-lab";
import type { BookReading, Entry, SignalStatus } from "./ptl-book-math";

interface PtlArrowDiagramProps {
  readonly signals: PtlSignal[];
  readonly replies: PtlMember[];
  readonly entries: Entry[];
  readonly reading: BookReading;
  readonly domainName: string;
  readonly codomainName: string;
  readonly definedMark: string;
  readonly undefinedMark: string;
  /** Replies lit in gold (e.g. the range). */
  readonly litY?: string[];
}

const W = 300;
const LEFT = 86;
const RIGHT = 222;
const TOP = 46;
const GAP = 38;
const INK = "var(--ink-secondary)";
const RED = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const MUTED = "var(--ink-muted)";

const ringOf = (status: SignalStatus) =>
  match(status)
    .with("defined", () => ({ stroke: GOLD, width: 3.2, dash: undefined, opacity: 1 }))
    .with("clash", () => ({ stroke: RED, width: 3.2, dash: undefined, opacity: 1 }))
    .otherwise(() => ({ stroke: MUTED, width: 1.6, dash: "3 3", opacity: 0.55 }));

/** Signals on the left in their lantern colours (dom f ringed in gold, dark ones dashed with ↑), replies on the right. */
export function PtlArrowDiagram({ signals, replies, entries, reading, domainName, codomainName, definedMark, undefinedMark, litY = [] }: PtlArrowDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = Math.max(signals.length, replies.length);
  const h = TOP + rows * GAP + 12;
  const yAt = (count: number, idx: number) => TOP + (rows - count) * (GAP / 2) + idx * GAP + GAP / 2;
  const leftY = (x: string) => yAt(signals.length, findIndex(signals, { id: x }));
  const rightY = (y: string) => yAt(replies.length, findIndex(replies, { id: y }));
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";

  const arrowHeads = map([{ id: "ok", color: TEAL }, { id: "clash", color: RED }], ({ id, color }) => (
    <marker key={id} id={`${uid}-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={color} />
    </marker>
  ));
  const entryArrows = map(entries, ({ x, y }) => {
    const [y1, y2] = [leftY(x), rightY(y)];
    const isClash = statusOf(x) === "clash";
    const arrowStroke = isClash ? RED : TEAL;
    const arrowDash = isClash ? "5 3" : undefined;
    const arrowHead = `url(#${uid}-${isClash ? "clash" : "ok"})`;
    return (
      <path
        key={`a-${x}-${y}`}
        d={`M${LEFT + 15} ${y1} C${LEFT + 66} ${y1} ${RIGHT - 66} ${y2} ${RIGHT - 18} ${y2}`}
        stroke={arrowStroke}
        strokeWidth={2.4}
        strokeDasharray={arrowDash}
        markerEnd={arrowHead}
      />
    );
  });
  const signalNodes = map(signals, ({ id, color }, i) => {
    const cy = yAt(signals.length, i);
    const status = statusOf(id);
    const ring = ringOf(status);
    const mark = match(status)
      .with("defined", () => definedMark)
      .with("undefined", () => undefinedMark)
      .otherwise(() => "");
    const markFill = status === "defined" ? GOLD : MUTED;
    return (
      <g key={`s-${id}`}>
        <circle cx={LEFT} cy={cy} r={13} fill={color} stroke={ring.stroke} strokeWidth={ring.width} strokeDasharray={ring.dash} opacity={ring.opacity} />
        <text x={LEFT} y={cy + 4.5} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#111827">{id}</text>
        <text x={LEFT - 48} y={cy + 5} textAnchor="middle" fontSize="16" fontWeight="bold" fill={markFill}>{mark}</text>
      </g>
    );
  });
  const replyNodes = map(replies, ({ id }, i) => {
    const cy = yAt(replies.length, i);
    const isLit = includes(litY, id);
    const replyFill = isLit ? GOLD : "var(--bg-surface)";
    const replyStroke = isLit ? GOLD : INK;
    const replyStrokeWidth = isLit ? 2.6 : 1.4;
    const replyTextFill = isLit ? "#111827" : "var(--ink-primary)";
    return (
      <g key={`r-${id}`}>
        <circle cx={RIGHT} cy={cy} r={13} fill={replyFill} stroke={replyStroke} strokeWidth={replyStrokeWidth} />
        <text x={RIGHT} y={cy + 4.5} textAnchor="middle" fontSize="13" fontWeight="bold" fill={replyTextFill}>{id}</text>
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full select-none" fill="none">
      <defs>
        {arrowHeads}
      </defs>
      <ellipse cx={LEFT} cy={TOP + (rows * GAP) / 2} rx={34} ry={(rows * GAP) / 2 + 8} stroke={INK} strokeWidth="1.4" />
      <ellipse cx={RIGHT} cy={TOP + (rows * GAP) / 2} rx={34} ry={(rows * GAP) / 2 + 8} stroke={INK} strokeWidth="1.4" />
      <text x={LEFT} y={22} textAnchor="middle" fontSize="15" fontStyle="italic" fill="var(--ink-primary)">{domainName}</text>
      <text x={RIGHT} y={22} textAnchor="middle" fontSize="15" fontStyle="italic" fill="var(--ink-primary)">{codomainName}</text>
      {entryArrows}
      {signalNodes}
      {replyNodes}
    </svg>
  );
}
