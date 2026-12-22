"use client";

import React from "react";
import { match } from "ts-pattern";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { CORAL, TEAL, GOLD, CELL_WIDTH, X0, parseList, type CellLook, PairMatrix } from "./RelationSetGridScenes-parts";
import { constant } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

const TAG = {
  tagPlate: { x: "0", y: "-26", width: "236", height: "44", rx: "16", fill: "rgba(15,23,42,0.75)", strokeWidth: "2" },
  tagText: { x: "118", y: "3", textAnchor: "middle", fontSize: "17", fontWeight: "bold" },
} as const;

interface TagProps {
  readonly text: string | undefined;
  readonly color: string;
  readonly y?: number;
}

function Tag({ text, color, y = 160 }: TagProps) {
  const tagTransform = `translate(${X0 + 4 * CELL_WIDTH + 56}, ${y})`;
  return (
    <g transform={tagTransform}>
      <rect {...TAG.tagPlate} stroke={color} />
      <text {...TAG.tagText} fill={color}>
        {text}
      </text>
    </g>
  );
}

const idle: CellLook = { fill: "rgba(255,255,255,0.04)", stroke: "rgba(255,255,255,0.22)", opacity: 1 };

/** Fill with the colour at a two-digit hex alpha, e.g. `dyed(GOLD, "55")`. */
const dyed = (color: string, alphaHex: string): CellLook => ({
  fill: `${color}${alphaHex}`,
  stroke: color,
  opacity: 1,
});

const RELATION_SET_MATRIX_SCENE = {
  idTag: { color: GOLD, y: 190 },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  gridTag: { color: TEAL, y: 110 },
} as const;

const whenPending = () => ({ ...idle, opacity: 0.12 });
const whenDyed = () => dyed(GOLD, "55");

/** Babak 2: the pairs of A² appear cell by cell, then the diagonal lights up as the identity relation. */
export function RelationSetMatrixScene({ frame, labels }: ActionProps) {
  const baseSet = parseList(labels.setA);
  const length = baseSet.length;
  const shown = Math.floor((frame - 6) / 4);
  const isDiagonalDyed = frame > 74;
  const look = (index: number, innerIndex: number): CellLook =>
    match({ isPending: index * length + innerIndex > shown, isDyed: isDiagonalDyed && index === innerIndex })
      .with({ isPending: true }, whenPending)
      .with({ isDyed: true }, whenDyed)
      .otherwise(constant(idle));
  const diagonalTag = isDiagonalDyed ? <Tag text={labels.idLabel} {...RELATION_SET_MATRIX_SCENE.idTag} /> : null;
  const matrixCorner = labels.cornerLabel ?? "";
  return (
    <Drawing.Canvas {...RELATION_SET_MATRIX_SCENE.canvas}>
      <PairMatrix baseSet={baseSet} corner={matrixCorner} look={look} />
      <Tag text={labels.gridTag} {...RELATION_SET_MATRIX_SCENE.gridTag} />
      {diagonalTag}
    </Drawing.Canvas>
  );
}

type Phase = "less" | "greater" | "leq" | "geq";

const RELATION_SET_REGION_SCENE = {
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  regionTag: { y: 150 },
} as const;

const whenOutsideRegion = () => ({ ...idle, opacity: 0.45 });
const whenDiagonal = () => dyed(GOLD, "66");

/** Babak 3: above the diagonal is L (<), below is G (>), and adding the diagonal gives K (≤) and H (≥). */
export function RelationSetRegionScene({ frame, labels }: ActionProps) {
  const baseSet = parseList(labels.setA);
  const phases: Phase[] = ["less", "greater", "leq", "geq"];
  const phase = phases[Math.min(3, Math.floor(frame / 27.5))];
  const whenLess = () => ({
    test: (index: number, innerIndex: number) => index < innerIndex,
    color: CORAL,
    label: labels.lessLabel,
  });
  const whenGreater = () => ({
    test: (index: number, innerIndex: number) => index > innerIndex,
    color: TEAL,
    label: labels.greaterLabel,
  });
  const whenAtMost = () => ({
    test: (index: number, innerIndex: number) => index <= innerIndex,
    color: CORAL,
    label: labels.leqLabel,
  });
  const whenGeq = () => ({
    test: (index: number, innerIndex: number) => index >= innerIndex,
    color: TEAL,
    label: labels.geqLabel,
  });
  const view = match(phase)
    .with("less", whenLess)
    .with("greater", whenGreater)
    .with("leq", whenAtMost)
    .with("geq", whenGeq)
    .exhaustive();
  const look = (index: number, innerIndex: number): CellLook => {
    const otherwiseDyed = () => dyed(view.color, "70");
    return match({ isInRegion: view.test(index, innerIndex), isDiagonal: index === innerIndex })
      .with({ isInRegion: false }, whenOutsideRegion)
      .with({ isDiagonal: true }, whenDiagonal)
      .otherwise(otherwiseDyed);
  };
  const matrixCorner = labels.cornerLabel ?? "";
  return (
    <Drawing.Canvas {...RELATION_SET_REGION_SCENE.canvas}>
      <PairMatrix baseSet={baseSet} corner={matrixCorner} look={look} />
      <Tag text={view.label} color={view.color} {...RELATION_SET_REGION_SCENE.regionTag} />
    </Drawing.Canvas>
  );
}
