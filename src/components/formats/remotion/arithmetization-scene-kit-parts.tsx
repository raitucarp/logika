"use client";

import React from "react";
import { map, range, round, join } from "lodash-es";
import { HUE } from "./integer-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

export { HUE, INTEGER_VIEW } from "./integer-scene-kit-parts";

/** Colours of the Musi: the brown-green river, Ulu's red roof, Ilir's green roof, bamboo and Ilir's timber logs. */
export const MUSI = {
  river: "#5d7a6c",
  riverDeep: "#3e574c",
  ulu: "#D9654A",
  ilir: "#49B6A0",
  bamboo: "#D8C27A",
  log: "#A8743F",
  deck: "#B98A52",
};

const RIVER = {
  water: { fill: MUSI.river, opacity: 0.85 },
  foam: { fill: "none", stroke: "rgba(246,240,228,0.35)", strokeWidth: "2" },
} as const;

interface RiverProps {
  readonly y: number;
  readonly frame: number;
  readonly width?: number;
}

/** A gently waving river surface across the scene at height y. */
export function River({ y, frame, width = 880 }: RiverProps) {
  const toWavePoint = (x: number) => `${x},${round(y + Math.sin(x / 50 + frame / 9) * 3, 2)}`;
  const wave = map(range(0, width + 40, 40), toWavePoint);
  const waterPoints = `0,330 ${join(wave, " ")} ${width},330`;
  const foamPoints = join(wave, " ");
  return (
    <Drawing.Group>
      <Drawing.Polygon points={waterPoints} {...RIVER.water} />
      <Drawing.Polyline points={foamPoints} {...RIVER.foam} />
    </Drawing.Group>
  );
}

const RAFT_SVG = {
  bambooEnd: { r: 10, fill: MUSI.bamboo, stroke: "#7A5A32", strokeWidth: "2" },
  logEnd: { width: 26, height: 22, rx: 2, fill: MUSI.log, stroke: "#6B4423", strokeWidth: 2 },
  halo: { width: 184, height: 116, rx: 16, fill: "none", stroke: HUE.gold, strokeWidth: "3" },
  deck: { width: 160, height: 8, rx: 2, fill: MUSI.deck },
  wall: { width: 80, height: 46, fill: "#F2E2C0" },
  door: { width: 16, height: 26, fill: MUSI.deck },
} as const;

interface RaftSvgProps {
  readonly x: number;
  readonly y: number;
  readonly who: "ulu" | "ilir";
  readonly glow?: number;
}

/**
 * A raft house seen from the side, floating with its deck at y: a bamboo bundle base for Ulu, squared timber logs for Ilir,
 * the same deck and the same little house above, its roof in the builder's colour.
 */
export function RaftSvg({ x, y, who, glow = 0 }: RaftSvgProps) {
  const roof = who === "ulu" ? MUSI.ulu : MUSI.ilir;
  const renderBambooEnd = (index: number) => {
    const bambooEnd = { cx: x - 64 + index * 32, cy: y + 10 };
    return <Drawing.Circle key={index} {...bambooEnd} {...RAFT_SVG.bambooEnd} />;
  };
  const renderLogEnd = (index: number) => {
    const logEnd = { x: x - 77 + index * 32, y: y + 1 };
    return <Drawing.Rectangle key={index} {...logEnd} {...RAFT_SVG.logEnd} />;
  };
  const base = who === "ulu" ? map(range(5), renderBambooEnd) : map(range(5), renderLogEnd);
  const halo = { x: x - 92, y: y - 84, opacity: round(glow, 2) };
  const glowFrame = glow > 0 ? <Drawing.Rectangle {...halo} {...RAFT_SVG.halo} /> : null;
  const deck = { x: x - 80, y: y - 4 };
  const wall = { x: x - 40, y: y - 50 };
  const door = { x: x + 8, y: y - 30 };
  const houseRoofPath = `M${x - 50} ${y - 50} L${x} ${y - 78} L${x + 50} ${y - 50} Z`;
  return (
    <Drawing.Group>
      {glowFrame}
      {base}
      <Drawing.Rectangle {...deck} {...RAFT_SVG.deck} />
      <Drawing.Rectangle {...wall} {...RAFT_SVG.wall} />
      <Drawing.Rectangle {...door} {...RAFT_SVG.door} />
      <Drawing.Path d={houseRoofPath} fill={roof} />
    </Drawing.Group>
  );
}
