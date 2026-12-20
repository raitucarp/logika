"use client";

import React, { useId } from "react";
import { find, findIndex, map } from "lodash-es";
import type { PartialFunctionMember, PartialFunctionSignal } from "@/data/schema/partial-lab";
import type { BookReading, Entry, SignalStatus } from "./partial-function-book-math";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import {
  LEFT,
  RIGHT,
  RED,
  PARTIAL_FUNCTION_ARROW_STEPS,
  ReplyNode,
  SignalNode,
} from "./PartialFunctionArrowDiagram-parts";

interface RenderArrowHeadInput {
  id: string;
  color: string;
}

interface PartialFunctionArrowDiagramProps {
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionMember[];
  readonly entries: Entry[];
  readonly reading: BookReading;
  readonly domainName: string;
  readonly codomainName: string;
  readonly definedMark: string;
  readonly undefinedMark: string;
  /** Replies lit in gold (e.g. the range). */
  readonly litY?: string[];
}

const DRAWING_WIDTH = 300;

const TOP = 46;

const GAP = 38;

const TEAL = "var(--accent-secondary)";

/** Signals on the left in their lantern colours (dom f ringed in gold, dark ones dashed with ↑), replies on the right. */
export function PartialFunctionArrowDiagram({
  signals,
  replies,
  entries,
  reading,
  domainName,
  codomainName,
  definedMark,
  undefinedMark,
  litY = [],
}: PartialFunctionArrowDiagramProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const rows = Math.max(signals.length, replies.length);
  const drawingHeight = TOP + rows * GAP + 12;
  const yAt = (count: number, index: number) => TOP + (rows - count) * (GAP / 2) + index * GAP + GAP / 2;
  const leftY = (x: string) => yAt(signals.length, findIndex(signals, { id: x }));
  const rightY = (y: string) => yAt(replies.length, findIndex(replies, { id: y }));
  const statusOf = (x: string): SignalStatus => find(reading.rows, { x })?.status ?? "undefined";
  const renderArrowHead = ({ id, color }: RenderArrowHeadInput) => {
    const headId = `${uniqueIdentifier}-${id}`;
    return <ArrowheadMarker key={id} id={headId} color={color} shape={ARROWHEADS.small} />;
  };

  const arrowHeads = map(
    [
      { id: "ok", color: TEAL },
      { id: "clash", color: RED },
    ],
    renderArrowHead
  );
  const renderEntryArrow = ({ x, y }: Entry) => {
    const [y1, y2] = [leftY(x), rightY(y)];
    const isClash = statusOf(x) === "clash";
    const arrowStroke = isClash ? RED : TEAL;
    const arrowDash = isClash ? "5 3" : undefined;
    const arrowHead = `url(#${uniqueIdentifier}-${isClash ? "clash" : "ok"})`;
    const arrowKey = `a-${x}-${y}`;
    const arrowPath = `M${LEFT + 15} ${y1} C${LEFT + 66} ${y1} ${RIGHT - 66} ${y2} ${RIGHT - 18} ${y2}`;
    return (
      <path
        key={arrowKey}
        d={arrowPath}
        stroke={arrowStroke}
        {...PARTIAL_FUNCTION_ARROW_STEPS.arrow}
        strokeDasharray={arrowDash}
        markerEnd={arrowHead}
      />
    );
  };
  const entryArrows = map(entries, renderEntryArrow);
  const renderSignalNode = ({ id, color }: PartialFunctionSignal, index: number) => {
    const signalKey = `s-${id}`;
    return (
      <SignalNode
        key={signalKey}
        yAt={yAt}
        signals={signals}
        signalIndex={index}
        statusOf={statusOf}
        id={id}
        definedMark={definedMark}
        undefinedMark={undefinedMark}
        color={color}
      />
    );
  };
  const signalNodes = map(signals, renderSignalNode);
  const renderReplyNode = ({ id }: PartialFunctionMember, index: number) => {
    const replyKey = `r-${id}`;
    return <ReplyNode key={replyKey} yAt={yAt} replies={replies} replyIndex={index} litY={litY} id={id} />;
  };
  const replyNodes = map(replies, renderReplyNode);
  const drawingViewBox = `0 0 ${DRAWING_WIDTH} ${drawingHeight}`;
  const domainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  const codomainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  return (
    <svg viewBox={drawingViewBox} {...PARTIAL_FUNCTION_ARROW_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      <ellipse {...PARTIAL_FUNCTION_ARROW_STEPS.domainOval} {...domainOvalFrame} />
      <ellipse {...PARTIAL_FUNCTION_ARROW_STEPS.codomainOval} {...codomainOvalFrame} />
      <text {...PARTIAL_FUNCTION_ARROW_STEPS.domainLabel}>{domainName}</text>
      <text {...PARTIAL_FUNCTION_ARROW_STEPS.codomainLabel}>{codomainName}</text>
      {entryArrows}
      {signalNodes}
      {replyNodes}
    </svg>
  );
}
