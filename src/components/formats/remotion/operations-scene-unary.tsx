"use client";

import { includes, map, split, take, zipObject } from "lodash-es";
import { GRAPH, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { MiniGraph } from "./prop-scene-graph";
import { TONE_HEX, grow, type SceneArrow } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import type { NodeRingsProps, RenderOperationPanelInput } from "./operations-scene-unary-types";
import * as Drawing from "@/components/ui/Drawing";

export const OPERATIONS_VIEW = "0 0 880 330";
const PANEL_WIDTH = 240;
const PANEL_Y = 40;
const panelX = (index: number) => 30 + index * 290;

export const memberIds = ({ members }: StageLabels) => take(split(members ?? "a,t,k,b", ","), 4);

const NODE_RINGS_RING_CIRCLE = { fill: "none", strokeWidth: "3", strokeDasharray: "6 4" } as const;

/** Rings drawn round some members of a MiniGraph placed at (left, top). */
export function NodeRings({ ids, ringed, left, top, width, tone, progress }: NodeRingsProps) {
  const at = zipObject(ids, nodePositions(ids.length));
  const scale = width / GRAPH.width;
  const renderNodeRing = (id: string) => {
    const ringCircleRadius = (GRAPH.node + 9) * scale;
    return (
      <Drawing.Circle
        key={id}
        cx={left + at[id].x * scale}
        cy={top + at[id].y * scale}
        r={ringCircleRadius}
        {...NODE_RINGS_RING_CIRCLE}
        stroke={TONE_HEX[tone]}
      />
    );
  };
  const nodeRings = map(ringed, renderNodeRing);
  return <Drawing.Group opacity={progress}>{nodeRings}</Drawing.Group>;
}

const UNARY_SCENE = {
  restrictRings: { left: panelX(1), top: PANEL_Y, width: PANEL_WIDTH, tone: "teal" },
  applyRings: { left: panelX(2), top: PANEL_Y, width: PANEL_WIDTH, tone: "coral" },
  resultRings: { left: panelX(2), top: PANEL_Y, width: PANEL_WIDTH, tone: "gold" },
  restrictText: {
    x: panelX(1) + PANEL_WIDTH / 2,
    y: PANEL_Y + 14,
    textAnchor: "middle",
    fill: TONE_HEX.teal,
    fontSize: "15",
  },
  resultText: {
    x: panelX(2) + PANEL_WIDTH / 2,
    y: PANEL_Y + 14,
    textAnchor: "middle",
    fill: TONE_HEX.gold,
    fontSize: "15",
  },
} as const;

/** Babak 1: the same P flipped into P⁻¹, cut down to {t, k}, and applied to {a, k}. */
export function UnaryScene({ frame, labels }: ActionProps) {
  const ids = memberIds(labels);
  const [first, innerFirst, innerSecond, second] = ids;
  /** The morning boats P = {⟨a, t⟩, ⟨t, k⟩, ⟨k, b⟩} of the running example. */
  const base: [string, string][] = [
    [first, innerFirst],
    [innerFirst, innerSecond],
    [innerSecond, second],
  ];
  const drawn = grow(frame, 4, 18);
  const flipOut = Math.min(drawn, 1 - grow(frame, 26, 40));
  const keptMembers = [innerFirst, innerSecond];
  const cutProgress = Math.min(drawn, 1 - grow(frame, 52, 64));
  const appliedMembers = [first, innerSecond];
  const createFadingArrow = ([x, y]: [string, string]) => ({ x, y, progress: flipOut });
  const createFlippedArrow = ([x, y]: [string, string]) => ({
    x: y,
    y: x,
    progress: grow(frame, 32, 50),
    tone: "gold" as const,
  });
  const converse: SceneArrow[] = [...map(base, createFadingArrow), ...map(base, createFlippedArrow)];
  const createRestrictedArrow = ([x, y]: [string, string]) =>
    includes(keptMembers, x) && includes(keptMembers, y)
      ? { x, y, progress: drawn, tone: "teal" as const }
      : { x, y, progress: cutProgress, isDashed: true };
  const restricted: SceneArrow[] = map(base, createRestrictedArrow);
  const createAppliedArrow = ([x, y]: [string, string]) => ({
    x,
    y,
    progress: drawn,
    tone: includes(appliedMembers, x) && frame > 68 ? ("coral" as const) : undefined,
  });
  const applied: SceneArrow[] = map(base, createAppliedArrow);
  const panels = [
    { title: labels.converseTitle, stamp: labels.converseStamp, tone: "gold" as const, arrows: converse },
    { title: labels.restrictTitle, stamp: labels.restrictStamp, tone: "teal" as const, arrows: restricted },
    { title: labels.imageTitle, stamp: labels.imageStamp, tone: "coral" as const, arrows: applied },
  ];
  const renderOperationPanel = ({ title, arrows, stamp, tone }: RenderOperationPanelInput, index: number) => {
    const panelMap = {
      uniqueIdentifier: `ops-unary-${index}`,
      x: panelX(index),
      stampOpacity: grow(frame, 84 + index * 6, 96 + index * 6),
    };
    const panelKey = title ?? index;
    return (
      <MiniGraph
        key={panelKey}
        {...panelMap}
        ids={ids}
        arrows={arrows}
        y={PANEL_Y}
        width={PANEL_WIDTH}
        title={title}
        stamp={stamp}
        stampTone={tone}
      />
    );
  };
  const operationPanels = map(panels, renderOperationPanel);
  const restrictRingsProgress = grow(frame, 40, 52);
  const applyRingsProgress = grow(frame, 56, 68);
  const resultRingsProgress = grow(frame, 72, 84);
  const restrictTextOpacity = grow(frame, 44, 56);
  const resultTextOpacity = grow(frame, 74, 86);
  return (
    <Drawing.Canvas viewBox={OPERATIONS_VIEW} style={FULL_SIZE}>
      {operationPanels}
      <NodeRings ids={ids} ringed={keptMembers} {...UNARY_SCENE.restrictRings} progress={restrictRingsProgress} />
      <NodeRings ids={ids} ringed={appliedMembers} {...UNARY_SCENE.applyRings} progress={applyRingsProgress} />
      <NodeRings ids={ids} ringed={[innerFirst, second]} {...UNARY_SCENE.resultRings} progress={resultRingsProgress} />
      <Drawing.Text {...UNARY_SCENE.restrictText} opacity={restrictTextOpacity}>
        {labels.restrictSet}
      </Drawing.Text>
      <Drawing.Text {...UNARY_SCENE.resultText} opacity={resultTextOpacity}>
        {labels.imageResult}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
