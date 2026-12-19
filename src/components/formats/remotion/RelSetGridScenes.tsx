"use client";

import React from "react";
import { match } from "ts-pattern";
import { FULL_SIZE, type ActProps } from "./stage-kit";
import { CORAL, TEAL, GOLD, CELL_W, X0, parseList, type CellLook, PairMatrix } from "./RelSetGridScenes-parts";

const TAG = {
  tagPlate: { x: "0", y: "-26", width: "236", height: "44", rx: "16", fill: "rgba(15,23,42,0.75)", strokeWidth: "2" },
  tagText: { x: "118", y: "3", textAnchor: "middle", fontSize: "17", fontWeight: "bold" },
} as const;

function Tag({ text, color, y = 160 }: { readonly text: string | undefined; readonly color: string; readonly y?: number }) {
  const tagTransform = `translate(${X0 + 4 * CELL_W + 56}, ${y})`;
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
const dyed = (color: string, alphaHex: string): CellLook => ({ fill: `${color}${alphaHex}`, stroke: color, opacity: 1 });

const REL_SET_MATRIX_SCENE = {
  idTag: { color: GOLD, y: 190 },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  gridTag: { color: TEAL, y: 110 },
} as const;

/** Babak 2: the pairs of A² appear cell by cell, then the diagonal lights up as the identity relation. */
export function RelSetMatrixScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const n = setA.length;
  const shown = Math.floor((frame - 6) / 4);
  const isDiagonalDyed = frame > 74;
  const look = (i: number, j: number): CellLook =>
    match({ isPending: i * n + j > shown, isDyed: isDiagonalDyed && i === j })
      .with({ isPending: true }, () => ({ ...idle, opacity: 0.12 }))
      .with({ isDyed: true }, () => dyed(GOLD, "55"))
      .otherwise(() => idle);
  const diagonalTag = isDiagonalDyed ? <Tag text={t.idLabel} {...REL_SET_MATRIX_SCENE.idTag} /> : null;
  const matrixCorner = t.cornerLabel ?? "";
  return (
    <svg {...REL_SET_MATRIX_SCENE.canvas}>
      <PairMatrix setA={setA} corner={matrixCorner} look={look} />
      <Tag text={t.gridTag} {...REL_SET_MATRIX_SCENE.gridTag} />
      {diagonalTag}
    </svg>
  );
}

type Phase = "less" | "greater" | "leq" | "geq";

const REL_SET_REGION_SCENE = {
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  regionTag: { y: 150 },
} as const;

/** Babak 3: above the diagonal is L (<), below is G (>), and adding the diagonal gives K (≤) and H (≥). */
export function RelSetRegionScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const phases: Phase[] = ["less", "greater", "leq", "geq"];
  const phase = phases[Math.min(3, Math.floor(frame / 27.5))];
  const view = match(phase)
    .with("less", () => ({ test: (i: number, j: number) => i < j, color: CORAL, label: t.lessLabel }))
    .with("greater", () => ({ test: (i: number, j: number) => i > j, color: TEAL, label: t.greaterLabel }))
    .with("leq", () => ({ test: (i: number, j: number) => i <= j, color: CORAL, label: t.leqLabel }))
    .with("geq", () => ({ test: (i: number, j: number) => i >= j, color: TEAL, label: t.geqLabel }))
    .exhaustive();
  const look = (i: number, j: number): CellLook =>
    match({ isInRegion: view.test(i, j), isDiagonal: i === j })
      .with({ isInRegion: false }, () => ({ ...idle, opacity: 0.45 }))
      .with({ isDiagonal: true }, () => dyed(GOLD, "66"))
      .otherwise(() => dyed(view.color, "70"));
  const matrixCorner = t.cornerLabel ?? "";
  return (
    <svg {...REL_SET_REGION_SCENE.canvas}>
      <PairMatrix setA={setA} corner={matrixCorner} look={look} />
      <Tag text={view.label} color={view.color} {...REL_SET_REGION_SCENE.regionTag} />
    </svg>
  );
}
