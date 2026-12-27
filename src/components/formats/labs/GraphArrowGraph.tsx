"use client";

import React, { useId } from "react";
import { includes, map, zipObject } from "lodash-es";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";
import { GRAPH, arrowPath, namePlacement, nodePositions } from "./prop-graph-geometry";
import { edgeKey, sameEdge } from "./graph-graph-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { graph } from "./GraphsLabs.styles";

type Tone = "idle" | "focus";

interface GraphArrowGraphProps {
  /** Every harbour drawn on the map, in ring order (positions never move). */
  readonly harbors: GraphHarbor[];
  /** Harbours counted in V; the others fade to a dashed outline. */
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly selected?: string | null;
  readonly focus?: GraphEdge | null;
  readonly outsideTag?: string;
  readonly onNodeClick?: (id: string) => void;
  readonly onEdgeHover?: (edge: GraphEdge | null) => void;
}

const COLOR = { idle: "var(--ink-secondary)", focus: "var(--accent-primary)" };

const GRAPH_ARROW_GRAPH = {
  hitArea: { stroke: "transparent", strokeWidth: 12 },
  halo: { r: GRAPH.node + 5, opacity: 0.35 },
  disc: { r: GRAPH.node, fill: "var(--bg-surface)" },
  vertexLabel: { textAnchor: "middle", fontSize: "18", fontWeight: "700", fill: "var(--ink-primary)" },
  vertexName: { fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { viewBox: `0 0 ${GRAPH.width} ${GRAPH.height}`, className: graph.graphSvg(), fill: "none" },
} as const;

/** Harbours as circles, sea lanes as arrows; click a harbour, then another, to toggle the lane. */
export function GraphArrowGraph({
  harbors,
  vertices,
  edges,
  selected = null,
  focus = null,
  outsideTag,
  onNodeClick,
  onEdgeHover,
}: GraphArrowGraphProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const at = zipObject(map(harbors, "id"), nodePositions(harbors.length));
  const isReadOnly = !onNodeClick;

  const press = (id: string) => (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onNodeClick?.(id);
  };

  const clearEdgeHover = () => onEdgeHover?.(null);
  const renderArrowHead = (tone: Tone) => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={COLOR[tone]} />;
  };
  const arrowHeads = map(["idle", "focus"] as const, renderArrowHead);
  const renderEdgeArrow = (edge: GraphEdge) => {
    const isLit = focus !== null && sameEdge(focus, edge);
    const edgePath = arrowPath(at[edge.from], at[edge.to], edge.from === edge.to);
    const hoverEdge = () => onEdgeHover?.(edge);
    const edgeStroke = isLit ? COLOR.focus : COLOR.idle;
    const edgeWidth = isLit ? 3.4 : 2;
    const edgeHead = `url(#${uniqueIdentifier}-${isLit ? "focus" : "idle"})`;
    return (
      <g key={edgeKey(edge)} onMouseEnter={hoverEdge}>
        <path d={edgePath} {...GRAPH_ARROW_GRAPH.hitArea} />
        <path d={edgePath} stroke={edgeStroke} strokeWidth={edgeWidth} markerEnd={edgeHead} />
      </g>
    );
  };
  const edgeArrows = map(edges, renderEdgeArrow);
  const renderHarborMark = (harbor: GraphHarbor) => {
    const point = at[harbor.id];
    const isInVertices = includes(vertices, harbor.id);
    const isSelected = selected === harbor.id;
    const name = namePlacement(point);
    const harborRole = isReadOnly ? undefined : "button";
    const harborTabIndex = isReadOnly ? undefined : 0;
    const harborPressed = isReadOnly ? undefined : isSelected;
    const clickHarbor = () => onNodeClick?.(harbor.id);
    const pressHarbor = isReadOnly ? undefined : press(harbor.id);
    const haloFill = isSelected ? "var(--accent-gold)" : "transparent";
    const haloStroke = isSelected ? "var(--accent-gold)" : "var(--accent-secondary)";
    const haloStrokeWidth = isSelected ? 3 : 2.2;
    const haloDash = isInVertices ? undefined : "4 4";
    const harborName = isInVertices || !outsideTag ? harbor.name : `${harbor.name} · ${outsideTag}`;
    const vertexLabelY = point.y + 6;
    return (
      <g
        key={harbor.id}
        role={harborRole}
        tabIndex={harborTabIndex}
        aria-label={harbor.name}
        aria-pressed={harborPressed}
        className={graph.node({ readOnly: isReadOnly, isInVertexSet: isInVertices })}
        onClick={clickHarbor}
        onKeyDown={pressHarbor}
      >
        <circle cx={point.x} cy={point.y} {...GRAPH_ARROW_GRAPH.halo} fill={haloFill} />
        <circle
          cx={point.x}
          cy={point.y}
          {...GRAPH_ARROW_GRAPH.disc}
          stroke={haloStroke}
          strokeWidth={haloStrokeWidth}
          strokeDasharray={haloDash}
        />
        <text x={point.x} y={vertexLabelY} {...GRAPH_ARROW_GRAPH.vertexLabel}>
          {harbor.id}
        </text>
        <text x={name.x} y={name.y} textAnchor={name.anchor} {...GRAPH_ARROW_GRAPH.vertexName}>
          {harborName}
        </text>
      </g>
    );
  };
  const harborMarks = map(harbors, renderHarborMark);
  return (
    <svg {...GRAPH_ARROW_GRAPH.drawing} onMouseLeave={clearEdgeHover}>
      <defs>{arrowHeads}</defs>

      {edgeArrows}

      {harborMarks}
    </svg>
  );
}
