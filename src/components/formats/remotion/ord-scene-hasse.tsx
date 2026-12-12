"use client";

import React from "react";
import { map, split } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit";
import { ORD_VIEW, type OrdSceneProps } from "./ord-scenes";

interface DiamondProps {
  frame: number;
  cx: number;
  labels: string[];
  title?: string;
  note?: string;
  tag?: string;
  delay: number;
}

/** bottom, left, right, top of a four-member Hasse diagram whose two middle members do not compare. */
const spots = (cx: number) => [
  { x: cx, y: 270 },
  { x: cx - 105, y: 165 },
  { x: cx + 105, y: 165 },
  { x: cx, y: 60 },
];

const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3]];

function Diamond({ frame, cx, labels, title, note, tag, delay }: DiamondProps) {
  const p = spots(cx);
  const gapP = grow(frame, delay + 48, delay + 62);
  return (
    <g>
      {title && <text x={cx} y={22} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold">{title}</text>}
      {map(EDGES, ([u, v], i) => (
        <line
          key={`${u}-${v}`}
          x1={p[u].x}
          y1={p[u].y - 20}
          x2={p[u].x + (p[v].x - p[u].x) * grow(frame, delay + i * 9, delay + 12 + i * 9)}
          y2={p[u].y - 20 + (p[v].y + 40 - p[u].y) * grow(frame, delay + i * 9, delay + 12 + i * 9)}
          stroke={TONE_HEX.teal}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <line x1={p[1].x + 44} y1={p[1].y} x2={p[1].x + 44 + (p[2].x - p[1].x - 88) * gapP} y2={p[2].y} stroke={TONE_HEX.coral} strokeWidth="3" strokeDasharray="7 6" />
      <g opacity={gapP}>
        <text x={cx} y={p[1].y - 14} textAnchor="middle" fill={TONE_HEX.coral} fontSize="17" fontWeight="bold">{tag}</text>
        {note && <text x={cx} y={p[1].y + 34} textAnchor="middle" fill={TONE_HEX.base} fontSize="16" fontStyle="italic">{note}</text>}
      </g>
      {map(p, (s, i) => (
        <g key={i} opacity={grow(frame, delay + i * 6 - 6, delay + i * 6 + 4)}>
          <rect x={s.x - 42} y={s.y - 20} width={84} height={40} rx={20} fill="#13202e" stroke={TONE_HEX.teal} strokeWidth="3" />
          <text x={s.x} y={s.y + 7} textAnchor="middle" fill={TONE_HEX.base} fontSize="20" fontWeight="bold">{labels[i]}</text>
        </g>
      ))}
    </g>
  );
}

/** Babak 2: ⊆ on ℘({a, b}) and "divides" on {1, 2, 3, 6}: the two middle members cannot be compared. */
export function HasseScene({ frame, t }: OrdSceneProps) {
  return (
    <svg viewBox={ORD_VIEW} style={{ width: "100%", height: "100%" }}>
      <Diamond frame={frame} cx={220} labels={split(t.subsetNodes ?? "", ";")} title={t.subsetTitle} note={t.subsetNote} tag={t.incomparableTag} delay={6} />
      <Diamond frame={frame} cx={660} labels={split(t.divideNodes ?? "", ";")} title={t.divideTitle} note={t.divideNote} tag={t.incomparableTag} delay={22} />
    </svg>
  );
}
