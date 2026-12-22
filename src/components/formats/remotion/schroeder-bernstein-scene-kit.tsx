"use client";

import React from "react";
import { map, round, includes } from "lodash-es";
import { writeNumber } from "@/components/assembly3d/sculpt-korakora-example";
import type { StageLabels } from "./stage-kit";
import { HUE, TERNATE, TIDORE, ROW, slotX, MORE_X, BerthSvg } from "./schroeder-bernstein-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const BOAT_SVG = {
  booms: { stroke: HUE.muted, strokeWidth: "2" },
  hull: { stroke: HUE.sea, strokeWidth: "1.5" },
  boatText: { textAnchor: "middle", fill: HUE.sea, fontSize: "16", fontWeight: "bold" },
} as const;

interface BoatSvgProps {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly color: string;
  readonly opacity?: number;
}

/** A kora-kora seen from above with its outrigger booms, its number on its deck. */
export function BoatSvg({ x, y, label, color, opacity = 1 }: BoatSvgProps) {
  const boatOpacity = round(opacity, 2);
  const booms = { x1: x - 32, y1: y, x2: x + 32, y2: y };
  const hullPath = `M${x - 28} ${y} Q ${x} ${y - 16} ${x + 28} ${y} Q ${x} ${y + 16} ${x - 28} ${y} Z`;
  const boatTextY = y + 6;
  return (
    <Drawing.Group opacity={boatOpacity}>
      <Drawing.Line {...booms} {...BOAT_SVG.booms} />
      <Drawing.Path d={hullPath} fill={color} {...BOAT_SVG.hull} />
      <Drawing.Text x={x} y={boatTextY} {...BOAT_SVG.boatText}>
        {label}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const TAG_SVG_TAG_TEXT = { textAnchor: "middle", fontSize: "15", fontWeight: "bold" } as const;

interface TagSvgProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color: string;
  readonly opacity: number;
}

/** A small tag over or under a berth, e.g. "kosong". */
export function TagSvg({ x, y, text, color, opacity }: TagSvgProps) {
  const tagTextOpacity = round(opacity, 2);
  return (
    <Drawing.Text x={x} y={y} {...TAG_SVG_TAG_TEXT} fill={color} opacity={tagTextOpacity}>
      {text}
    </Drawing.Text>
  );
}

const HARBOURS = {
  ternateBerth: { y: ROW.ternate, isUp: true },
  tidoreBerth: { y: ROW.tidore, isUp: false },
  ternateName: { x: 24, y: ROW.ternate + 6, fill: HUE.ternate, fontSize: "17", fontWeight: "bold" },
  tidoreName: { x: 24, y: ROW.tidore + 6, fill: HUE.tidore, fontSize: "17", fontWeight: "bold" },
  ternateMore: {
    x: MORE_X,
    y: ROW.ternate + 6,
    textAnchor: "middle",
    fill: HUE.muted,
    fontSize: "20",
    fontWeight: "bold",
  },
  tidoreMore: {
    x: MORE_X,
    y: ROW.tidore + 6,
    textAnchor: "middle",
    fill: HUE.muted,
    fontSize: "20",
    fontWeight: "bold",
  },
} as const;

interface HarboursProps {
  readonly labels: StageLabels;
  readonly emptyTernate?: number[];
  readonly emptyTidore?: number[];
  readonly fade?: number;
}

/** Both harbour rows with their berth numbers and names, and the "…" past each row. */
export function Harbours({ labels, emptyTernate = [], emptyTidore = [], fade = 1 }: HarboursProps) {
  const renderTernateBerth = (berth: number, index: number) => {
    const berthFade = includes(emptyTernate, berth) ? fade : 0;
    const ternateBerthKey = `t${berth}`;
    return (
      <BerthSvg
        key={ternateBerthKey}
        x={slotX(index)}
        {...HARBOURS.ternateBerth}
        label={writeNumber(berth)}
        empty={berthFade}
      />
    );
  };
  const ternateBerths = map(TERNATE, renderTernateBerth);
  const renderTidoreBerth = (z: number, index: number) => {
    const berthFade = includes(emptyTidore, z) ? fade : 0;
    const tidoreBerthKey = `d${z}`;
    return (
      <BerthSvg
        key={tidoreBerthKey}
        x={slotX(index)}
        {...HARBOURS.tidoreBerth}
        label={writeNumber(z)}
        empty={berthFade}
      />
    );
  };
  const tidoreBerths = map(TIDORE, renderTidoreBerth);
  return (
    <Drawing.Group>
      <Drawing.Text {...HARBOURS.ternateName}>{labels.ternateRow}</Drawing.Text>
      <Drawing.Text {...HARBOURS.tidoreName}>{labels.tidoreRow}</Drawing.Text>
      {ternateBerths}
      {tidoreBerths}
      <Drawing.Text {...HARBOURS.ternateMore}>…</Drawing.Text>
      <Drawing.Text {...HARBOURS.tidoreMore}>…</Drawing.Text>
    </Drawing.Group>
  );
}
