"use client";

import React, { useId } from "react";
import { map, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, PropertiesStall } from "@/data/schema/properties-lab";
import { GRAPH, arrowPath, namePlacement, nodePositions } from "./prop-graph-geometry";
import { arrowTone, type ArrowTone, type GraphFocus } from "./prop-witness";
import { prop } from "./PropertiesLabs.styles";

interface PropArrowGraphProps {
  stalls: PropertiesStall[];
  rel: PropertiesArrow[];
  focus?: GraphFocus | null;
  selected?: string | null;
  onNodeClick?: (id: string) => void;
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

/** Market stalls as nodes, the relation as arrows; click one stall then another to toggle ⟨x, y⟩. */
export function PropArrowGraph({ stalls, rel, focus = null, selected = null, onNodeClick }: PropArrowGraphProps) {
  const uid = useId().replace(/:/g, "");
  const ids = map(stalls, "id");
  const at = zipObject(ids, nodePositions(stalls.length));
  const marker = (tone: ArrowTone | "ghost") => `url(#${uid}-${tone})`;
  const readOnly = !onNodeClick;

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick?.(id);
  };

  return (
    <svg viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} className={prop.graphSvg()} fill="none">
      <defs>
        {map([...TONES, "ghost" as const], (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={toneColor(tone)} />
          </marker>
        ))}
      </defs>

      {map(rel, ([x, y]) => {
        const tone = arrowTone(focus, x, y);
        return (
          <path
            key={`${x}-${y}`}
            d={arrowPath(at[x], at[y], x === y)}
            stroke={toneColor(tone)}
            strokeWidth={tone === "witness" ? 3.2 : 2}
            opacity={tone === "dim" ? 0.45 : 1}
            markerEnd={marker(tone)}
          />
        );
      })}

      {map(focus?.missing ?? [], ([x, y]) => (
        <path
          key={`ghost-${x}-${y}`}
          d={arrowPath(at[x], at[y], x === y)}
          stroke={toneColor("ghost")}
          strokeWidth={2.4}
          strokeDasharray="5 4"
          markerEnd={marker("ghost")}
        />
      ))}

      {map(stalls, (s) => {
        const p = at[s.id];
        const isSelected = selected === s.id;
        const name = namePlacement(p);
        return (
          <g
            key={s.id}
            role={readOnly ? undefined : "button"}
            tabIndex={readOnly ? undefined : 0}
            aria-label={s.name}
            className={prop.node({ readOnly })}
            onClick={() => onNodeClick?.(s.id)}
            onKeyDown={readOnly ? undefined : press(s.id)}
          >
            <circle cx={p.x} cy={p.y} r={GRAPH.node + 5} fill={isSelected ? "var(--accent-gold)" : "transparent"} opacity={0.35} />
            <circle
              cx={p.x}
              cy={p.y}
              r={GRAPH.node}
              fill="var(--bg-surface)"
              stroke={isSelected ? "var(--accent-gold)" : "var(--accent-secondary)"}
              strokeWidth={isSelected ? 3 : 2.2}
            />
            <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">
              {s.id}
            </text>
            <text x={name.x} y={name.y} textAnchor={name.anchor} fontSize="11" fontWeight="600" fill="var(--ink-muted)">
              {s.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
