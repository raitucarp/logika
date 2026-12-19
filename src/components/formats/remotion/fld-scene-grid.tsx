"use client";

import React from "react";
import { includes, map, sortedLastIndex } from "lodash-es";
import type { FldSystemId } from "@/data/schema/ordered-fields-lab";
import { grow } from "./prop-scene-kit";
import { LAW_ORDER } from "@/components/formats/labs/fld-laws";
import { SYSTEMS } from "@/components/formats/labs/fld-systems";
import { conclusionOf, inspectAll } from "@/components/formats/labs/fld-verdict";
import { FLD_VIEW, HUE, Line, Mark } from "./fld-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const ROWS: FldSystemId[] = ["nat", "int", "rat", "even"];
/** Columns are grouped as on Indah's list: ring (8), order (3), inverse (1), completeness (1). */
const groupOf = (c: number) => sortedLastIndex([8, 11, 12], c);
const COL_X = (c: number) => 140 + c * 36 + groupOf(c) * 10;
const COL_HUE = (c: number) => [HUE.sand, HUE.sea, HUE.gold, HUE.wait][groupOf(c)];
const ROW_Y = (r: number) => 96 + r * 54;
const TAG_X = 660;
/** Colour of a conclusion: green for the ordered field, red where the ring checks already fail, gold between. */
const TAG_HUE: Record<string, string> = { orderedField: HUE.ok, notRing: HUE.bad };

/** Each row's thirteen verdicts (proofs read out: a pass is a pass) and the checklist's conclusion. */
const VERDICTS = map(ROWS, (id) => {
  const checks = inspectAll(SYSTEMS[id]);
  return {
    id,
    marks: map(LAW_ORDER, (law) => !includes(["fail", "none"], checks[law].status)),
    conclusion: conclusionOf(checks, true).key,
  };
});

/**
 * Babak 2: one witness is enough to fail. ℕ, ℤ, ℚ and the even integers go through all thirteen checks, column
 * by column: ℕ fails the additive inverse (1 + b ≥ 1), the even integers have no 1, ℤ fails the multiplicative
 * inverse (2 × b is even), and ℚ passes every check of an ordered field but fails completeness (the fractions
 * below √2 have no least upper bound in ℚ).
 */
export function GridScene({ frame, t }: ActProps) {
  const lawHeadings = map(LAW_ORDER, (_, c) => (
    <Line key={c} x={COL_X(c)} y={52} text={t[`c${c + 1}`] ?? ""} color={COL_HUE(c)} size={15} />
  ));
  const systemNames = map(ROWS, (id, r) => (
    <Line key={id} x={92} y={ROW_Y(r) + 6} text={t[`sys_${id}`] ?? id} color={HUE.ink} size={18} anchor="end" />
  ));
  const verdictRows = map(VERDICTS, ({ marks, id, conclusion }, r) => {
    const verdictMarks = map(marks, (isMet, c) => (
      <Mark key={c} x={COL_X(c)} y={ROW_Y(r)} isMet={isMet} show={grow(frame, 10 + c * 3.5 + r * 1.5, 15 + c * 3.5 + r * 1.5)} size={22} />
    ));
    return (
      <g key={id}>
        {verdictMarks}
        <Line x={TAG_X} y={ROW_Y(r) - 2} text={t[`end_${conclusion}`] ?? ""} color={TAG_HUE[conclusion] ?? HUE.gold} size={16} anchor="start" opacity={grow(frame, 62 + r * 4, 70 + r * 4)} />
        <Line x={TAG_X} y={ROW_Y(r) + 18} text={t[`why_${id}`] ?? ""} color={HUE.muted} size={14} anchor="start" opacity={grow(frame, 66 + r * 4, 74 + r * 4)} />
      </g>
    );
  });
  return (
    <svg viewBox={FLD_VIEW} style={FULL_SIZE}>
      <g opacity={grow(frame, 0, 8)}>
        {lawHeadings}
        {systemNames}
        <line x1={COL_X(0) - 20} y1={66} x2={COL_X(12) + 20} y2={66} stroke={HUE.faint} strokeWidth="2" />
      </g>
      {verdictRows}
      <Line x={440} y={312} text={t.gridNote ?? ""} color={HUE.sand} size={16} opacity={grow(frame, 88, 98)} />
    </svg>
  );
}
