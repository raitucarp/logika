"use client";

import React from "react";
import { type SchroederBernsteinChainKind } from "./schroeder-bernstein-chains";
import { schroederBernstein } from "./SchroderLabs.styles";

export const Y = { ternate: 34, tidore: 160 };

export const BOAT_RADIUS = 17;

const KIND_TONE: Record<SchroederBernsteinChainKind, string> = {
  startTernate: "var(--accent-primary)",
  startTidore: "var(--accent-secondary)",
  cycle: "var(--accent-gold)",
  endless: "var(--ink-muted)",
};

export const SCHROEDER_BERNSTEIN_CHAINS_MAP = {
  boatBox: { width: 2 * BOAT_RADIUS + 8, height: 2 * BOAT_RADIUS, rx: BOAT_RADIUS },
  boatLabel: { textAnchor: "middle", fontSize: 13, fontWeight: "bold", fill: "var(--ink-primary)" },
  moreTernate: { y: Y.ternate + 6, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: "var(--ink-muted)" },
  moreTidore: { y: Y.tidore + 6, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: "var(--ink-muted)" },
  ternateStripHead: { className: schroederBernstein.stripHead({ side: "ternate" }) },
  tidoreStripHead: { className: schroederBernstein.stripHead({ side: "tidore" }) },
} as const;

interface ChainBoatProps {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly kind: SchroederBernsteinChainKind;
  /** On the picked chain. */
  readonly isOn: boolean;
  readonly isPicked: boolean;
  readonly onPick: () => void;
}

/** One boat in the colour of its chain. */
export function ChainBoat({ name, x, y, kind, isOn, isPicked, onPick }: ChainBoatProps) {
  const tone = KIND_TONE[kind];
  const boatBox = {
    x: x - BOAT_RADIUS - 4,
    y: y - BOAT_RADIUS,
    fill: `color-mix(in srgb, ${tone} ${isOn ? 55 : 25}%, var(--bg-surface))`,
    stroke: isPicked ? "var(--ink-primary)" : tone,
    strokeWidth: isPicked ? 3 : 2,
    strokeDasharray: kind === "endless" ? "4 3" : "",
  };
  const boatLabelY = y + 5;
  return (
    <g className={schroederBernstein.boatHit()} onClick={onPick}>
      <rect {...SCHROEDER_BERNSTEIN_CHAINS_MAP.boatBox} {...boatBox} />
      <text x={x} y={boatLabelY} {...SCHROEDER_BERNSTEIN_CHAINS_MAP.boatLabel}>
        {name}
      </text>
    </g>
  );
}
