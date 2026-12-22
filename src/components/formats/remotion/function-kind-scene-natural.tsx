"use client";

import React from "react";
import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionKindNatFunctionId } from "@/data/schema/function-kinds-lab";
import { natWindow } from "@/components/formats/labs/function-kind-nat-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { FUNCTION_KIND_VIEW } from "./function-kind-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { NatValue } from "@/components/formats/labs/function-kind-nat-math";
import * as Drawing from "@/components/ui/Drawing";

interface RenderStripArrowInput {
  isInside: boolean;
  y: number;
  x: number;
}

const WINDOW_SIZE = 6;
const STEP = 56;
const DOT_RADIUS = 13;

interface StripProps {
  readonly id: FunctionKindNatFunctionId;
  readonly x: number;
  readonly y: number;
  readonly title?: string;
  readonly stamp?: string;
  readonly stampTone: SceneTone;
  readonly frame: number;
  readonly start: number;
}

const NAT_STRIP = {
  arrowLine: { stroke: TONE_HEX.base, strokeWidth: "2.4" },
  sourceDisc: { r: DOT_RADIUS, fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "2.6" },
  sourceText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "15", fontWeight: "bold" },
  ringCircle: { r: DOT_RADIUS + 6, fill: "none", strokeWidth: "3", strokeDasharray: "5 3" },
  targetDisc: { r: DOT_RADIUS, fill: "#13202e", stroke: TONE_HEX.gold, strokeWidth: "2.6" },
  targetText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "15", fontWeight: "bold" },
  titleText: { fill: TONE_HEX.gold, fontSize: "17", fontWeight: "bold" },
  verdict: { width: 168 },
} as const;

const isLengthAboveOne = ({ inWindow }: NatValue) => inWindow.length > 1;

/** f on the window 0 … 5: arguments on top, values below; nobody-reaches values ringed coral, collisions gold. */
function NatStrip({ id, x, y, title, stamp, stampTone, frame, start }: StripProps) {
  const win = natWindow(id, WINDOW_SIZE);
  const xAt = (number: number) => x + 24 + number * STEP;
  const [top, bottom] = [y + 30, y + 100];
  const ringProgress = grow(frame, start + 30, start + 40);
  const uniqueIdentifier = `fnk-nat-${id}`;
  const renderStripArrow = ({ isInside, y, x }: RenderStripArrowInput, index: number) => {
    const progress = grow(frame, start + 4 + index * 3, start + 14 + index * 3);
    const end = isInside ? { x: xAt(y), y: bottom - DOT_RADIUS - 4 } : { x: xAt(WINDOW_SIZE - 1) + 46, y: bottom - 24 };
    const screenX = xAt(x);
    const arrowDash = isInside ? undefined : "5 4";
    const arrowHead = progress > 0.96 ? `url(#${uniqueIdentifier})` : undefined;
    const arrowLinePath = `M${screenX} ${top + DOT_RADIUS + 2} L${screenX + (end.x - screenX) * progress} ${top + DOT_RADIUS + 2 + (end.y - top - DOT_RADIUS - 2) * progress}`;
    return (
      <path key={x} d={arrowLinePath} {...NAT_STRIP.arrowLine} strokeDasharray={arrowDash} markerEnd={arrowHead} />
    );
  };
  const stripArrows = map(win.arrows, renderStripArrow);
  const renderSourceDot = (index: number) => {
    const sourceTextY = top + 5;
    return (
      <g key={index}>
        <circle cx={xAt(index)} cy={top} {...NAT_STRIP.sourceDisc} />
        <text x={xAt(index)} y={sourceTextY} {...NAT_STRIP.sourceText}>
          {index}
        </text>
      </g>
    );
  };
  const sourceDots = map(range(WINDOW_SIZE), renderSourceDot);
  const renderTargetDot = (value: NatValue) => {
    const ring = match(value)
      .with({ status: "miss" }, constant("coral" as const))
      .when(isLengthAboveOne, constant("gold" as const))
      .otherwise(constant(null));
    const targetRing = ring ? (
      <circle cx={xAt(value.y)} cy={bottom} {...NAT_STRIP.ringCircle} stroke={TONE_HEX[ring]} opacity={ringProgress} />
    ) : null;
    const targetTextY = bottom + 5;
    return (
      <g key={value.y}>
        {targetRing}
        <circle cx={xAt(value.y)} cy={bottom} {...NAT_STRIP.targetDisc} />
        <text x={xAt(value.y)} y={targetTextY} {...NAT_STRIP.targetText}>
          {value.y}
        </text>
      </g>
    );
  };
  const targetDots = map(win.values, renderTargetDot);
  const verdict = { x: x + 196, y: y - 6, progress: grow(frame, start + 44, start + 54) };
  return (
    <g>
      <defs>
        <ArrowheadMarker id={uniqueIdentifier} color={TONE_HEX.base} />
      </defs>
      <text x={x} y={y} {...NAT_STRIP.titleText}>
        {title}
      </text>
      {stripArrows}
      {sourceDots}
      {targetDots}
      <Stamp {...verdict} {...NAT_STRIP.verdict} text={stamp} tone={stampTone} />
    </g>
  );
}

/** Babak 2: the four examples on ℕ: constant, identity, successor, and x/2 or (x + 1)/2. */
export function NaturalScene({ frame, labels }: ActionProps) {
  const strips: Omit<StripProps, "frame">[] = [
    { id: "constant", x: 20, y: 30, title: labels.constTitle, stamp: labels.constStamp, stampTone: "coral", start: 0 },
    { id: "identity", x: 462, y: 30, title: labels.idTitle, stamp: labels.idStamp, stampTone: "gold", start: 12 },
    { id: "successor", x: 20, y: 184, title: labels.succTitle, stamp: labels.succStamp, stampTone: "teal", start: 24 },
    { id: "halfUp", x: 462, y: 184, title: labels.halfTitle, stamp: labels.halfStamp, stampTone: "teal", start: 36 },
  ];
  const renderStripRow = (strip: Omit<StripProps, "frame">) => <NatStrip key={strip.id} {...strip} frame={frame} />;
  const stripRows = map(strips, renderStripRow);
  return (
    <Drawing.Canvas viewBox={FUNCTION_KIND_VIEW} style={FULL_SIZE}>
      {stripRows}
    </Drawing.Canvas>
  );
}
