"use client";

import React from "react";
import { join, map, round } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { Card, Line } from "./arf-scene-kit";
import { ARF_VIEW, HUE, MUSI, RaftSvg, River } from "./arf-scene-kit-parts";
import { encodePair, natN, type ArfNode } from "../labs/arf-sets";
import type { ArfPairDef } from "@/data/schema/arith-reflections-lab";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** A finite set of naturals written out in plain text, ∅ for the empty set. */
const plain = (node: ArfNode): string =>
  match(node)
    .with({ kind: "num" }, ({ num }) => (num.kind === "nat" ? String(num.n) : ""))
    .with({ kind: "pair" }, () => "")
    .with({ kind: "set" }, ({ members }) => (members.length === 0 ? "∅" : `{${join(map(members, plain), ", ")}}`))
    .exhaustive();

/** The first member of −1 = [0, 1]_∼ as each builder writes it, and the set it is: ⟨0, 1⟩ for Ulu, ‖0, 1‖ for Ilir. */
const pairSet = (def: ArfPairDef) =>
  `${def === "swapped" ? "‖0, 1‖" : "⟨0, 1⟩"} = ${plain({ kind: "set", members: encodePair(def, natN(0), natN(1)) })}`;

const ULU_X = 230;
const ILIR_X = 650;
const DECK = 252;
/** How far the deck goes down once −1 + 3 = 2 is loaded. */
const LOAD = 10;

const TWINS_SCENE = {
  river: { y: DECK + 14 },
  uluName: { x: ULU_X, y: 28, size: 18, color: MUSI.ulu },
  ilirName: { x: ILIR_X, y: 28, size: 18, color: MUSI.ilir },
  uluRule: { x: ULU_X, y: 56, size: 15, color: HUE.muted },
  ilirRule: { x: ILIR_X, y: 56, size: 15, color: HUE.muted },
  uluSet: { x: ULU_X, y: 92, w: 300, text: pairSet("kuratowski"), color: HUE.gold },
  ilirSet: { x: ILIR_X, y: 92, w: 300, text: pairSet("swapped"), color: HUE.gold },
  unequal: { x: 440, y: 100, text: "≠", size: 38, color: HUE.out },
  differText: { x: 440, y: 132, size: 15, color: HUE.out },
  aliasText: { x: 440, y: 170, size: 15, color: HUE.gold },
  uluSum: { x: ULU_X, y: 150, w: 150, border: MUSI.ulu },
  ilirSum: { x: ILIR_X, y: 150, w: 150, border: MUSI.ilir },
  uluRaft: { x: ULU_X, who: "ulu" },
  ilirRaft: { x: ILIR_X, who: "ilir" },
  levelLine: { x1: ULU_X - 100, x2: ILIR_X + 100, stroke: HUE.gold, strokeWidth: "3", strokeDasharray: "10 7" },
  levelText: { x: 440, size: 16, color: HUE.gold },
} as const;

/**
 * Babak 2: across the Musi, Tukang Ulu builds −1 from ordinary pairs ⟨0, 1⟩ = {{0}, {0, 1}} and Tukang Ilir from
 * mirrored pairs ‖0, 1‖ = {{1}, {0, 1}}; the two sets differ, and Ilir's −1 is the very set Ulu calls 1. Then the
 * same sum −1 + 3 = 2 goes onto both rafts, and they settle to the same waterline.
 */
export function TwinsScene({ frame, t }: ActProps) {
  const sets = grow(frame, 10, 22);
  const differ = grow(frame, 26, 36);
  const alias = grow(frame, 36, 46);
  const sum = grow(frame, 48, 58);
  const sink = grow(frame, 58, 78);
  const level = grow(frame, 74, 84);
  const deck = round(DECK + sink * LOAD + Math.sin(frame / 8) * 1.5, 2);
  const uluName = { text: t.uluName ?? "", opacity: grow(frame, 0, 10) } as const;
  const ilirName = { text: t.ilirName ?? "", opacity: grow(frame, 0, 10) } as const;
  const uluRule = { text: t.uluRule ?? "", opacity: grow(frame, 4, 14) } as const;
  const ilirRule = { text: t.ilirRule ?? "", opacity: grow(frame, 4, 14) } as const;
  const differTextText = t.differLine ?? "";
  const aliasTextText = t.aliasLine ?? "";
  const uluSumText = t.sumLine ?? "";
  const ilirSumText = t.sumLine ?? "";
  const levelMarkOpacity = round(level, 2);
  const levelLine = { y1: deck - 4, y2: deck - 4 };
  const levelText = { y: deck - 14, text: t.sameLevel ?? "" } as const;
  return (
    <svg viewBox={ARF_VIEW} style={FULL_SIZE}>
      <River {...TWINS_SCENE.river} frame={frame} />
      <Line {...TWINS_SCENE.uluName} {...uluName} />
      <Line {...TWINS_SCENE.ilirName} {...ilirName} />
      <Line {...TWINS_SCENE.uluRule} {...uluRule} />
      <Line {...TWINS_SCENE.ilirRule} {...ilirRule} />
      <Card {...TWINS_SCENE.uluSet} opacity={sets} />
      <Card {...TWINS_SCENE.ilirSet} opacity={sets} />
      <Line {...TWINS_SCENE.unequal} opacity={differ} />
      <Line {...TWINS_SCENE.differText} text={differTextText} opacity={differ} />
      <Line {...TWINS_SCENE.aliasText} text={aliasTextText} opacity={alias} />
      <Card {...TWINS_SCENE.uluSum} text={uluSumText} opacity={sum} />
      <Card {...TWINS_SCENE.ilirSum} text={ilirSumText} opacity={sum} />
      <RaftSvg {...TWINS_SCENE.uluRaft} y={deck} glow={level} />
      <RaftSvg {...TWINS_SCENE.ilirRaft} y={deck} glow={level} />
      <g opacity={levelMarkOpacity}>
        <line {...TWINS_SCENE.levelLine} {...levelLine} />
        <Line {...TWINS_SCENE.levelText} {...levelText} />
      </g>
    </svg>
  );
}
