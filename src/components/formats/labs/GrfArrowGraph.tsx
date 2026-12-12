"use client";

import React, { useId } from "react";
import { includes, map, zipObject } from "lodash-es";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";
import { GRAPH, arrowPath, namePlacement, nodePositions } from "./prop-graph-geometry";
import { edgeKey, sameEdge } from "./grf-graph-math";
import { grf } from "./GraphsLabs.styles";

interface GrfArrowGraphProps {
  /** Every harbour drawn on the map, in ring order (positions never move). */
  harbors: GraphHarbor[];
  /** Harbours counted in V; the others fade to a dashed outline. */
  vertices: string[];
  edges: GraphEdge[];
  selected?: string | null;
  focus?: GraphEdge | null;
  outsideTag?: string;
  onNodeClick?: (id: string) => void;
  onEdgeHover?: (edge: GraphEdge | null) => void;
}

const COLOR = { idle: "var(--ink-secondary)", focus: "var(--accent-primary)" };

/** Harbours as circles, sea lanes as arrows; click a harbour, then another, to toggle the lane. */
export function GrfArrowGraph({ harbors, vertices, edges, selected = null, focus = null, outsideTag, onNodeClick, onEdgeHover }: GrfArrowGraphProps) {
  const uid = useId().replace(/:/g, "");
  const at = zipObject(map(harbors, "id"), nodePositions(harbors.length));
  const readOnly = !onNodeClick;

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick?.(id);
  };

  return (
    <svg viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} className={grf.graphSvg()} fill="none" onMouseLeave={() => onEdgeHover?.(null)}>
      <defs>
        {map(["idle", "focus"] as const, (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={COLOR[tone]} />
          </marker>
        ))}
      </defs>

      {map(edges, (e) => {
        const lit = focus !== null && sameEdge(focus, e);
        const d = arrowPath(at[e.from], at[e.to], e.from === e.to);
        return (
          <g key={edgeKey(e)} onMouseEnter={() => onEdgeHover?.(e)}>
            <path d={d} stroke="transparent" strokeWidth={12} />
            <path d={d} stroke={lit ? COLOR.focus : COLOR.idle} strokeWidth={lit ? 3.4 : 2} markerEnd={`url(#${uid}-${lit ? "focus" : "idle"})`} />
          </g>
        );
      })}

      {map(harbors, (h) => {
        const p = at[h.id];
        const inV = includes(vertices, h.id);
        const isSelected = selected === h.id;
        const name = namePlacement(p);
        return (
          <g
            key={h.id}
            role={readOnly ? undefined : "button"}
            tabIndex={readOnly ? undefined : 0}
            aria-label={h.name}
            className={grf.node({ readOnly, inV })}
            onClick={() => onNodeClick?.(h.id)}
            onKeyDown={readOnly ? undefined : press(h.id)}
          >
            <circle cx={p.x} cy={p.y} r={GRAPH.node + 5} fill={isSelected ? "var(--accent-gold)" : "transparent"} opacity={0.35} />
            <circle
              cx={p.x}
              cy={p.y}
              r={GRAPH.node}
              fill="var(--bg-surface)"
              stroke={isSelected ? "var(--accent-gold)" : "var(--accent-secondary)"}
              strokeWidth={isSelected ? 3 : 2.2}
              strokeDasharray={inV ? undefined : "4 4"}
            />
            <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--ink-primary)">
              {h.id}
            </text>
            <text x={name.x} y={name.y} textAnchor={name.anchor} fontSize="11" fontWeight="600" fill="var(--ink-muted)">
              {inV || !outsideTag ? h.name : `${h.name} · ${outsideTag}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
