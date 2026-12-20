"use client";

import React, { useId } from "react";
import { map, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, PropertiesStall } from "@/data/schema/properties-lab";
import { GRAPH, arrowPath, namePlacement, nodePositions } from "./prop-graph-geometry";
import { arrowTone, type ArrowTone, type GraphFocus } from "./prop-witness";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { prop } from "./PropertiesLabs.styles";

interface PropArrowGraphProps {
  readonly stalls: PropertiesStall[];
  readonly rel: PropertiesArrow[];
  readonly focus?: GraphFocus | null;
  readonly selected?: string | null;
  readonly onNodeClick?: (id: string) => void;
}

const TONES: ArrowTone[] = ["idle", "support", "witness", "dim"];

const toneColor = (tone: ArrowTone | "ghost") =>
  match(tone)
    .with("idle", () => "var(--ink-secondary)")
    .with("support", () => "var(--accent-secondary)")
    .with("witness", () => "var(--accent-primary)")
    .with("dim", () => "var(--border-strong)")
    .with("ghost", () => "var(--accent-gold)")
    .exhaustive();

const PROP_ARROW_GRAPH = {
  ghost: { stroke: toneColor("ghost"), strokeWidth: 2.4, strokeDasharray: "5 4" },
  halo: { r: GRAPH.node + 5, opacity: 0.35 },
  disc: { r: GRAPH.node, fill: "var(--bg-surface)" },
  stallLabel: { textAnchor: "middle", fontSize: "18", fontWeight: "700", fontStyle: "italic", fill: "var(--ink-primary)" },
  stallName: { fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { viewBox: `0 0 ${GRAPH.width} ${GRAPH.height}`, className: prop.graphSvg(), fill: "none" },
} as const;

/** Market stalls as nodes, the relation as arrows; click one stall then another to toggle ⟨x, y⟩. */
export function PropArrowGraph({ stalls, rel, focus = null, selected = null, onNodeClick }: PropArrowGraphProps) {
  const uid = useId().replace(/:/g, "");
  const ids = map(stalls, "id");
  const at = zipObject(ids, nodePositions(stalls.length));
  const marker = (tone: ArrowTone | "ghost") => `url(#${uid}-${tone})`;
  const isReadOnly = !onNodeClick;

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick?.(id);
  };

  const arrowHeads = map([...TONES, "ghost" as const], (tone) => {
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={toneColor(tone)} />;
  });
  const relationArrows = map(rel, ([x, y]) => {
    const tone = arrowTone(focus, x, y);
    const arrowWidth = tone === "witness" ? 3.2 : 2;
    const arrowOpacity = tone === "dim" ? 0.45 : 1;
    const arrowKey = `${x}-${y}`;
    return (
      <path
        key={arrowKey}
        d={arrowPath(at[x], at[y], x === y)}
        stroke={toneColor(tone)}
        strokeWidth={arrowWidth}
        opacity={arrowOpacity}
        markerEnd={marker(tone)}
      />
    );
  });
  const missingArrows = map(focus?.missing ?? [], ([x, y]) => {
    const ghostKey = `ghost-${x}-${y}`;
    const ghostMarkerEnd = marker("ghost");
    return <path key={ghostKey} d={arrowPath(at[x], at[y], x === y)} {...PROP_ARROW_GRAPH.ghost} markerEnd={ghostMarkerEnd} />;
  });
  const stallMarks = map(stalls, (s) => {
    const p = at[s.id];
    const isSelected = selected === s.id;
    const name = namePlacement(p);
    const stallRole = isReadOnly ? undefined : "button";
    const stallTabIndex = isReadOnly ? undefined : 0;
    const clickStall = () => onNodeClick?.(s.id);
    const pressStall = isReadOnly ? undefined : press(s.id);
    const haloFill = isSelected ? "var(--accent-gold)" : "transparent";
    const haloStroke = isSelected ? "var(--accent-gold)" : "var(--accent-secondary)";
    const haloStrokeWidth = isSelected ? 3 : 2.2;
    const stallLabelY = p.y + 6;
    return (
      <g
        key={s.id}
        role={stallRole}
        tabIndex={stallTabIndex}
        aria-label={s.name}
        className={prop.node({ readOnly: isReadOnly })}
        onClick={clickStall}
        onKeyDown={pressStall}
      >
        <circle cx={p.x} cy={p.y} {...PROP_ARROW_GRAPH.halo} fill={haloFill} />
        <circle cx={p.x} cy={p.y} {...PROP_ARROW_GRAPH.disc} stroke={haloStroke} strokeWidth={haloStrokeWidth} />
        <text x={p.x} y={stallLabelY} {...PROP_ARROW_GRAPH.stallLabel}>
          {s.id}
        </text>
        <text x={name.x} y={name.y} textAnchor={name.anchor} {...PROP_ARROW_GRAPH.stallName}>
          {s.name}
        </text>
      </g>
    );
  });
  return (
    <svg {...PROP_ARROW_GRAPH.drawing}>
      <defs>{arrowHeads}</defs>

      {relationArrows}

      {missingArrows}

      {stallMarks}
    </svg>
  );
}
