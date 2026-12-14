"use client";

import React from "react";
import { indexOf, map } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { ClothSvg, FNG_VIEW, HUE, exampleOf, type FngSceneProps } from "./fng-scene-kit";

const LEFT = 120;
const RIGHT = 300;
const TOP = 70;
const GAP = 52;
const node = (i: number) => TOP + i * GAP;

/** Babak 1: each arrow x → f(x) of the diagram becomes one wax dot in column x, row f(x); the dots are the graph R_f. */
export function GraphScene({ frame, t }: FngSceneProps) {
  const { cols, rows, dots } = exampleOf(t);
  const at = (i: number) => 8 + i * 16;
  const mid = (cols.length - 1) / 2;
  const rightAt = (i: number) => node(i + (cols.length - rows.length) / 2);
  const ry = (n: number) => (GAP * (n - 1)) / 2 + 28;
  return (
    <svg viewBox={FNG_VIEW} style={{ width: "100%", height: "100%" }}>
      <defs>
        <marker id="fng-graph-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={HUE.teal} />
        </marker>
      </defs>
      <text x={(LEFT + RIGHT) / 2} y={28} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold">{t.arrowTitle}</text>
      <ellipse cx={LEFT} cy={node(mid)} rx={34} ry={ry(cols.length)} fill="none" stroke="rgba(246,240,228,0.45)" strokeWidth="1.5" />
      <ellipse cx={RIGHT} cy={node(mid)} rx={34} ry={ry(rows.length)} fill="none" stroke="rgba(246,240,228,0.45)" strokeWidth="1.5" />
      {map(dots, (d, i) => {
        const [y1, y2] = [node(indexOf(cols, d.x)), rightAt(indexOf(rows, d.y))];
        const p = grow(frame, at(i), at(i) + 12);
        return (
          <path
            key={`a-${d.x}`}
            d={`M${LEFT + 16} ${y1} C${LEFT + 80} ${y1} ${RIGHT - 80} ${y2} ${RIGHT - 18} ${y2}`}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - p}
            stroke={HUE.teal}
            strokeWidth="3"
            fill="none"
            markerEnd={p > 0.96 ? "url(#fng-graph-head)" : undefined}
          />
        );
      })}
      {map(cols, (c, i) => (
        <g key={`l-${c}`}>
          <circle cx={LEFT} cy={node(i)} r={15} fill="#13202e" stroke={HUE.teal} strokeWidth="2" />
          <text x={LEFT} y={node(i) + 5} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{c}</text>
        </g>
      ))}
      {map(rows, (r, i) => (
        <g key={`r-${r}`}>
          <circle cx={RIGHT} cy={rightAt(i)} r={15} fill="#13202e" stroke={HUE.brown} strokeWidth="2" />
          <text x={RIGHT} y={rightAt(i) + 5} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{r}</text>
        </g>
      ))}
      <text x={430} y={170} textAnchor="middle" fill={HUE.gold} fontSize="40" opacity={grow(frame, 10, 20)}>⇒</text>
      <ClothSvg
        x={560}
        y={44}
        cell={52}
        cols={cols}
        rows={rows}
        title={t.clothTitle}
        dots={map(dots, (d, i) => ({ ...d, p: grow(frame, at(i) + 10, at(i) + 18) }))}
      />
      <text x={440} y={322} textAnchor="middle" fill={HUE.ink} fontSize="17" opacity={grow(frame, 80, 94)}>{t.graphLine}</text>
    </svg>
  );
}
