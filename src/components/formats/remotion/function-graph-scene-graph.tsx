"use client";

import React from "react";
import { indexOf, map } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { grow } from "./prop-scene-kit-parts";
import { ClothSvg } from "./function-graph-scene-cloth";
import { FUNCTION_GRAPH_VIEW, HUE, exampleOf } from "./function-graph-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderPairArrowInput {
  x: string;
  y: string;
}

const LEFT = 120;
const RIGHT = 300;
const TOP = 70;
const GAP = 52;
const node = (index: number) => TOP + index * GAP;

const GRAPH_SCENE = {
  arrowLine: { pathLength: 1, strokeDasharray: "1", stroke: HUE.teal, strokeWidth: "3", fill: "none" },
  leftDisc: { cx: LEFT, r: 15, fill: "#13202e", stroke: HUE.teal, strokeWidth: "2" },
  leftText: { x: LEFT, textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  rightDisc: { cx: RIGHT, r: 15, fill: "#13202e", stroke: HUE.brown, strokeWidth: "2" },
  rightText: { x: RIGHT, textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  arrowhead: { id: "fng-graph-head", color: HUE.teal },
  titleText: { x: (LEFT + RIGHT) / 2, y: 28, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
  leftOval: { cx: LEFT, rx: 34, fill: "none", stroke: "rgba(246,240,228,0.45)", strokeWidth: "1.5" },
  rightOval: { cx: RIGHT, rx: 34, fill: "none", stroke: "rgba(246,240,228,0.45)", strokeWidth: "1.5" },
  leadsTo: { x: 430, y: 170, textAnchor: "middle", fill: HUE.gold, fontSize: "40" },
  cloth: { x: 560, y: 44, cell: 52 },
  graphText: { x: 440, y: 322, textAnchor: "middle", fill: HUE.ink, fontSize: "17" },
} as const;

interface DomainNodesProps {
  readonly columns: string[];
}

const renderLeftNode = (column: string, index: number) => {
  const leftNodeKey = `l-${column}`;
  const leftTextY = node(index) + 5;
  return (
    <g key={leftNodeKey}>
      <circle {...GRAPH_SCENE.leftDisc} cy={node(index)} />
      <text {...GRAPH_SCENE.leftText} y={leftTextY}>
        {column}
      </text>
    </g>
  );
};

/** The arguments, down the left oval. */
function DomainNodes({ columns }: DomainNodesProps) {
  const leftNodes = map(columns, renderLeftNode);
  return <>{leftNodes}</>;
}

interface CodomainNodesProps {
  readonly rows: string[];
  readonly rightAt: (index: number) => number;
}

/** The possible values, down the right oval. */
function CodomainNodes({ rows, rightAt }: CodomainNodesProps) {
  const renderRightNode = (row: string, index: number) => {
    const rightNodeKey = `r-${row}`;
    const rightTextY = rightAt(index) + 5;
    return (
      <g key={rightNodeKey}>
        <circle {...GRAPH_SCENE.rightDisc} cy={rightAt(index)} />
        <text {...GRAPH_SCENE.rightText} y={rightTextY}>
          {row}
        </text>
      </g>
    );
  };
  const rightNodes = map(rows, renderRightNode);
  return <>{rightNodes}</>;
}

/** Babak 1: each arrow x → f(x) of the diagram becomes one wax dot in column x, row f(x); the dots are the graph R_f. */
export function GraphScene({ frame, labels }: ActionProps) {
  const { columns, rows, dots } = exampleOf(labels);
  const at = (index: number) => 8 + index * 16;
  const mid = (columns.length - 1) / 2;
  const rightAt = (index: number) => node(index + (columns.length - rows.length) / 2);
  const radiusY = (nodeCount: number) => (GAP * (nodeCount - 1)) / 2 + 28;
  const renderPairArrow = ({ x, y }: RenderPairArrowInput, index: number) => {
    const [y1, y2] = [node(indexOf(columns, x)), rightAt(indexOf(rows, y))];
    const progress = grow(frame, at(index), at(index) + 12);
    const arrowHead = progress > 0.96 ? "url(#fng-graph-head)" : undefined;
    const arrowLineKey = `a-${x}`;
    const arrowLine = {
      d: `M${LEFT + 16} ${y1} C${LEFT + 80} ${y1} ${RIGHT - 80} ${y2} ${RIGHT - 18} ${y2}`,
      strokeDashoffset: 1 - progress,
    };
    return <Drawing.Path key={arrowLineKey} {...arrowLine} {...GRAPH_SCENE.arrowLine} markerEnd={arrowHead} />;
  };
  const pairArrows = map(dots, renderPairArrow);
  const createClothDot = (dot: RenderPairArrowInput, index: number) => ({
    ...dot,
    progress: grow(frame, at(index) + 10, at(index) + 18),
  });

  const clothDots = map(dots, createClothDot);
  const leadsToOpacity = grow(frame, 10, 20);
  const graphTextOpacity = grow(frame, 80, 94);
  return (
    <Drawing.Canvas viewBox={FUNCTION_GRAPH_VIEW} style={FULL_SIZE}>
      <Drawing.Definitions>
        <ArrowheadMarker {...GRAPH_SCENE.arrowhead} />
      </Drawing.Definitions>
      <Drawing.Text {...GRAPH_SCENE.titleText}>{labels.arrowTitle}</Drawing.Text>
      <Drawing.Ellipse {...GRAPH_SCENE.leftOval} cy={node(mid)} ry={radiusY(columns.length)} />
      <Drawing.Ellipse {...GRAPH_SCENE.rightOval} cy={node(mid)} ry={radiusY(rows.length)} />
      {pairArrows}
      <DomainNodes columns={columns} />
      <CodomainNodes rows={rows} rightAt={rightAt} />
      <Drawing.Text {...GRAPH_SCENE.leadsTo} opacity={leadsToOpacity}>
        ⇒
      </Drawing.Text>
      <ClothSvg {...GRAPH_SCENE.cloth} columns={columns} rows={rows} title={labels.clothTitle} dots={clothDots} />
      <Drawing.Text {...GRAPH_SCENE.graphText} opacity={graphTextOpacity}>
        {labels.graphLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
