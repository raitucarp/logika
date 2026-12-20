"use client";

import React, { useId } from "react";
import { findIndex, includes, map } from "lodash-es";
import type { FngMember } from "@/data/schema/function-graphs-lab";
import type { Dot } from "./fng-graph-math";
import { LAB_LOOKS } from "./lab-looks";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";

interface FngArrowDiagramProps {
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly dots: Dot[];
  /** Dots drawn faint and dashed (e.g. dropped by a restriction). */
  readonly ghosts?: Dot[];
  /** Columns ringed in gold (e.g. the chosen C). */
  readonly ringedX?: string[];
  /** Rows lit in gold (e.g. the image f[C]). */
  readonly litY?: string[];
  readonly domainName: string;
  readonly codomainName: string;
}

const W = 300;
const LEFT = 78;
const RIGHT = 222;
const TOP = 46;
const GAP = 40;

const COLOR = {
  ink: "var(--ink-secondary)",
  wax: "var(--accent-secondary)",
  gold: "var(--accent-gold)",
  muted: "var(--ink-muted)",
};

const FNG_ARROW_STEPS = {
  arrow: { fill: "none" },
  disc: { r: 13 },
  nodeLabel: { textAnchor: "middle", fontSize: "13", fontWeight: "bold" },
  drawing: { className: LAB_LOOKS.drawing, fill: "none" },
  domainOval: { cx: LEFT, rx: 34, stroke: COLOR.ink, strokeWidth: "1.4" },
  codomainOval: { cx: RIGHT, rx: 34, stroke: COLOR.ink, strokeWidth: "1.4" },
  domainLabel: { x: LEFT, y: 22, textAnchor: "middle", fontSize: "15", fontStyle: "italic", fill: "var(--ink-primary)" },
  codomainLabel: { x: RIGHT, y: 22, textAnchor: "middle", fontSize: "15", fontStyle: "italic", fill: "var(--ink-primary)" },
} as const;

/** Two ovals, the daerah asal on the left and the daerah kawan on the right, one arrow per dot. */
export function FngArrowDiagram({
  domain,
  codomain,
  dots,
  ghosts = [],
  ringedX = [],
  litY = [],
  domainName,
  codomainName,
}: FngArrowDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = Math.max(domain.length, codomain.length);
  const h = TOP + rows * GAP + 12;
  const yAt = (count: number, idx: number) => TOP + (rows - count) * (GAP / 2) + idx * GAP + GAP / 2;
  const leftY = (x: string) => yAt(domain.length, findIndex(domain, { id: x }));
  const rightY = (y: string) => yAt(codomain.length, findIndex(codomain, { id: y }));
  const arrow = ({ x, y }: Dot, isGhost: boolean) => {
    const [y1, y2] = [leftY(x), rightY(y)];
    const arrowKey = `${isGhost ? "g" : "a"}-${x}-${y}`;
    const arrowStroke = isGhost ? COLOR.muted : COLOR.wax;
    const arrowWidth = isGhost ? 1.6 : 2.4;
    const arrowDash = isGhost ? "4 4" : undefined;
    const arrowOpacity = isGhost ? 0.7 : 1;
    const arrowHead = isGhost ? undefined : `url(#${uid}-head)`;
    const arrowPath = `M${LEFT + 14} ${y1} C${LEFT + 70} ${y1} ${RIGHT - 70} ${y2} ${RIGHT - 18} ${y2}`;
    return (
      <path
        key={arrowKey}
        d={arrowPath}
        stroke={arrowStroke}
        strokeWidth={arrowWidth}
        strokeDasharray={arrowDash}
        opacity={arrowOpacity}
        markerEnd={arrowHead}
        {...FNG_ARROW_STEPS.arrow}
      />
    );
  };
  const node = ({ id }: FngMember, cx: number, cy: number, isLit: boolean) => {
    const nodeFill = isLit ? COLOR.gold : "var(--bg-surface)";
    const nodeStroke = isLit ? COLOR.gold : COLOR.ink;
    const nodeStrokeWidth = isLit ? 3 : 1.6;
    const nodeTextFill = isLit ? "#111827" : "var(--ink-primary)";
    const nodeKey = `${cx}-${id}`;
    const nodeLabelY = cy + 4.5;
    return (
      <g key={nodeKey}>
        <circle cx={cx} cy={cy} {...FNG_ARROW_STEPS.disc} fill={nodeFill} stroke={nodeStroke} strokeWidth={nodeStrokeWidth} />
        <text x={cx} y={nodeLabelY} {...FNG_ARROW_STEPS.nodeLabel} fill={nodeTextFill}>
          {id}
        </text>
      </g>
    );
  };

  const ghostArrows = map(ghosts, (d) => arrow(d, true));
  const drawnArrows = map(dots, (d) => arrow(d, false));
  const domainNodes = map(domain, (m, i) => node(m, LEFT, yAt(domain.length, i), includes(ringedX, m.id)));
  const codomainNodes = map(codomain, (m, i) => node(m, RIGHT, yAt(codomain.length, i), includes(litY, m.id)));
  const drawingViewBox = `0 0 ${W} ${h}`;
  const headId = `${uid}-head`;
  const domainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  const codomainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  return (
    <svg viewBox={drawingViewBox} {...FNG_ARROW_STEPS.drawing}>
      <defs>
        <ArrowheadMarker id={headId} color={COLOR.wax} shape={ARROWHEADS.small} />
      </defs>
      <ellipse {...FNG_ARROW_STEPS.domainOval} {...domainOvalFrame} />
      <ellipse {...FNG_ARROW_STEPS.codomainOval} {...codomainOvalFrame} />
      <text {...FNG_ARROW_STEPS.domainLabel}>{domainName}</text>
      <text {...FNG_ARROW_STEPS.codomainLabel}>{codomainName}</text>
      {ghostArrows}
      {drawnArrows}
      {domainNodes}
      {codomainNodes}
    </svg>
  );
}
