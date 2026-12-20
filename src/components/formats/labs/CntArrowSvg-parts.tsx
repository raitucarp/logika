"use client";

import React from "react";
import { match } from "ts-pattern";
import type { CntMember } from "@/data/schema/cantor-lab";
import { MAP, type MapPt } from "./fnb-map-geometry";
import { cnt } from "./CantorLabs.styles";

export const C = {
  ok: "var(--accent-secondary)",
  bad: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-primary)",
  muted: "var(--ink-muted)",
  line: "var(--border-strong)",
};

const onKeys = (fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  fn();
};

export const CNT_ARROW_SVG = {
  ring: { fill: "none", stroke: C.gold, strokeWidth: 2.4 },
  dot: { strokeWidth: 2.2 },
  dotLabel: { textAnchor: "middle", fontSize: 13, fontWeight: "700", fill: C.ink },
  nameLabel: { fontSize: "12", fontWeight: "600", fill: C.muted },
  oval: { fill: "var(--bg-elevated)", stroke: C.line, strokeWidth: 1.6 },
  ovalName: { textAnchor: "middle", fontSize: "13", fontWeight: "700", fill: C.muted },
  drawing: { viewBox: `0 0 ${MAP.width} ${MAP.height}`, className: cnt.mapSvg(), fill: "none" },
} as const;

interface MemberDotProps {
  readonly member: CntMember;
  readonly side: "left" | "right";
  readonly spot: MapPt;
  readonly radius: number;
  /** Names the dot while the pointer is over it. */
  readonly hoverKey: string;
  readonly isHovered: boolean;
  readonly isPicked: boolean;
  readonly isBad: boolean;
  readonly isReached: boolean;
  readonly isFixed: boolean;
  readonly onPress: () => void;
  readonly onHover: (key: string | null) => void;
}

/** One member of a set: its letter in the dot, its name outside the oval. */
export function MemberDot(props: MemberDotProps) {
  const { member, side, spot, radius, hoverKey, isHovered, isPicked, isBad, isReached, isFixed, onPress, onHover } = props;
  const { id, name } = member;
  const { x, y } = spot;
  const isLit = isHovered || isPicked;
  const button = isFixed
    ? { className: "cursor-default" }
    : { role: "button", tabIndex: 0, className: "cursor-pointer outline-none", onClick: onPress, onKeyDown: onKeys(onPress) };
  const hoverDot = () => !isFixed && onHover(hoverKey);
  const clearHover = () => onHover(null);
  const halo = { r: radius + 5, strokeDasharray: isPicked ? undefined : "4 3" };
  const dotHalo = isLit && !isFixed ? <circle cx={x} cy={y} {...CNT_ARROW_SVG.ring} {...halo} /> : null;
  const dotFill = isReached ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))" : "var(--bg-surface)";
  const dotStroke = match({ isBad, isLit })
    .with({ isBad: true }, () => C.bad)
    .with({ isLit: true }, () => C.gold)
    .otherwise(() => C.ok);
  const namePlace =
    side === "left"
      ? { x: x - radius - 7, y: y + 4, textAnchor: "end" as const }
      : { x: x + radius + 7, y: y + 4, textAnchor: "start" as const };
  const dotLabel = name || id;
  const dotLabelY = y + 4.5;
  return (
    <g aria-label={dotLabel} {...button} onPointerEnter={hoverDot} onPointerLeave={clearHover}>
      {dotHalo}
      <circle cx={x} cy={y} r={radius} fill={dotFill} stroke={dotStroke} {...CNT_ARROW_SVG.dot} />
      <text x={x} y={dotLabelY} {...CNT_ARROW_SVG.dotLabel}>
        {id}
      </text>
      <text {...namePlace} {...CNT_ARROW_SVG.nameLabel}>
        {name}
      </text>
    </g>
  );
}
