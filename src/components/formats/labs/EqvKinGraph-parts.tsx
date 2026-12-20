"use client";

import React from "react";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { GRAPH, namePlacement, type Pt } from "./prop-graph-geometry";
import { eqv } from "./EquivalenceLabs.styles";
import { wordInk } from "./word-ink";

const PAD = 24;

export const GHOST = "var(--accent-gold)";

export const EQV_KIN_GRAPH = {
  loop: { strokeWidth: 2, opacity: 0.85 },
  mutual: { strokeWidth: 2.4, strokeLinecap: "round" },
  ghost: { stroke: GHOST, strokeWidth: 2.4, strokeDasharray: "5 4" },
  halo: { r: GRAPH.node + 5, opacity: 0.35 },
  roof: { fill: "var(--bg-surface)", strokeLinejoin: "round" },
  memberLabel: { textAnchor: "middle", fontSize: "15", fontWeight: "700", fontStyle: "italic" },
  memberName: { fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { viewBox: `${-PAD} ${-PAD} ${GRAPH.width + PAD * 2} ${GRAPH.height + PAD * 2}`, className: eqv.graphSvg(), fill: "none" },
} as const;

interface HouseMarkProps {
  readonly at: Record<string, Pt>;
  readonly h: EquivalenceHouse;
  readonly selected: string | null;
  readonly colorOf: (id: string) => string;
  readonly isReadOnly: boolean;
  readonly onNodeClick: ((id: string) => void) | undefined;
  readonly press: (id: string) => (e: React.KeyboardEvent) => void;
}

/** One house: its roof in the colour of its class, and its name. */
export function HouseMark({ at, h, selected, colorOf, isReadOnly, onNodeClick, press }: HouseMarkProps) {
  const p = at[h.id];
  const isSelected = selected === h.id;
  const name = namePlacement(p);
  const color = colorOf(h.id);
  const houseRole = isReadOnly ? undefined : "button";
  const houseTabIndex = isReadOnly ? undefined : 0;
  const clickHouse = () => onNodeClick?.(h.id);
  const pressHouse = isReadOnly ? undefined : press(h.id);
  const haloFill = isSelected ? GHOST : "transparent";
  const roofStroke = isSelected ? GHOST : color;
  const roofStrokeWidth = isSelected ? 3 : 2.4;
  const roofPath = `M ${p.x - 15} ${p.y - 2} L ${p.x} ${p.y - 17} L ${p.x + 15} ${p.y - 2} V ${p.y + 14} H ${p.x - 15} Z`;
  const memberLabelY = p.y + 10;
  return (
    <g
      role={houseRole}
      tabIndex={houseTabIndex}
      aria-label={h.name}
      className={eqv.node({ readOnly: isReadOnly })}
      onClick={clickHouse}
      onKeyDown={pressHouse}
    >
      <circle cx={p.x} cy={p.y} {...EQV_KIN_GRAPH.halo} fill={haloFill} />
      <path d={roofPath} {...EQV_KIN_GRAPH.roof} stroke={roofStroke} strokeWidth={roofStrokeWidth} />
      <text x={p.x} y={memberLabelY} {...EQV_KIN_GRAPH.memberLabel} fill={wordInk(color)}>
        {h.id}
      </text>
      <text x={name.x} y={name.y} textAnchor={name.anchor} {...EQV_KIN_GRAPH.memberName}>
        {h.name}
      </text>
    </g>
  );
}
