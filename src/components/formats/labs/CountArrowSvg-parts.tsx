"use client";

import React from "react";
import { match } from "ts-pattern";
import type { CountMember } from "@/data/schema/cantor-lab";
import { MAP, type MapPoint } from "./function-basics-map-geometry";
import { count } from "./CantorLabs.styles";
import { DRAWN_NODE_LOOKS } from "./drawn-node-focus";
import { constant } from "lodash-es";

export const ARROW_COLORS = {
  ok: "var(--accent-secondary)",
  bad: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-primary)",
  muted: "var(--ink-muted)",
  line: "var(--border-strong)",
};

const onKeys = (mapping: VoidFunction) => (event: React.KeyboardEvent) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  mapping();
};

export const COUNT_ARROW_SVG = {
  ring: { fill: "none", stroke: ARROW_COLORS.gold, strokeWidth: 2.4 },
  dot: { strokeWidth: 2.2 },
  dotLabel: { textAnchor: "middle", fontSize: 13, fontWeight: "700", fill: ARROW_COLORS.ink },
  nameLabel: { fontSize: "12", fontWeight: "600", fill: ARROW_COLORS.muted },
  oval: { fill: "var(--bg-elevated)", stroke: ARROW_COLORS.line, strokeWidth: 1.6 },
  ovalName: { textAnchor: "middle", fontSize: "13", fontWeight: "700", fill: ARROW_COLORS.muted },
  drawing: { viewBox: `0 0 ${MAP.width} ${MAP.height}`, className: count.mapSvg(), fill: "none" },
} as const;

interface MemberDotProps {
  readonly member: CountMember;
  readonly side: "left" | "right";
  readonly spot: MapPoint;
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
  const { member, side, spot, radius, hoverKey, isHovered, isPicked, isBad, isReached, isFixed, onPress, onHover } =
    props;
  const { id, name } = member;
  const { x, y } = spot;
  const isLit = isHovered || isPicked;
  const button = isFixed
    ? { className: "cursor-default" }
    : {
        role: "button",
        tabIndex: 0,
        className: DRAWN_NODE_LOOKS.pressable,
        onClick: onPress,
        onKeyDown: onKeys(onPress),
      };
  const pressedState = isFixed ? undefined : isPicked;
  const hoverDot = () => !isFixed && onHover(hoverKey);
  const clearHover = () => onHover(null);
  const halo = { r: radius + 5, strokeDasharray: isPicked ? undefined : "4 3" };
  const dotHalo = isLit && !isFixed ? <circle cx={x} cy={y} {...COUNT_ARROW_SVG.ring} {...halo} /> : null;
  const dotFill = isReached
    ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))"
    : "var(--bg-surface)";
  const dotStroke = match({ isBad, isLit })
    .with({ isBad: true }, constant(ARROW_COLORS.bad))
    .with({ isLit: true }, constant(ARROW_COLORS.gold))
    .otherwise(constant(ARROW_COLORS.ok));
  const namePlace =
    side === "left"
      ? { x: x - radius - 7, y: y + 4, textAnchor: "end" as const }
      : { x: x + radius + 7, y: y + 4, textAnchor: "start" as const };
  const dotLabel = name || id;
  const dotLabelY = y + 4.5;
  return (
    <g
      aria-label={dotLabel}
      aria-pressed={pressedState}
      {...button}
      onPointerEnter={hoverDot}
      onPointerLeave={clearHover}
    >
      {dotHalo}
      <circle cx={x} cy={y} r={radius} fill={dotFill} stroke={dotStroke} {...COUNT_ARROW_SVG.dot} />
      <text x={x} y={dotLabelY} {...COUNT_ARROW_SVG.dotLabel}>
        {id}
      </text>
      <text {...namePlace} {...COUNT_ARROW_SVG.nameLabel}>
        {name}
      </text>
    </g>
  );
}
