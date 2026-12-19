"use client";

import React from "react";
import { map, round } from "lodash-es";
import { writeNum } from "@/components/assembly3d/sculpt-korakora-example";
import type { StageLabels } from "./stage-kit";
import { HUE, TERNATE, TIDORE, ROW, slotX, MORE_X, BerthSvg } from "./sbn-scene-kit-parts";

const BOAT_SVG = {
  booms: { stroke: HUE.muted, strokeWidth: "2" },
  hull: { stroke: HUE.sea, strokeWidth: "1.5" },
  boatText: { textAnchor: "middle", fill: HUE.sea, fontSize: "16", fontWeight: "bold" },
} as const;

/** A kora-kora seen from above with its outrigger booms, its number on its deck. */
export function BoatSvg({
  x,
  y,
  n,
  color,
  opacity = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly n: string;
  readonly color: string;
  readonly opacity?: number;
}) {
  const boatOpacity = round(opacity, 2);
  const booms = { x1: x - 32, y1: y, x2: x + 32, y2: y };
  const hullPath = `M${x - 28} ${y} Q ${x} ${y - 16} ${x + 28} ${y} Q ${x} ${y + 16} ${x - 28} ${y} Z`;
  const boatTextY = y + 6;
  return (
    <g opacity={boatOpacity}>
      <line {...booms} {...BOAT_SVG.booms} />
      <path d={hullPath} fill={color} {...BOAT_SVG.hull} />
      <text x={x} y={boatTextY} {...BOAT_SVG.boatText}>
        {n}
      </text>
    </g>
  );
}

const TAG_SVG_TAG_TEXT = { textAnchor: "middle", fontSize: "15", fontWeight: "bold" } as const;

/** A small tag over or under a berth, e.g. "kosong". */
export function TagSvg({
  x,
  y,
  text,
  color,
  opacity,
}: {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color: string;
  readonly opacity: number;
}) {
  const tagTextOpacity = round(opacity, 2);
  return (
    <text x={x} y={y} {...TAG_SVG_TAG_TEXT} fill={color} opacity={tagTextOpacity}>
      {text}
    </text>
  );
}

const HARBOURS = {
  ternateBerth: { y: ROW.ternate, isUp: true },
  tidoreBerth: { y: ROW.tidore, isUp: false },
  ternateName: { x: 24, y: ROW.ternate + 6, fill: HUE.ternate, fontSize: "17", fontWeight: "bold" },
  tidoreName: { x: 24, y: ROW.tidore + 6, fill: HUE.tidore, fontSize: "17", fontWeight: "bold" },
  ternateMore: { x: MORE_X, y: ROW.ternate + 6, textAnchor: "middle", fill: HUE.muted, fontSize: "20", fontWeight: "bold" },
  tidoreMore: { x: MORE_X, y: ROW.tidore + 6, textAnchor: "middle", fill: HUE.muted, fontSize: "20", fontWeight: "bold" },
} as const;

/** Both harbour rows with their berth numbers and names, and the "…" past each row. */
export function Harbours({
  t,
  emptyTernate = [],
  emptyTidore = [],
  fade = 1,
}: {
  readonly t: StageLabels;
  readonly emptyTernate?: number[];
  readonly emptyTidore?: number[];
  readonly fade?: number;
}) {
  const ternateBerths = map(TERNATE, (n, i) => {
    const berthFade = emptyTernate.includes(n) ? fade : 0;
    const ternateBerthKey = `t${n}`;
    return <BerthSvg key={ternateBerthKey} x={slotX(i)} {...HARBOURS.ternateBerth} label={writeNum(n)} empty={berthFade} />;
  });
  const tidoreBerths = map(TIDORE, (z, i) => {
    const berthFade = emptyTidore.includes(z) ? fade : 0;
    const tidoreBerthKey = `d${z}`;
    return <BerthSvg key={tidoreBerthKey} x={slotX(i)} {...HARBOURS.tidoreBerth} label={writeNum(z)} empty={berthFade} />;
  });
  return (
    <g>
      <text {...HARBOURS.ternateName}>{t.ternateRow}</text>
      <text {...HARBOURS.tidoreName}>{t.tidoreRow}</text>
      {ternateBerths}
      {tidoreBerths}
      <text {...HARBOURS.ternateMore}>…</text>
      <text {...HARBOURS.tidoreMore}>…</text>
    </g>
  );
}
