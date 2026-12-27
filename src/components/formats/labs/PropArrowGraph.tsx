"use client";

import React, { useId } from "react";
import { constant, map, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, PropertiesStall } from "@/data/schema/properties-lab";
import { GRAPH, arrowPath, namePlacement, nodePositions } from "./prop-graph-geometry";
import { arrowTone, type ArrowTone, type GraphFocus } from "./prop-witness";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { prop } from "./PropertiesLabs.styles";

interface PropArrowGraphProps {
  readonly stalls: PropertiesStall[];
  readonly relation: PropertiesArrow[];
  readonly focus?: GraphFocus | null;
  readonly selected?: string | null;
  readonly onNodeClick?: (id: string) => void;
}

const TONES: ArrowTone[] = ["idle", "support", "witness", "dim"];

const toneColor = (tone: ArrowTone | "ghost") =>
  match(tone)
    .with("idle", constant("var(--ink-secondary)"))
    .with("support", constant("var(--accent-secondary)"))
    .with("witness", constant("var(--accent-primary)"))
    .with("dim", constant("var(--border-strong)"))
    .with("ghost", constant("var(--accent-gold)"))
    .exhaustive();

const PROP_ARROW_GRAPH = {
  ghost: { stroke: toneColor("ghost"), strokeWidth: 2.4, strokeDasharray: "5 4" },
  halo: { r: GRAPH.node + 5, opacity: 0.35 },
  disc: { r: GRAPH.node, fill: "var(--bg-surface)" },
  stallLabel: {
    textAnchor: "middle",
    fontSize: "18",
    fontWeight: "700",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  stallName: { fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { viewBox: `0 0 ${GRAPH.width} ${GRAPH.height}`, className: prop.graphSvg(), fill: "none" },
} as const;

/** Market stalls as nodes, the relation as arrows; click one stall then another to toggle ⟨x, y⟩. */
export function PropArrowGraph({ stalls, relation, focus = null, selected = null, onNodeClick }: PropArrowGraphProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const ids = map(stalls, "id");
  const at = zipObject(ids, nodePositions(stalls.length));
  const marker = (tone: ArrowTone | "ghost") => `url(#${uniqueIdentifier}-${tone})`;
  const isReadOnly = !onNodeClick;

  const press = (id: string) => (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onNodeClick?.(id);
  };
  const renderArrowHead = (tone: ArrowTone | "ghost") => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={toneColor(tone)} />;
  };

  const arrowHeads = map([...TONES, "ghost" as const], renderArrowHead);
  const renderRelationArrow = ([x, y]: PropertiesArrow) => {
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
  };
  const relationArrows = map(relation, renderRelationArrow);
  const renderMissingArrow = ([x, y]: PropertiesArrow) => {
    const ghostKey = `ghost-${x}-${y}`;
    const ghostMarkerEnd = marker("ghost");
    return (
      <path
        key={ghostKey}
        d={arrowPath(at[x], at[y], x === y)}
        {...PROP_ARROW_GRAPH.ghost}
        markerEnd={ghostMarkerEnd}
      />
    );
  };
  const missingArrows = map(focus?.missing ?? [], renderMissingArrow);
  const renderStallMark = (stall: PropertiesStall) => {
    const point = at[stall.id];
    const isSelected = selected === stall.id;
    const name = namePlacement(point);
    const stallRole = isReadOnly ? undefined : "button";
    const stallTabIndex = isReadOnly ? undefined : 0;
    const stallPressed = isReadOnly ? undefined : isSelected;
    const clickStall = () => onNodeClick?.(stall.id);
    const pressStall = isReadOnly ? undefined : press(stall.id);
    const haloFill = isSelected ? "var(--accent-gold)" : "transparent";
    const haloStroke = isSelected ? "var(--accent-gold)" : "var(--accent-secondary)";
    const haloStrokeWidth = isSelected ? 3 : 2.2;
    const stallLabelY = point.y + 6;
    return (
      <g
        key={stall.id}
        role={stallRole}
        tabIndex={stallTabIndex}
        aria-label={stall.name}
        aria-pressed={stallPressed}
        className={prop.node({ readOnly: isReadOnly })}
        onClick={clickStall}
        onKeyDown={pressStall}
      >
        <circle cx={point.x} cy={point.y} {...PROP_ARROW_GRAPH.halo} fill={haloFill} />
        <circle
          cx={point.x}
          cy={point.y}
          {...PROP_ARROW_GRAPH.disc}
          stroke={haloStroke}
          strokeWidth={haloStrokeWidth}
        />
        <text x={point.x} y={stallLabelY} {...PROP_ARROW_GRAPH.stallLabel}>
          {stall.id}
        </text>
        <text x={name.x} y={name.y} textAnchor={name.anchor} {...PROP_ARROW_GRAPH.stallName}>
          {stall.name}
        </text>
      </g>
    );
  };
  const stallMarks = map(stalls, renderStallMark);
  return (
    <svg {...PROP_ARROW_GRAPH.drawing}>
      <defs>{arrowHeads}</defs>

      {relationArrows}

      {missingArrows}

      {stallMarks}
    </svg>
  );
}
