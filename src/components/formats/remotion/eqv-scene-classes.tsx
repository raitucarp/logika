"use client";

import React from "react";
import { interpolate, Easing } from "remotion";
import { findIndex, includes, indexOf, join, map, size, split } from "lodash-es";
import { classHex } from "@/components/formats/labs/eqv-palette";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { EQV_VIEW } from "./eqv-scene-axioms";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const RING = { cx: 440, cy: 150, r: 118 };
const CLUSTER_Y = 140;

const HOUSE = {
  wall: { width: 28, height: 20, rx: 2, fill: "#13202e", strokeWidth: "2.5" },
  letter: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "16", fontStyle: "italic", fontWeight: "bold" },
} as const;

/** A small stilt house with its letter; coloured by its kin group. */
function House({ x, y, id, color }: { readonly x: number; readonly y: number; readonly id: string; readonly color: string }) {
  const roofPath = `M${x - 18} ${y - 2} L${x} ${y - 20} L${x + 18} ${y - 2} Z`;
  const wall = { x: x - 14, y: y - 2 };
  const letterY = y + 14;
  return (
    <g>
      <path d={roofPath} fill={color} />
      <rect {...wall} {...HOUSE.wall} stroke={color} />
      <text x={x} y={letterY} {...HOUSE.letter}>
        {id}
      </text>
    </g>
  );
}

const setText = (members: string[]) => `{${join(members, ", ")}}`;

const CLASSES_SCENE = {
  clusterOval: { cy: CLUSTER_Y + 4, rx: 92, ry: 74, opacity: 0.18, strokeWidth: "2" },
  clusterName: { y: CLUSTER_Y - 78, textAnchor: "middle", fontSize: "17", fontWeight: "bold" },
  classText: { y: CLUSTER_Y + 108, textAnchor: "middle", fontSize: "19", fontWeight: "bold" },
  subscript: { baselineShift: "sub", fontSize: "13" },
  quotientText: { x: 440, y: 318, textAnchor: "middle", fill: "#EBC163", fontSize: "21", fontWeight: "bold" },
} as const;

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

  const classClusters = map(groups, (g, k) => {
    const clusterKey = join(g, "");
    const clusterOpacity = grow(frame, 40, 58);
    const classTextOpacity = grow(frame, 58, 72);
    return (
      <g key={clusterKey} opacity={clusterOpacity}>
        <ellipse cx={centreX(k)} {...CLASSES_SCENE.clusterOval} fill={classHex(k)} stroke={classHex(k)} />
        <text x={centreX(k)} {...CLASSES_SCENE.clusterName} fill={classHex(k)}>
          {groupNames[k]}
        </text>
        <text x={centreX(k)} {...CLASSES_SCENE.classText} fill={classHex(k)} opacity={classTextOpacity}>
          [{g[0]}]<tspan {...CLASSES_SCENE.subscript}>R</tspan> = {setText(g)}
        </text>
      </g>
    );
  });
  const houseMarks = map(houses, ({ k, id, x, y }) => {
    const houseColor = classHex(walk > 0.5 ? k : -1);
    return <House key={id} x={x} y={y} id={id} color={houseColor} />;
  });
  const quotientTextOpacity = grow(frame, 80, 94);
  return (
    <svg viewBox={EQV_VIEW} style={FULL_SIZE}>
      {classClusters}
      {houseMarks}
      <text {...CLASSES_SCENE.quotientText} opacity={quotientTextOpacity}>
        A/R = {`{ ${join(map(groups, setText), ", ")} }`}
      </text>
    </svg>
  );
}
