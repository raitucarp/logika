"use client";

import React from "react";
import { map, take } from "lodash-es";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { FNK_VIEW, MappingPanel, column, type PanelArrow, type PanelNode } from "./fnk-scene-kit";
import { ROW_GAP, dancersOf, matsOf } from "./fnk-scene-kinds";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const PANEL_W = 300;
const PANEL_Y = 44;

interface RollPanel {
  readonly x: number;
  readonly dancers: string[];
  readonly mats: string[];
  /** Mat index for each dancer. */
  readonly to: number[];
  /** Index of the mat nobody kneels on, which gets rolled away. */
  readonly empty: number;
  readonly before?: string;
  readonly after?: string;
  readonly stamp?: string;
  readonly stampTone: SceneTone;
}

/** Mats after rolling: the empty one fades out, the ones below it slide up into its row. */
function rolledMats(panel: RollPanel, roll: number): PanelNode[] {
  return map(column(panel.mats), (n, i) => {
    const isFading = i === panel.empty;
    const slide = i > panel.empty ? grow(roll, 0.3, 1) : 0;
    return {
      ...n,
      slot: n.slot - slide,
      opacity: isFading ? 1 - grow(roll, 0, 0.4) : 1,
      ring: isFading ? ("coral" as const) : undefined,
    };
  });
}

/**
 * Babak 3: every function induces a surjection. Left, g (Salim ill): mat 5 is rolled up and g′ onto
 * ran g is a bijection, since g was injective. Right, h (Rasyid late): mat 1 is rolled up and h′ is
 * surjective, but Rasyid and Ilyas still share mat 2.
 */
export function RollupScene({ frame, t }: ActProps) {
  const dancers = dancersOf(t);
  const mats = matsOf(t);
  const panels: RollPanel[] = [
    { x: 60, dancers: take(dancers, 4), mats, to: [0, 1, 2, 3], empty: 4, before: t.rollLeftBefore, after: t.rollLeftAfter, stamp: t.rollLeftStamp, stampTone: "gold" },
    { x: 520, dancers, mats, to: [1, 1, 2, 3, 4], empty: 0, before: t.rollRightBefore, after: t.rollRightAfter, stamp: t.rollRightStamp, stampTone: "teal" },
  ];
  const roll = grow(frame, 40, 66);
  const rollPanels = map(panels, (panel, i) => {
    const arrows: PanelArrow[] = map(panel.dancers, (d, j) => ({
      from: d,
      to: panel.mats[panel.to[j]],
      p: grow(frame, 4 + j * 4, 16 + j * 4),
      tone: i === 1 && panel.to[j] === 1 && frame > 70 ? "coral" : "base",
    }));
    const right = map(rolledMats(panel, roll), (n) => ({ ...n, ringP: grow(frame, 24, 34) }));
    const tagX = panel.x + PANEL_W / 2;
    const rightLabel = roll > 0.5 ? t.rangeLabel : t.codomainLabel;
    return (
      <g key={panel.x}>
        <text x={tagX} y={PANEL_Y - 12} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold" opacity={1 - roll}>{panel.before}</text>
        <text x={tagX} y={PANEL_Y - 12} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold" opacity={roll}>{panel.after}</text>
        <MappingPanel
          uid={`fnk-roll-${i}`}
          x={panel.x}
          y={PANEL_Y}
          width={PANEL_W}
          left={column(panel.dancers)}
          right={right}
          rightSpan={panel.mats.length - roll}
          arrows={arrows}
          leftLabel={t.domainLabel}
          rightLabel={rightLabel}
          gap={ROW_GAP}
        />
        <Stamp x={panel.x + 30} y={300} width={PANEL_W - 60} text={panel.stamp} tone={panel.stampTone} p={grow(frame, 72 + i * 10, 84 + i * 10)} />
      </g>
    );
  });
  return (
    <svg viewBox={FNK_VIEW} style={FULL_SIZE}>
      {rollPanels}
      <text x={440} y={190} textAnchor="middle" fill={TONE_HEX.coral} fontSize="15" fontWeight="bold" opacity={grow(frame, 30, 40) * (1 - grow(frame, 60, 70))}>{t.rolledTag}</text>
    </svg>
  );
}
