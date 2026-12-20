"use client";

import React from "react";
import { type SbnChainKind } from "./sbn-chains";
import { sbn } from "./SchroderLabs.styles";

export const Y = { ternate: 34, tidore: 160 };

export const R = 17;

const KIND_TONE: Record<SbnChainKind, string> = {
  startTernate: "var(--accent-primary)",
  startTidore: "var(--accent-secondary)",
  cycle: "var(--accent-gold)",
  endless: "var(--ink-muted)",
};

export const SBN_CHAINS_MAP = {
  boatBox: { width: 2 * R + 8, height: 2 * R, rx: R },
  boatLabel: { textAnchor: "middle", fontSize: 13, fontWeight: "bold", fill: "var(--ink-primary)" },
  moreTernate: { y: Y.ternate + 6, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: "var(--ink-muted)" },
  moreTidore: { y: Y.tidore + 6, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: "var(--ink-muted)" },
  ternateStripHead: { className: sbn.stripHead({ side: "ternate" }) },
  tidoreStripHead: { className: sbn.stripHead({ side: "tidore" }) },
} as const;

interface ChainBoatProps {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly kind: SbnChainKind;
  /** On the picked chain. */
  readonly isOn: boolean;
  readonly isPicked: boolean;
  readonly onPick: () => void;
}

/** One boat in the colour of its chain. */
export function ChainBoat({ name, x, y, kind, isOn, isPicked, onPick }: ChainBoatProps) {
  const tone = KIND_TONE[kind];
  const boatBox = {
    x: x - R - 4,
    y: y - R,
    fill: `color-mix(in srgb, ${tone} ${isOn ? 55 : 25}%, var(--bg-surface))`,
    stroke: isPicked ? "var(--ink-primary)" : tone,
    strokeWidth: isPicked ? 3 : 2,
    strokeDasharray: kind === "endless" ? "4 3" : "",
  };
  const boatLabelY = y + 5;
  return (
    <g className={sbn.boatHit()} onClick={onPick}>
      <rect {...SBN_CHAINS_MAP.boatBox} {...boatBox} />
      <text x={x} y={boatLabelY} {...SBN_CHAINS_MAP.boatLabel}>
        {name}
      </text>
    </g>
  );
}
