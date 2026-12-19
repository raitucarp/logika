"use client";

import React from "react";
import { interpolate, Easing } from "remotion";
import { findIndex, includes, indexOf, join, map, size, split } from "lodash-es";
import { classHex } from "@/components/formats/labs/eqv-palette";
import { CLAMP, grow } from "./prop-scene-kit";
import { EQV_VIEW } from "./eqv-scene-axioms";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const RING = { cx: 440, cy: 150, r: 118 };
const CLUSTER_Y = 140;

/** A small stilt house with its letter; coloured by its kin group. */
function House({ x, y, id, color }: { readonly x: number; readonly y: number; readonly id: string; readonly color: string }) {
  return (
    <g>
      <path d={`M${x - 18} ${y - 2} L${x} ${y - 20} L${x + 18} ${y - 2} Z`} fill={color} />
      <rect x={x - 14} y={y - 2} width={28} height={20} rx={2} fill="#13202e" stroke={color} strokeWidth="2.5" />
      <text x={x} y={y + 14} textAnchor="middle" fill="#F6F0E4" fontSize="16" fontStyle="italic" fontWeight="bold">{id}</text>
    </g>
  );
}

const setText = (members: string[]) => `{${join(members, ", ")}}`;

/** Babak 2: houses on the ring walk into their kin groups; each group is one class, together they are A/R. */
export function ClassesScene({ frame, t }: ActProps) {
  const ids = split(t.houses ?? "", ",");
  const groups = map(split(t.groups ?? "", "|"), (g) => split(g, ","));
  const groupNames = split(t.groupNames ?? "", "|");
  const walk = interpolate(frame, [10, 52], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const centreX = (k: number) => 160 + k * (560 / Math.max(1, size(groups) - 1));

  const houses = map(ids, (id, i) => {
    const k = findIndex(groups, (g) => includes(g, id));
    const g = groups[k] ?? [id];
    const j = indexOf(g, id);
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / size(ids);
    const a1 = -Math.PI / 2 + (j * 2 * Math.PI) / size(g);
    const r1 = size(g) > 1 ? 42 : 0;
    const from = { x: RING.cx + Math.cos(a0) * RING.r, y: RING.cy + Math.sin(a0) * RING.r };
    const to = { x: centreX(k) + Math.cos(a1) * r1, y: CLUSTER_Y + Math.sin(a1) * r1 };
    return { id, k, x: from.x + (to.x - from.x) * walk, y: from.y + (to.y - from.y) * walk };
  });

  const classClusters = map(groups, (g, k) => (
    <g key={join(g, "")} opacity={grow(frame, 40, 58)}>
      <ellipse cx={centreX(k)} cy={CLUSTER_Y + 4} rx={92} ry={74} fill={classHex(k)} opacity={0.18} stroke={classHex(k)} strokeWidth="2" />
      <text x={centreX(k)} y={CLUSTER_Y - 78} textAnchor="middle" fill={classHex(k)} fontSize="17" fontWeight="bold">{groupNames[k]}</text>
      <text x={centreX(k)} y={CLUSTER_Y + 108} textAnchor="middle" fill={classHex(k)} fontSize="19" fontWeight="bold" opacity={grow(frame, 58, 72)}>
        [{g[0]}]<tspan baselineShift="sub" fontSize="13">R</tspan> = {setText(g)}
      </text>
    </g>
  ));
  const houseMarks = map(houses, ({ k, id, x, y }) => {
    const houseColor = classHex(walk > 0.5 ? k : -1);
    return (
      <House key={id} x={x} y={y} id={id} color={houseColor} />
    );
  });
  return (
    <svg viewBox={EQV_VIEW} style={FULL_SIZE}>
      {classClusters}
      {houseMarks}
      <text x={440} y={318} textAnchor="middle" fill="#EBC163" fontSize="21" fontWeight="bold" opacity={grow(frame, 80, 94)}>
        A/R = {`{ ${join(map(groups, setText), ", ")} }`}
      </text>
    </svg>
  );
}
