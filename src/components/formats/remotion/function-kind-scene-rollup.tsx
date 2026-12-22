"use client";

import React from "react";
import { map, take } from "lodash-es";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { MappingPanel, column } from "./function-kind-scene-kit";
import { FUNCTION_KIND_VIEW, type PanelArrow, type PanelNode } from "./function-kind-scene-kit-parts";
import { ROW_GAP, dancersOf, seatsOf } from "./function-kind-scene-kinds";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface CreateArrowResult {
  from: string;
  to: string;
  progress: number;
  tone: "base" | "coral";
}

const PANEL_WIDTH = 300;
const PANEL_Y = 44;

interface RollPanel {
  readonly x: number;
  readonly dancers: string[];
  readonly places: string[];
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
function rolledMaterials(panel: RollPanel, roll: number): PanelNode[] {
  const createRolledMaterial = (node: PanelNode, index: number) => {
    const isFading = index === panel.empty;
    const slide = index > panel.empty ? grow(roll, 0.3, 1) : 0;
    return {
      ...node,
      slot: node.slot - slide,
      opacity: isFading ? 1 - grow(roll, 0, 0.4) : 1,
      ring: isFading ? ("coral" as const) : undefined,
    };
  };
  return map(column(panel.places), createRolledMaterial);
}

const ROLLUP_SCENE = {
  beforeText: { y: PANEL_Y - 12, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  afterText: { y: PANEL_Y - 12, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  verdict: { y: 300, width: PANEL_WIDTH - 60 },
  rolledText: { x: 440, y: 190, textAnchor: "middle", fill: TONE_HEX.coral, fontSize: "15", fontWeight: "bold" },
} as const;

/**
 * Babak 3: every function induces a surjection. Left, g (Salim ill): mat 5 is rolled up and g′ onto
 * ran g is a bijection, since g was injective. Right, h (Rasyid late): mat 1 is rolled up and h′ is
 * surjective, but Rasyid and Ilyas still share mat 2.
 */
export function RollupScene({ frame, labels }: ActionProps) {
  const dancers = dancersOf(labels);
  const seats = seatsOf(labels);
  const panels: RollPanel[] = [
    {
      x: 60,
      dancers: take(dancers, 4),
      places: seats,
      to: [0, 1, 2, 3],
      empty: 4,
      before: labels.rollLeftBefore,
      after: labels.rollLeftAfter,
      stamp: labels.rollLeftStamp,
      stampTone: "gold",
    },
    {
      x: 520,
      dancers,
      places: seats,
      to: [1, 1, 2, 3, 4],
      empty: 0,
      before: labels.rollRightBefore,
      after: labels.rollRightAfter,
      stamp: labels.rollRightStamp,
      stampTone: "teal",
    },
  ];
  const roll = grow(frame, 40, 66);
  const renderPanel = (panel: RollPanel, index: number) => {
    const createArrow = (dancer: string, otherIndex: number): CreateArrowResult => ({
      from: dancer,
      to: panel.places[panel.to[otherIndex]],
      progress: grow(frame, 4 + otherIndex * 4, 16 + otherIndex * 4),
      tone: index === 1 && panel.to[otherIndex] === 1 && frame > 70 ? "coral" : "base",
    });
    const arrows: PanelArrow[] = map(panel.dancers, createArrow);
    const addRingProgress = (node: PanelNode) => ({ ...node, ringProgress: grow(frame, 24, 34) });
    const right = map(rolledMaterials(panel, roll), addRingProgress);
    const tagX = panel.x + PANEL_WIDTH / 2;
    const rightLabel = roll > 0.5 ? labels.rangeLabel : labels.codomainLabel;
    const beforeTextOpacity = 1 - roll;
    const mappingUniqueIdentifier = `fnk-roll-${index}`;
    const verdict = { x: panel.x + 30, progress: grow(frame, 72 + index * 10, 84 + index * 10) };
    return (
      <Drawing.Group key={panel.x}>
        <Drawing.Text x={tagX} {...ROLLUP_SCENE.beforeText} opacity={beforeTextOpacity}>
          {panel.before}
        </Drawing.Text>
        <Drawing.Text x={tagX} {...ROLLUP_SCENE.afterText} opacity={roll}>
          {panel.after}
        </Drawing.Text>
        <MappingPanel
          uniqueIdentifier={mappingUniqueIdentifier}
          x={panel.x}
          y={PANEL_Y}
          width={PANEL_WIDTH}
          left={column(panel.dancers)}
          right={right}
          rightSpan={panel.places.length - roll}
          arrows={arrows}
          leftLabel={labels.domainLabel}
          rightLabel={rightLabel}
          gap={ROW_GAP}
        />
        <Stamp {...verdict} {...ROLLUP_SCENE.verdict} text={panel.stamp} tone={panel.stampTone} />
      </Drawing.Group>
    );
  };
  const rollPanels = map(panels, renderPanel);
  const rolledTextOpacity = grow(frame, 30, 40) * (1 - grow(frame, 60, 70));
  return (
    <Drawing.Canvas viewBox={FUNCTION_KIND_VIEW} style={FULL_SIZE}>
      {rollPanels}
      <Drawing.Text {...ROLLUP_SCENE.rolledText} opacity={rolledTextOpacity}>
        {labels.rolledTag}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
