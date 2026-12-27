"use client";

import React from "react";
import type { FunctionBasicsMember } from "@/data/schema/function-basics-lab";
import { MAP, type MapPoint } from "./function-basics-map-geometry";
import { functionBasics } from "./FunctionBasicsLabs.styles";

export const COLOR = {
  one: "var(--accent-secondary)",
  many: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-primary)",
  muted: "var(--ink-muted)",
  line: "var(--border-strong)",
};

const keyPress = (mapping?: VoidFunction) => (event: React.KeyboardEvent) => {
  if (!mapping || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  mapping();
};

export const FUNCTION_BASICS_MAP_SVG = {
  ring: { fill: "none", stroke: COLOR.gold, strokeWidth: 2.2 },
  dot: { strokeWidth: 2.2 },
  dotLabel: { textAnchor: "middle", fontWeight: "700", fill: COLOR.ink },
  nameLabel: { fontSize: "12", fontWeight: "600", fill: COLOR.muted },
  oval: { fill: "var(--bg-elevated)", stroke: COLOR.line, strokeWidth: 1.6 },
  ovalName: { textAnchor: "middle", fontSize: "12", fontWeight: "700", fill: COLOR.muted },
  drawing: { viewBox: `0 0 ${MAP.width} ${MAP.height}`, className: functionBasics.mapSvg(), fill: "none" },
} as const;

interface MemberDotProps {
  readonly member: FunctionBasicsMember;
  readonly side: "left" | "right";
  readonly spot: MapPoint;
  readonly radius: number;
  readonly stroke: string;
  readonly isPicked: boolean;
  /** An argument without a value. */
  readonly isLonely: boolean;
  readonly isReached: boolean;
  readonly onPress?: (id: string) => void;
}

/** One member of a set: its letter in the dot, its name outside the oval. */
export function MemberDot({
  member,
  side,
  spot,
  radius,
  stroke,
  isPicked,
  isLonely,
  isReached,
  onPress,
}: MemberDotProps) {
  const { id, name } = member;
  const { x, y } = spot;
  const pressThis = onPress ? () => onPress(id) : undefined;
  const button = onPress ? { role: "button", tabIndex: 0 } : {};
  const pressedState = onPress ? isPicked : undefined;
  const ring = { r: radius + 5, strokeDasharray: isLonely ? "4 3" : undefined };
  const dotRing = isPicked || isLonely ? <circle cx={x} cy={y} {...FUNCTION_BASICS_MAP_SVG.ring} {...ring} /> : null;
  const dotFill = isReached
    ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))"
    : "var(--bg-surface)";
  const dotFontSize = radius > 12 ? 13 : 12;
  const namePlace =
    side === "left"
      ? { x: x - radius - 7, y: y + 4, textAnchor: "end" as const }
      : { x: x + radius + 7, y: y + 4, textAnchor: "start" as const };
  const dotLabelY = y + 4.5;
  return (
    <g
      {...button}
      aria-label={name}
      aria-pressed={pressedState}
      className={functionBasics.node({ readOnly: !onPress })}
      onClick={pressThis}
      onKeyDown={keyPress(pressThis)}
    >
      {dotRing}
      <circle cx={x} cy={y} r={radius} fill={dotFill} stroke={stroke} {...FUNCTION_BASICS_MAP_SVG.dot} />
      <text x={x} y={dotLabelY} {...FUNCTION_BASICS_MAP_SVG.dotLabel} fontSize={dotFontSize}>
        {id}
      </text>
      <text {...namePlace} {...FUNCTION_BASICS_MAP_SVG.nameLabel}>
        {name}
      </text>
    </g>
  );
}
