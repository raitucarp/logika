"use client";

import { useId } from "react";
import { includes, map } from "lodash-es";
import type { NatValue } from "./function-kind-nat-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { functionKind } from "./FunctionKindsLabs.styles";
import type {
  ArgumentNodeProps,
  FunctionKindNaturalStripProps,
  RenderArgumentNodeInput,
  RenderArrowPathInput,
} from "./function-kind-natural-strip-types";
import {
  BOTTOM,
  FUNCTION_KIND_NATURAL_STRIP,
  NODE_RADIUS,
  TOP,
  ValueNode,
  xAt,
} from "./function-kind-natural-strip-parts";

/** One input, lit when picked. */
function ArgumentNode({ x }: ArgumentNodeProps) {
  return (
    <g>
      <circle cx={xAt(x)} {...FUNCTION_KIND_NATURAL_STRIP.inputDisc} />
      <text x={xAt(x)} {...FUNCTION_KIND_NATURAL_STRIP.inputLabel}>
        {x}
      </text>
    </g>
  );
}

const renderArgumentNode = ({ x }: RenderArgumentNodeInput) => <ArgumentNode key={x} x={x} />;

/** Arguments 0 … n − 1 on top, values 0 … n − 1 below, an arrow from each x to f(x). */
export function FunctionKindNaturalStrip({
  win,
  inputsLabel,
  valuesLabel,
  picked,
  onPick,
}: FunctionKindNaturalStripProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const length = win.values.length;
  const width = xAt(length - 1) + 70;
  const into = picked === null ? [] : (win.values[picked]?.inWindow ?? []);
  const renderArrowHead = (tone: string) => {
    const headFill = tone === "pick" ? "var(--accent-gold)" : "var(--ink-secondary)";
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={headFill} />;
  };

  const arrowHeads = map(["idle", "pick"], renderArrowHead);
  const renderArrowPath = ({ x, isInside, y }: RenderArrowPathInput) => {
    const isHot = includes(into, x);
    const tone = isHot ? "pick" : "idle";
    const stroke = isHot ? "var(--accent-gold)" : "var(--ink-secondary)";
    const end = isInside ? { x: xAt(y), y: BOTTOM - NODE_RADIUS - 5 } : { x: width - 10, y: BOTTOM - 46 };
    const arrowWidth = isHot ? 3 : 1.8;
    const arrowDash = isInside ? undefined : "5 4";
    const farValueX = width - 12;
    const outsideLabel = !isInside ? (
      <text x={farValueX} {...FUNCTION_KIND_NATURAL_STRIP.farValue}>
        {y}
      </text>
    ) : null;
    const arrow = {
      d: `M${xAt(x)} ${TOP + NODE_RADIUS + 2} L${end.x} ${end.y}`,
      markerEnd: `url(#${uniqueIdentifier}-${tone})`,
    };
    return (
      <g key={x}>
        <path {...arrow} stroke={stroke} strokeWidth={arrowWidth} strokeDasharray={arrowDash} />
        {outsideLabel}
      </g>
    );
  };
  const arrowPaths = map(win.arrows, renderArrowPath);
  const argumentNodes = map(win.arrows, renderArgumentNode);
  const renderValueNode = (value: NatValue) => (
    <ValueNode key={value.y} onPick={onPick} value={value} picked={picked} />
  );
  const valueNodes = map(win.values, renderValueNode);
  const drawingViewBox = `0 0 ${width} 250`;
  return (
    <div className={functionKind.stripScroll()}>
      <svg viewBox={drawingViewBox} {...FUNCTION_KIND_NATURAL_STRIP.drawing}>
        <defs>{arrowHeads}</defs>
        <text {...FUNCTION_KIND_NATURAL_STRIP.inputsName}>{inputsLabel}</text>
        <text {...FUNCTION_KIND_NATURAL_STRIP.valuesName}>{valuesLabel}</text>

        {arrowPaths}

        {argumentNodes}

        {valueNodes}
      </svg>
    </div>
  );
}
