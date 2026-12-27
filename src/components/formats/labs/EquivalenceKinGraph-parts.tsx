"use client";

import React from "react";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { GRAPH, namePlacement, type Point } from "./prop-graph-geometry";
import { equivalence } from "./EquivalenceLabs.styles";
import { wordInk } from "./word-ink";

const PAD = 24;

export const GHOST = "var(--accent-gold)";

export const EQUIVALENCE_KIN_GRAPH = {
  loop: { strokeWidth: 2, opacity: 0.85 },
  mutual: { strokeWidth: 2.4, strokeLinecap: "round" },
  ghost: { stroke: GHOST, strokeWidth: 2.4, strokeDasharray: "5 4" },
  halo: { r: GRAPH.node + 5, opacity: 0.35 },
  roof: { fill: "var(--bg-surface)", strokeLinejoin: "round" },
  memberLabel: { textAnchor: "middle", fontSize: "15", fontWeight: "700", fontStyle: "italic" },
  memberName: { fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: {
    viewBox: `${-PAD} ${-PAD} ${GRAPH.width + PAD * 2} ${GRAPH.height + PAD * 2}`,
    className: equivalence.graphSvg(),
    fill: "none",
  },
} as const;

interface HouseMarkProps {
  readonly at: Record<string, Point>;
  readonly house: EquivalenceHouse;
  readonly selected: string | null;
  readonly colorOf: (id: string) => string;
  readonly isReadOnly: boolean;
  readonly onNodeClick: ((id: string) => void) | undefined;
  readonly press: (id: string) => (event: React.KeyboardEvent) => void;
}

/** One house: its roof in the colour of its class, and its name. */
export function HouseMark({ at, house, selected, colorOf, isReadOnly, onNodeClick, press }: HouseMarkProps) {
  const point = at[house.id];
  const isSelected = selected === house.id;
  const name = namePlacement(point);
  const color = colorOf(house.id);
  const houseRole = isReadOnly ? undefined : "button";
  const houseTabIndex = isReadOnly ? undefined : 0;
  const housePressed = isReadOnly ? undefined : isSelected;
  const clickHouse = () => onNodeClick?.(house.id);
  const pressHouse = isReadOnly ? undefined : press(house.id);
  const haloFill = isSelected ? GHOST : "transparent";
  const roofStroke = isSelected ? GHOST : color;
  const roofStrokeWidth = isSelected ? 3 : 2.4;
  const roofPath = `M ${point.x - 15} ${point.y - 2} L ${point.x} ${point.y - 17} L ${point.x + 15} ${point.y - 2} V ${point.y + 14} H ${point.x - 15} Z`;
  const memberLabelY = point.y + 10;
  return (
    <g
      role={houseRole}
      tabIndex={houseTabIndex}
      aria-label={house.name}
      aria-pressed={housePressed}
      className={equivalence.node({ readOnly: isReadOnly })}
      onClick={clickHouse}
      onKeyDown={pressHouse}
    >
      <circle cx={point.x} cy={point.y} {...EQUIVALENCE_KIN_GRAPH.halo} fill={haloFill} />
      <path d={roofPath} {...EQUIVALENCE_KIN_GRAPH.roof} stroke={roofStroke} strokeWidth={roofStrokeWidth} />
      <text x={point.x} y={memberLabelY} {...EQUIVALENCE_KIN_GRAPH.memberLabel} fill={wordInk(color)}>
        {house.id}
      </text>
      <text x={name.x} y={name.y} textAnchor={name.anchor} {...EQUIVALENCE_KIN_GRAPH.memberName}>
        {house.name}
      </text>
    </g>
  );
}
