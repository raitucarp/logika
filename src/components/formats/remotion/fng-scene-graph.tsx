"use client";

import React from "react";
import { indexOf, map } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { grow } from "./prop-scene-kit-parts";
import { ClothSvg } from "./fng-scene-cloth";
import { FNG_VIEW, HUE, exampleOf } from "./fng-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LEFT = 120;
const RIGHT = 300;
const TOP = 70;
const GAP = 52;
const node = (i: number) => TOP + i * GAP;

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
  readonly cols: string[];
}

/** The arguments, down the left oval. */
function DomainNodes({ cols }: DomainNodesProps) {
  const leftNodes = map(cols, (c, i) => {
    const leftNodeKey = `l-${c}`;
    const leftTextY = node(i) + 5;
    return (
      <g key={leftNodeKey}>
        <circle {...GRAPH_SCENE.leftDisc} cy={node(i)} />
        <text {...GRAPH_SCENE.leftText} y={leftTextY}>
          {c}
        </text>
      </g>
    );
  });
  return <>{leftNodes}</>;
}

interface CodomainNodesProps {
  readonly rows: string[];
  readonly rightAt: (i: number) => number;
}

/** The possible values, down the right oval. */
function CodomainNodes({ rows, rightAt }: CodomainNodesProps) {
  const rightNodes = map(rows, (r, i) => {
    const rightNodeKey = `r-${r}`;
    const rightTextY = rightAt(i) + 5;
    return (
      <g key={rightNodeKey}>
        <circle {...GRAPH_SCENE.rightDisc} cy={rightAt(i)} />
        <text {...GRAPH_SCENE.rightText} y={rightTextY}>
          {r}
        </text>
      </g>
    );
  });
  return <>{rightNodes}</>;
}

/** Babak 1: each arrow x → f(x) of the diagram becomes one wax dot in column x, row f(x); the dots are the graph R_f. */
export function GraphScene({ frame, t }: ActProps) {
  const { cols, rows, dots } = exampleOf(t);
  const at = (i: number) => 8 + i * 16;
  const mid = (cols.length - 1) / 2;
  const rightAt = (i: number) => node(i + (cols.length - rows.length) / 2);
  const ry = (n: number) => (GAP * (n - 1)) / 2 + 28;
  const pairArrows = map(dots, ({ x, y }, i) => {
    const [y1, y2] = [node(indexOf(cols, x)), rightAt(indexOf(rows, y))];
    const p = grow(frame, at(i), at(i) + 12);
    const arrowHead = p > 0.96 ? "url(#fng-graph-head)" : undefined;
    const arrowLineKey = `a-${x}`;
    const arrowLine = { d: `M${LEFT + 16} ${y1} C${LEFT + 80} ${y1} ${RIGHT - 80} ${y2} ${RIGHT - 18} ${y2}`, strokeDashoffset: 1 - p };
    return <path key={arrowLineKey} {...arrowLine} {...GRAPH_SCENE.arrowLine} markerEnd={arrowHead} />;
  });

  const clothDots = map(dots, (d, i) => ({ ...d, p: grow(frame, at(i) + 10, at(i) + 18) }));
  const leadsToOpacity = grow(frame, 10, 20);
  const graphTextOpacity = grow(frame, 80, 94);
  return (
    <svg viewBox={FNG_VIEW} style={FULL_SIZE}>
      <defs>
        <ArrowheadMarker {...GRAPH_SCENE.arrowhead} />
      </defs>
      <text {...GRAPH_SCENE.titleText}>{t.arrowTitle}</text>
      <ellipse {...GRAPH_SCENE.leftOval} cy={node(mid)} ry={ry(cols.length)} />
      <ellipse {...GRAPH_SCENE.rightOval} cy={node(mid)} ry={ry(rows.length)} />
      {pairArrows}
      <DomainNodes cols={cols} />
      <CodomainNodes rows={rows} rightAt={rightAt} />
      <text {...GRAPH_SCENE.leadsTo} opacity={leadsToOpacity}>
        ⇒
      </text>
      <ClothSvg {...GRAPH_SCENE.cloth} cols={cols} rows={rows} title={t.clothTitle} dots={clothDots} />
      <text {...GRAPH_SCENE.graphText} opacity={graphTextOpacity}>
        {t.graphLine}
      </text>
    </svg>
  );
}
