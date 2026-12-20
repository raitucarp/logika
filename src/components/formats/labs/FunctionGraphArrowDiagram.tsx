"use client";

import { useId } from "react";
import { findIndex, includes, map } from "lodash-es";
import type { FunctionGraphMember } from "@/data/schema/function-graphs-lab";
import type { Dot } from "./function-graph-dots";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { COLOR, FUNCTION_GRAPH_ARROW_STEPS, LEFT, RIGHT } from "./function-graph-arrow-steps";

interface FunctionGraphArrowDiagramProps {
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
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

const DRAWING_WIDTH = 300;
const TOP = 46;
const GAP = 40;

/** Two ovals, the daerah asal on the left and the daerah kawan on the right, one arrow per dot. */
export function FunctionGraphArrowDiagram({
  domain,
  codomain,
  dots,
  ghosts = [],
  ringedX = [],
  litY = [],
  domainName,
  codomainName,
}: FunctionGraphArrowDiagramProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const rows = Math.max(domain.length, codomain.length);
  const drawingHeight = TOP + rows * GAP + 12;
  const yAt = (count: number, index: number) => TOP + (rows - count) * (GAP / 2) + index * GAP + GAP / 2;
  const leftY = (x: string) => yAt(domain.length, findIndex(domain, { id: x }));
  const rightY = (y: string) => yAt(codomain.length, findIndex(codomain, { id: y }));
  const arrow = ({ x, y }: Dot, isGhost: boolean) => {
    const [y1, y2] = [leftY(x), rightY(y)];
    const arrowKey = `${isGhost ? "g" : "a"}-${x}-${y}`;
    const arrowStroke = isGhost ? COLOR.muted : COLOR.wax;
    const arrowWidth = isGhost ? 1.6 : 2.4;
    const arrowDash = isGhost ? "4 4" : undefined;
    const arrowOpacity = isGhost ? 0.7 : 1;
    const arrowHead = isGhost ? undefined : `url(#${uniqueIdentifier}-head)`;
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
        {...FUNCTION_GRAPH_ARROW_STEPS.arrow}
      />
    );
  };
  const node = ({ id }: FunctionGraphMember, centerX: number, centerY: number, isLit: boolean) => {
    const nodeFill = isLit ? COLOR.gold : "var(--bg-surface)";
    const nodeStroke = isLit ? COLOR.gold : COLOR.ink;
    const nodeStrokeWidth = isLit ? 3 : 1.6;
    const nodeTextFill = isLit ? "#111827" : "var(--ink-primary)";
    const nodeKey = `${centerX}-${id}`;
    const nodeLabelY = centerY + 4.5;
    return (
      <g key={nodeKey}>
        <circle
          cx={centerX}
          cy={centerY}
          {...FUNCTION_GRAPH_ARROW_STEPS.disc}
          fill={nodeFill}
          stroke={nodeStroke}
          strokeWidth={nodeStrokeWidth}
        />
        <text x={centerX} y={nodeLabelY} {...FUNCTION_GRAPH_ARROW_STEPS.nodeLabel} fill={nodeTextFill}>
          {id}
        </text>
      </g>
    );
  };
  const createGhostArrow = (ghost: Dot) => arrow(ghost, true);

  const ghostArrows = map(ghosts, createGhostArrow);
  const createDrawnArrow = (dot: Dot) => arrow(dot, false);
  const drawnArrows = map(dots, createDrawnArrow);
  const createDomainNode = (member: FunctionGraphMember, index: number) =>
    node(member, LEFT, yAt(domain.length, index), includes(ringedX, member.id));
  const domainNodes = map(domain, createDomainNode);
  const createCodomainNode = (member: FunctionGraphMember, index: number) =>
    node(member, RIGHT, yAt(codomain.length, index), includes(litY, member.id));
  const codomainNodes = map(codomain, createCodomainNode);
  const drawingViewBox = `0 0 ${DRAWING_WIDTH} ${drawingHeight}`;
  const headId = `${uniqueIdentifier}-head`;
  const domainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  const codomainOvalFrame = { cy: TOP + (rows * GAP) / 2, ry: (rows * GAP) / 2 + 8 };
  return (
    <svg viewBox={drawingViewBox} {...FUNCTION_GRAPH_ARROW_STEPS.drawing}>
      <defs>
        <ArrowheadMarker id={headId} color={COLOR.wax} shape={ARROWHEADS.small} />
      </defs>
      <ellipse {...FUNCTION_GRAPH_ARROW_STEPS.domainOval} {...domainOvalFrame} />
      <ellipse {...FUNCTION_GRAPH_ARROW_STEPS.codomainOval} {...codomainOvalFrame} />
      <text {...FUNCTION_GRAPH_ARROW_STEPS.domainLabel}>{domainName}</text>
      <text {...FUNCTION_GRAPH_ARROW_STEPS.codomainLabel}>{codomainName}</text>
      {ghostArrows}
      {drawnArrows}
      {domainNodes}
      {codomainNodes}
    </svg>
  );
}
