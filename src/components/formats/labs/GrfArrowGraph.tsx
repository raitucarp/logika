"use client";

import React, { useId } from "react";
import { includes, map, zipObject } from "lodash-es";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";
import { GRAPH, arrowPath, namePlacement, nodePositions } from "./prop-graph-geometry";
import { edgeKey, sameEdge } from "./grf-graph-math";
import { grf } from "./GraphsLabs.styles";

interface GrfArrowGraphProps {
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

/** Harbours as circles, sea lanes as arrows; click a harbour, then another, to toggle the lane. */
export function GrfArrowGraph({ harbors, vertices, edges, selected = null, focus = null, outsideTag, onNodeClick, onEdgeHover }: GrfArrowGraphProps) {
  const uid = useId().replace(/:/g, "");
  const at = zipObject(map(harbors, "id"), nodePositions(harbors.length));
  const isReadOnly = !onNodeClick;

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick?.(id);
  };

  const clearEdgeHover = () => onEdgeHover?.(null);
  const arrowHeads = map(["idle", "focus"] as const, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={COLOR[tone]} />
    </marker>
  ));
  const edgeArrows = map(edges, (e) => {
    const isLit = focus !== null && sameEdge(focus, e);
    const d = arrowPath(at[e.from], at[e.to], e.from === e.to);
    const hoverEdge = () => onEdgeHover?.(e);
    const edgeStroke = isLit ? COLOR.focus : COLOR.idle;
    const edgeWidth = isLit ? 3.4 : 2;
    const edgeHead = `url(#${uid}-${isLit ? "focus" : "idle"})`;
    return (
      <g key={edgeKey(e)} onMouseEnter={hoverEdge}>
        <path d={d} stroke="transparent" strokeWidth={12} />
        <path d={d} stroke={edgeStroke} strokeWidth={edgeWidth} markerEnd={edgeHead} />
      </g>
    );
  });
  const harborMarks = map(harbors, (h) => {
    const p = at[h.id];
    const isInVertices = includes(vertices, h.id);
    const isSelected = selected === h.id;
    const name = namePlacement(p);
    const harborRole = isReadOnly ? undefined : "button";
    const harborTabIndex = isReadOnly ? undefined : 0;
    const clickHarbor = () => onNodeClick?.(h.id);
    const pressHarbor = isReadOnly ? undefined : press(h.id);
    const haloFill = isSelected ? "var(--accent-gold)" : "transparent";
    const haloStroke = isSelected ? "var(--accent-gold)" : "var(--accent-secondary)";
    const haloStrokeWidth = isSelected ? 3 : 2.2;
    const haloDash = isInVertices ? undefined : "4 4";
    const harborName = isInVertices || !outsideTag ? h.name : `${h.name} · ${outsideTag}`;
    return (
      <g
        key={h.id}
        role={harborRole}
        tabIndex={harborTabIndex}
        aria-label={h.name}
        className={grf.node({ readOnly: isReadOnly, inV: isInVertices })}
        onClick={clickHarbor}
        onKeyDown={pressHarbor}
      >
        <circle cx={p.x} cy={p.y} r={GRAPH.node + 5} fill={haloFill} opacity={0.35} />
        <circle
          cx={p.x}
          cy={p.y}
          r={GRAPH.node}
          fill="var(--bg-surface)"
          stroke={haloStroke}
          strokeWidth={haloStrokeWidth}
          strokeDasharray={haloDash}
        />
        <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--ink-primary)">
          {h.id}
        </text>
        <text x={name.x} y={name.y} textAnchor={name.anchor} fontSize="11" fontWeight="600" fill="var(--ink-muted)">
          {harborName}
        </text>
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} className={grf.graphSvg()} fill="none" onMouseLeave={clearEdgeHover}>
      <defs>
        {arrowHeads}
      </defs>

      {edgeArrows}

      {harborMarks}
    </svg>
  );
}
