"use client";

import React from "react";
import { filter, includes, map, split, take } from "lodash-es";
import { grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { MappingPanel, column } from "./function-kind-scene-kit";
import { FUNCTION_KIND_VIEW, type PanelArrow } from "./function-kind-scene-kit-parts";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import type { PanelNode } from "./function-kind-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

interface CreateArrowResult {
  from: string;
  to: string;
  progress: number;
  tone: "base" | "gold";
}

const PANEL_WIDTH = 250;
const PANEL_Y = 44;
export const ROW_GAP = 38;
const panelX = (index: number) => 22 + index * 296;

/** Dancers r, i, z, b, s and mats 1 … 5 of the story (overridable through the stage labels). */
export const dancersOf = ({ dancers }: StageLabels) => take(split(dancers ?? "r,i,z,b,s", ","), 5);
export const seatsOf = ({ mats: seatNames }: StageLabels) => take(split(seatNames ?? "1,2,3,4,5", ","), 5);

interface KindPanel {
  readonly title?: string;
  readonly stamp?: string;
  readonly dancers: number;
  readonly places: number;
  /** Mat index for each dancer. */
  readonly to: number[];
  readonly tone: SceneTone;
}

const KINDS_SCENE_VERDICT = { y: 300, width: PANEL_WIDTH - 50 } as const;

/**
 * Babak 1: three rows of the story. k (mat 5 wet): no empty mat, Ilyas and Zaki share; g (Salim ill):
 * nobody shares, mat 5 stays empty; f (the night of the performance): the perfect row.
 */
export function KindsScene({ frame, labels }: ActionProps) {
  const dancers = dancersOf(labels);
  const seats = seatsOf(labels);
  const panels: KindPanel[] = [
    { title: labels.surjTitle, stamp: labels.surjStamp, dancers: 5, places: 4, to: [0, 1, 1, 2, 3], tone: "teal" },
    { title: labels.injTitle, stamp: labels.injStamp, dancers: 4, places: 5, to: [0, 1, 2, 3], tone: "teal" },
    { title: labels.bijTitle, stamp: labels.bijStamp, dancers: 5, places: 5, to: [0, 1, 2, 3, 4], tone: "gold" },
  ];
  const renderKindPanel = (panel: KindPanel, index: number) => {
    const start = index * 20;
    const row = take(seats, panel.places);
    const readHitPlace = (placeIndex: number) => row[placeIndex];
    const hit = map(panel.to, readHitPlace);
    const shared = (placeIndex: number) => {
      const isOtherPlaceOfPlaceIndex = (otherPlace: number) => otherPlace === placeIndex;
      return filter(panel.to, isOtherPlaceOfPlaceIndex).length > 1;
    };
    const createArrow = (dancer: string, index: number): CreateArrowResult => ({
      from: dancer,
      to: row[panel.to[index]],
      progress: grow(frame, start + 4 + index * 3, start + 14 + index * 3),
      tone: shared(panel.to[index]) && frame > start + 34 ? "gold" : "base",
    });
    const arrows: PanelArrow[] = map(take(dancers, panel.dancers), createArrow);
    const ringProgress = grow(frame, start + 26, start + 36);
    const addHitRing = (node: PanelNode) => {
      const ring: SceneTone = includes(hit, node.id) ? "teal" : "coral";
      return { ...node, ring, ringProgress };
    };
    const right = map(column(row), addHitRing);
    const mappingUniqueIdentifier = `fnk-kind-${index}`;
    const verdict = { x: panelX(index) + 25, progress: grow(frame, 76 + index * 8, 88 + index * 8) };
    const panelKey = panel.title ?? index;
    return (
      <Drawing.Group key={panelKey}>
        <MappingPanel
          uniqueIdentifier={mappingUniqueIdentifier}
          x={panelX(index)}
          y={PANEL_Y}
          width={PANEL_WIDTH}
          left={column(take(dancers, panel.dancers))}
          right={right}
          rightSpan={panel.places}
          arrows={arrows}
          title={panel.title}
          leftLabel={labels.domainLabel}
          rightLabel={labels.codomainLabel}
          gap={ROW_GAP}
        />
        <Stamp {...verdict} {...KINDS_SCENE_VERDICT} text={panel.stamp} tone={panel.tone} />
      </Drawing.Group>
    );
  };
  const kindPanels = map(panels, renderKindPanel);
  return (
    <Drawing.Canvas viewBox={FUNCTION_KIND_VIEW} style={FULL_SIZE}>
      {kindPanels}
    </Drawing.Canvas>
  );
}
