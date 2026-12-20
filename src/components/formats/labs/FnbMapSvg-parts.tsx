"use client";

import React from "react";
import type { FnbMember } from "@/data/schema/function-basics-lab";
import { MAP, type MapPt } from "./fnb-map-geometry";
import { fnb } from "./FunctionBasicsLabs.styles";

export const COLOR = {
  one: "var(--accent-secondary)",
  many: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-primary)",
  muted: "var(--ink-muted)",
  line: "var(--border-strong)",
};

const keyPress = (fn?: () => void) => (e: React.KeyboardEvent) => {
  if (!fn || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  fn();
};

export const FNB_MAP_SVG = {
  ring: { fill: "none", stroke: COLOR.gold, strokeWidth: 2.2 },
  dot: { strokeWidth: 2.2 },
  dotLabel: { textAnchor: "middle", fontWeight: "700", fill: COLOR.ink },
  nameLabel: { fontSize: "12", fontWeight: "600", fill: COLOR.muted },
  oval: { fill: "var(--bg-elevated)", stroke: COLOR.line, strokeWidth: 1.6 },
  ovalName: { textAnchor: "middle", fontSize: "12", fontWeight: "700", fill: COLOR.muted },
  drawing: { viewBox: `0 0 ${MAP.width} ${MAP.height}`, className: fnb.mapSvg(), fill: "none" },
} as const;

interface MemberDotProps {
  readonly member: FnbMember;
  readonly side: "left" | "right";
  readonly spot: MapPt;
  readonly radius: number;
  readonly stroke: string;
  readonly isPicked: boolean;
  /** An argument without a value. */
  readonly isLonely: boolean;
  readonly isReached: boolean;
  readonly onPress?: (id: string) => void;
}

/** One member of a set: its letter in the dot, its name outside the oval. */
export function MemberDot({ member, side, spot, radius, stroke, isPicked, isLonely, isReached, onPress }: MemberDotProps) {
  const { id, name } = member;
  const { x, y } = spot;
  const pressThis = onPress ? () => onPress(id) : undefined;
  const button = onPress ? { role: "button", tabIndex: 0 } : {};
  const ring = { r: radius + 5, strokeDasharray: isLonely ? "4 3" : undefined };
  const dotRing = isPicked || isLonely ? <circle cx={x} cy={y} {...FNB_MAP_SVG.ring} {...ring} /> : null;
  const dotFill = isReached ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))" : "var(--bg-surface)";
  const dotFontSize = radius > 12 ? 13 : 12;
  const namePlace =
    side === "left"
      ? { x: x - radius - 7, y: y + 4, textAnchor: "end" as const }
      : { x: x + radius + 7, y: y + 4, textAnchor: "start" as const };
  const dotLabelY = y + 4.5;
  return (
    <g {...button} aria-label={name} className={fnb.node({ readOnly: !onPress })} onClick={pressThis} onKeyDown={keyPress(pressThis)}>
      {dotRing}
      <circle cx={x} cy={y} r={radius} fill={dotFill} stroke={stroke} {...FNB_MAP_SVG.dot} />
      <text x={x} y={dotLabelY} {...FNB_MAP_SVG.dotLabel} fontSize={dotFontSize}>
        {id}
      </text>
      <text {...namePlace} {...FNB_MAP_SVG.nameLabel}>
        {name}
      </text>
    </g>
  );
}
