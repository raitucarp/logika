"use client";

import React, { useId } from "react";
import { filter, indexOf, map, zipObject } from "lodash-es";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { GRAPH, arcPath, loopPath, namePlacement, nodePositions, type Pt } from "./prop-graph-geometry";
import { hasArrow, type Arrow } from "./eqv-relation-math";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvKinGraphProps {
  houses: EquivalenceHouse[];
  rel: Arrow[];
  /** Node colour per house id (kin-group colour, or neutral). */
  colorOf: (id: string) => string;
  /** Pairs of a counter-example that are present (drawn red) … */
  hot?: Arrow[];
  /** … and those whose absence breaks a rule (drawn dashed gold). */
  ghosts?: Arrow[];
  selected?: string | null;
  onNodeClick?: (id: string) => void;
}

const PAD = 24;
const INK = "var(--ink-secondary)";
const HOT = "var(--accent-primary)";
const GHOST = "var(--accent-gold)";

const straight = (p: Pt, q: Pt) => `M ${p.x} ${p.y} L ${q.x} ${q.y}`;
const inList = (list: Arrow[], x: string, y: string) => hasArrow(list, x, y);

/** Houses on a ring; a two-way kin link is one plain line, a one-way link a curved arrow, a loop a petal. */
export function EqvKinGraph({ houses, rel, colorOf, hot = [], ghosts = [], selected = null, onNodeClick }: EqvKinGraphProps) {
  const uid = useId().replace(/:/g, "");
  const ids = map(houses, "id");
  const at = zipObject(ids, nodePositions(houses.length));
  const readOnly = !onNodeClick;
  const mutual = filter(rel, ([x, y]) => x !== y && hasArrow(rel, y, x) && indexOf(ids, x) < indexOf(ids, y));
  const oneWay = filter(rel, ([x, y]) => x !== y && !hasArrow(rel, y, x));
  const loops = filter(rel, ([x, y]) => x === y);
  const tone = (x: string, y: string) => (inList(hot, x, y) || inList(hot, y, x) ? HOT : INK);

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick?.(id);
  };

  return (
    <svg viewBox={`${-PAD} ${-PAD} ${GRAPH.width + PAD * 2} ${GRAPH.height + PAD * 2}`} className={eqv.graphSvg()} fill="none">
      <defs>
        {map([["ink", INK], ["hot", HOT], ["ghost", GHOST]], ([key, color]) => (
          <marker key={key} id={`${uid}-${key}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={color} />
          </marker>
        ))}
      </defs>

      {map(loops, ([x]) => (
        <path key={`loop-${x}`} d={loopPath(at[x])} stroke={inList(hot, x, x) ? HOT : colorOf(x)} strokeWidth={2} opacity={0.85} />
      ))}
      {map(mutual, ([x, y]) => (
        <path key={`m-${x}-${y}`} d={straight(at[x], at[y])} stroke={tone(x, y)} strokeWidth={2.4} strokeLinecap="round" />
      ))}
      {map(oneWay, ([x, y]) => {
        const isHot = inList(hot, x, y);
        return (
          <path key={`o-${x}-${y}`} d={arcPath(at[x], at[y])} stroke={isHot ? HOT : INK} strokeWidth={isHot ? 3 : 2} markerEnd={`url(#${uid}-${isHot ? "hot" : "ink"})`} />
        );
      })}
      {map(ghosts, ([x, y]) => (
        <path
          key={`g-${x}-${y}`}
          d={x === y ? loopPath(at[x]) : arcPath(at[x], at[y])}
          stroke={GHOST}
          strokeWidth={2.4}
          strokeDasharray="5 4"
          markerEnd={`url(#${uid}-ghost)`}
        />
      ))}

      {map(houses, (h) => {
        const p = at[h.id];
        const isSelected = selected === h.id;
        const name = namePlacement(p);
        const color = colorOf(h.id);
        return (
          <g
            key={h.id}
            role={readOnly ? undefined : "button"}
            tabIndex={readOnly ? undefined : 0}
            aria-label={h.name}
            className={eqv.node({ readOnly })}
            onClick={() => onNodeClick?.(h.id)}
            onKeyDown={readOnly ? undefined : press(h.id)}
          >
            <circle cx={p.x} cy={p.y} r={GRAPH.node + 5} fill={isSelected ? GHOST : "transparent"} opacity={0.35} />
            <path
              d={`M ${p.x - 15} ${p.y - 2} L ${p.x} ${p.y - 17} L ${p.x + 15} ${p.y - 2} V ${p.y + 14} H ${p.x - 15} Z`}
              fill="var(--bg-surface)"
              stroke={isSelected ? GHOST : color}
              strokeWidth={isSelected ? 3 : 2.4}
              strokeLinejoin="round"
            />
            <text x={p.x} y={p.y + 10} textAnchor="middle" fontSize="15" fontWeight="700" fontStyle="italic" fill={color}>
              {h.id}
            </text>
            <text x={name.x} y={name.y} textAnchor={name.anchor} fontSize="11" fontWeight="600" fill="var(--ink-muted)">
              {h.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
