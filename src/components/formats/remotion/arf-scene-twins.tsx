"use client";

import React from "react";
import { join, map, round } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { ARF_VIEW, Card, HUE, Line, MUSI, RaftSvg, River } from "./arf-scene-kit";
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
  return (
    <svg viewBox={ARF_VIEW} style={FULL_SIZE}>
      <River y={DECK + 14} frame={frame} />
      <Line x={ULU_X} y={28} text={t.uluName ?? ""} size={18} color={MUSI.ulu} opacity={grow(frame, 0, 10)} />
      <Line x={ILIR_X} y={28} text={t.ilirName ?? ""} size={18} color={MUSI.ilir} opacity={grow(frame, 0, 10)} />
      <Line x={ULU_X} y={56} text={t.uluRule ?? ""} size={15} color={HUE.muted} opacity={grow(frame, 4, 14)} />
      <Line x={ILIR_X} y={56} text={t.ilirRule ?? ""} size={15} color={HUE.muted} opacity={grow(frame, 4, 14)} />
      <Card x={ULU_X} y={92} w={300} text={pairSet("kuratowski")} color={HUE.gold} opacity={sets} />
      <Card x={ILIR_X} y={92} w={300} text={pairSet("swapped")} color={HUE.gold} opacity={sets} />
      <Line x={440} y={100} text="≠" size={38} color={HUE.out} opacity={differ} />
      <Line x={440} y={132} text={t.differLine ?? ""} size={15} color={HUE.out} opacity={differ} />
      <Line x={440} y={170} text={t.aliasLine ?? ""} size={15} color={HUE.gold} opacity={alias} />
      <Card x={ULU_X} y={150} w={150} text={t.sumLine ?? ""} border={MUSI.ulu} opacity={sum} />
      <Card x={ILIR_X} y={150} w={150} text={t.sumLine ?? ""} border={MUSI.ilir} opacity={sum} />
      <RaftSvg x={ULU_X} y={deck} who="ulu" glow={level} />
      <RaftSvg x={ILIR_X} y={deck} who="ilir" glow={level} />
      <g opacity={round(level, 2)}>
        <line x1={ULU_X - 100} y1={deck - 4} x2={ILIR_X + 100} y2={deck - 4} stroke={HUE.gold} strokeWidth="3" strokeDasharray="10 7" />
        <Line x={440} y={deck - 14} text={t.sameLevel ?? ""} size={16} color={HUE.gold} />
      </g>
    </svg>
  );
}
