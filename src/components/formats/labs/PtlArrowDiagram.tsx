"use client";

import React, { useId } from "react";
import { find, findIndex, map } from "lodash-es";
import type { PtlMember, PtlSignal } from "@/data/schema/partial-lab";
import type { BookReading, Entry, SignalStatus } from "./ptl-book-math";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { LEFT, RIGHT, RED, PTL_ARROW_STEPS, ReplyNode, SignalNode } from "./PtlArrowDiagram-parts";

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

const TOP = 46;

const GAP = 38;

const TEAL = "var(--accent-secondary)";

/** Signals on the left in their lantern colours (dom f ringed in gold, dark ones dashed with ↑), replies on the right. */
export function PtlArrowDiagram({
  signals,
  replies,
  entries,
  reading,
  domainName,
  codomainName,
  definedMark,
  undefinedMark,
  litY = [],
}: PtlArrowDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = Math.max(signals.length, replies.length);
  const h = TOP + rows * GAP + 12;
  const yAt = (count: number, idx: number) => TOP + (rows - count) * (GAP / 2) + idx * GAP + GAP / 2;
  const leftY = (x: string) => yAt(signals.length, findIndex(signals, { id: x }));
  const rightY = (y: string) => yAt(replies.length, findIndex(replies, { id: y }));
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";

  const arrowHeads = map(
    [
      { id: "ok", color: TEAL },
      { id: "clash", color: RED },
    ],
    ({ id, color }) => {
      const headId = `${uid}-${id}`;
      return <ArrowheadMarker key={id} id={headId} color={color} shape={ARROWHEADS.small} />;
    },
  );
  const entryArrows = map(entries, ({ x, y }) => {
    const [y1, y2] = [leftY(x), rightY(y)];
    const isClash = statusOf(x) === "clash";
    const arrowStroke = isClash ? RED : TEAL;
    const arrowDash = isClash ? "5 3" : undefined;
    const arrowHead = `url(#${uid}-${isClash ? "clash" : "ok"})`;
    const arrowKey = `a-${x}-${y}`;
    const arrowPath = `M${LEFT + 15} ${y1} C${LEFT + 66} ${y1} ${RIGHT - 66} ${y2} ${RIGHT - 18} ${y2}`;
    return (
      <path
        key={arrowKey}
        d={arrowPath}
        stroke={arrowStroke}
        {...PTL_ARROW_STEPS.arrow}
        strokeDasharray={arrowDash}
        markerEnd={arrowHead}
      />
    );
  });
  const signalNodes = map(signals, ({ id, color }, i) => {
    const signalKey = `s-${id}`;
    return (
      <SignalNode
        key={signalKey}
        yAt={yAt}
        signals={signals}
        i={i}
        statusOf={statusOf}
        id={id}
        definedMark={definedMark}
        undefinedMark={undefinedMark}
        color={color}
      />
    );
  });
  const replyNodes = map(replies, ({ id }, i) => {
    const replyKey = `r-${id}`;
    return <ReplyNode key={replyKey} yAt={yAt} replies={replies} i={i} litY={litY} id={id} />;
  });
  const drawingViewBox = `0 0 ${W} ${h}`;
  const domainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  const codomainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  return (
    <svg viewBox={drawingViewBox} {...PTL_ARROW_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      <ellipse {...PTL_ARROW_STEPS.domainOval} {...domainOvalFrame} />
      <ellipse {...PTL_ARROW_STEPS.codomainOval} {...codomainOvalFrame} />
      <text {...PTL_ARROW_STEPS.domainLabel}>{domainName}</text>
      <text {...PTL_ARROW_STEPS.codomainLabel}>{codomainName}</text>
      {entryArrows}
      {signalNodes}
      {replyNodes}
    </svg>
  );
}
