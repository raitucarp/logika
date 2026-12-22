"use client";

import React from "react";
import { interpolate, Easing } from "remotion";
import { findIndex, includes, indexOf, join, map, size, split } from "lodash-es";
import { classHex } from "@/components/formats/labs/equivalence-palette";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { EQUIVALENCE_VIEW } from "./equivalence-scene-axioms";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderHouseMarkInput {
  groupIndex: number;
  id: string;
  x: number;
  y: number;
}

const RING = { cx: 440, cy: 150, r: 118 };
const CLUSTER_Y = 140;

const HOUSE = {
  wall: { width: 28, height: 20, rx: 2, fill: "#13202e", strokeWidth: "2.5" },
  letter: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "16", fontStyle: "italic", fontWeight: "bold" },
} as const;

interface HouseProps {
  readonly x: number;
  readonly y: number;
  readonly id: string;
  readonly color: string;
}

/** A small stilt house with its letter; coloured by its kin group. */
function House({ x, y, id, color }: HouseProps) {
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

const createGroup = (groupText: string) => split(groupText, ",");

/** Babak 2: houses on the ring walk into their kin groups; each group is one class, together they are A/R. */
export function ClassesScene({ frame, labels }: ActionProps) {
  const ids = split(labels.houses ?? "", ",");
  const groups = map(split(labels.groups ?? "", "|"), createGroup);
  const groupNames = split(labels.groupNames ?? "", "|");
  const walk = interpolate(frame, [10, 52], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const centreX = (groupIndex: number) => 160 + groupIndex * (560 / Math.max(1, size(groups) - 1));
  const createHouse = (id: string, houseIndex: number) => {
    const isInGroup = (group: string[]) => includes(group, id);
    const groupIndex = findIndex(groups, isInGroup);
    const houseGroup = groups[groupIndex] ?? [id];
    const seatIndex = indexOf(houseGroup, id);
    const ringAngle = -Math.PI / 2 + (houseIndex * 2 * Math.PI) / size(ids);
    const clusterAngle = -Math.PI / 2 + (seatIndex * 2 * Math.PI) / size(houseGroup);
    const clusterRadius = size(houseGroup) > 1 ? 42 : 0;
    const from = { x: RING.cx + Math.cos(ringAngle) * RING.r, y: RING.cy + Math.sin(ringAngle) * RING.r };
    const to = {
      x: centreX(groupIndex) + Math.cos(clusterAngle) * clusterRadius,
      y: CLUSTER_Y + Math.sin(clusterAngle) * clusterRadius,
    };
    return { id, groupIndex, x: from.x + (to.x - from.x) * walk, y: from.y + (to.y - from.y) * walk };
  };

  const houses = map(ids, createHouse);
  const renderClassCluster = (group: string[], index: number) => {
    const clusterKey = join(group, "");
    const clusterOpacity = grow(frame, 40, 58);
    const classTextOpacity = grow(frame, 58, 72);
    return (
      <Drawing.Group key={clusterKey} opacity={clusterOpacity}>
        <Drawing.Ellipse
          cx={centreX(index)}
          {...CLASSES_SCENE.clusterOval}
          fill={classHex(index)}
          stroke={classHex(index)}
        />
        <Drawing.Text x={centreX(index)} {...CLASSES_SCENE.clusterName} fill={classHex(index)}>
          {groupNames[index]}
        </Drawing.Text>
        <Drawing.Text x={centreX(index)} {...CLASSES_SCENE.classText} fill={classHex(index)} opacity={classTextOpacity}>
          [{group[0]}]<Drawing.TextRun {...CLASSES_SCENE.subscript}>R</Drawing.TextRun> = {setText(group)}
        </Drawing.Text>
      </Drawing.Group>
    );
  };

  const classClusters = map(groups, renderClassCluster);
  const renderHouseMark = ({ groupIndex, id, x, y }: RenderHouseMarkInput) => {
    const houseColor = classHex(walk > 0.5 ? groupIndex : -1);
    return <House key={id} x={x} y={y} id={id} color={houseColor} />;
  };
  const houseMarks = map(houses, renderHouseMark);
  const quotientTextOpacity = grow(frame, 80, 94);
  return (
    <Drawing.Canvas viewBox={EQUIVALENCE_VIEW} style={FULL_SIZE}>
      {classClusters}
      {houseMarks}
      <Drawing.Text {...CLASSES_SCENE.quotientText} opacity={quotientTextOpacity}>
        A/R = {`{ ${join(map(groups, setText), ", ")} }`}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
