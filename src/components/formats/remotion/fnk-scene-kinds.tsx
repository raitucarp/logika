"use client";

import React from "react";
import { filter, includes, map, split, take } from "lodash-es";
import { grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tre-scene-kit";
import { MappingPanel, column } from "./fnk-scene-kit";
import { FNK_VIEW, type PanelArrow } from "./fnk-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const PANEL_W = 250;
const PANEL_Y = 44;
export const ROW_GAP = 38;
const panelX = (i: number) => 22 + i * 296;

/** Dancers r, i, z, b, s and mats 1 … 5 of the story (overridable through the stage labels). */
export const dancersOf = ({ dancers }: StageLabels) => take(split(dancers ?? "r,i,z,b,s", ","), 5);
export const matsOf = ({ mats }: StageLabels) => take(split(mats ?? "1,2,3,4,5", ","), 5);

interface KindPanel {
  readonly title?: string;
  readonly stamp?: string;
  readonly dancers: number;
  readonly mats: number;
  /** Mat index for each dancer. */
  readonly to: number[];
  readonly tone: SceneTone;
}

const KINDS_SCENE_VERDICT = { y: 300, width: PANEL_W - 50 } as const;

/**
 * Babak 1: three rows of the story. k (mat 5 wet): no empty mat, Ilyas and Zaki share; g (Salim ill):
 * nobody shares, mat 5 stays empty; f (the night of the performance): the perfect row.
 */
export function KindsScene({ frame, t }: ActProps) {
  const dancers = dancersOf(t);
  const mats = matsOf(t);
  const panels: KindPanel[] = [
    { title: t.surjTitle, stamp: t.surjStamp, dancers: 5, mats: 4, to: [0, 1, 1, 2, 3], tone: "teal" },
    { title: t.injTitle, stamp: t.injStamp, dancers: 4, mats: 5, to: [0, 1, 2, 3], tone: "teal" },
    { title: t.bijTitle, stamp: t.bijStamp, dancers: 5, mats: 5, to: [0, 1, 2, 3, 4], tone: "gold" },
  ];
  const kindPanels = map(panels, (panel, i) => {
    const start = i * 20;
    const row = take(mats, panel.mats);
    const hit = map(panel.to, (k) => row[k]);
    const shared = (k: number) => filter(panel.to, (m) => m === k).length > 1;
    const arrows: PanelArrow[] = map(take(dancers, panel.dancers), (d, j) => ({
      from: d,
      to: row[panel.to[j]],
      p: grow(frame, start + 4 + j * 3, start + 14 + j * 3),
      tone: shared(panel.to[j]) && frame > start + 34 ? "gold" : "base",
    }));
    const ringP = grow(frame, start + 26, start + 36);
    const right = map(column(row), (n) => {
      const ring: SceneTone = includes(hit, n.id) ? "teal" : "coral";
      return { ...n, ring, ringP };
    });
    const mappingUid = `fnk-kind-${i}`;
    const verdict = { x: panelX(i) + 25, p: grow(frame, 76 + i * 8, 88 + i * 8) };
    return (
      <g key={panel.title ?? i}>
        <MappingPanel
          uid={mappingUid}
          x={panelX(i)}
          y={PANEL_Y}
          width={PANEL_W}
          left={column(take(dancers, panel.dancers))}
          right={right}
          rightSpan={panel.mats}
          arrows={arrows}
          title={panel.title}
          leftLabel={t.domainLabel}
          rightLabel={t.codomainLabel}
          gap={ROW_GAP}
        />
        <Stamp {...verdict} {...KINDS_SCENE_VERDICT} text={panel.stamp} tone={panel.tone} />
      </g>
    );
  });
  return (
    <svg viewBox={FNK_VIEW} style={FULL_SIZE}>
      {kindPanels}
    </svg>
  );
}
