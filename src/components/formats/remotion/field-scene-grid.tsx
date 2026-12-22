"use client";

import React from "react";
import { includes, map, sortedLastIndex } from "lodash-es";
import type { FieldSystemId, FieldLawId } from "@/data/schema/ordered-fields-lab";
import { grow } from "./prop-scene-kit-parts";
import { LAW_ORDER } from "@/components/formats/labs/field-laws";
import { SYSTEMS } from "@/components/formats/labs/field-systems";
import { conclusionOf, inspectAll } from "@/components/formats/labs/field-verdict";
import { FIELD_VIEW, HUE, Line, Mark } from "./field-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { FieldConclusions } from "@/data/schema/ordered-fields-lab-beach";
import * as Drawing from "@/components/ui/Drawing";

interface RenderVerdictRowInput {
  marks: boolean[];
  id: FieldSystemId;
  conclusion: keyof FieldConclusions;
}

const ROWS: FieldSystemId[] = ["nat", "int", "rat", "even"];
/** Columns are grouped as on Indah's list: ring (8), order (3), inverse (1), completeness (1). */
const groupOf = (column: number) => sortedLastIndex([8, 11, 12], column);
const COLUMN_X = (column: number) => 140 + column * 36 + groupOf(column) * 10;
const COLUMN_HUE = (column: number) => [HUE.sand, HUE.sea, HUE.gold, HUE.wait][groupOf(column)];
const ROW_Y = (row: number) => 96 + row * 54;
const TAG_X = 660;
/** Colour of a conclusion: green for the ordered field, red where the ring checks already fail, gold between. */
const TAG_HUE: Record<string, string> = { orderedField: HUE.ok, notRing: HUE.bad };

const createVerdict = (id: FieldSystemId) => {
  const checks = inspectAll(SYSTEMS[id]);
  const isLawSatisfied = (law: FieldLawId) => !includes(["fail", "none"], checks[law].status);
  return {
    id,
    marks: map(LAW_ORDER, isLawSatisfied),
    conclusion: conclusionOf(checks, true).key,
  };
};

/** Each row's thirteen verdicts (proofs read out: a pass is a pass) and the checklist's conclusion. */
const VERDICTS = map(ROWS, createVerdict);

const GRID_SCENE = {
  lawHeading: { y: 52, size: 15 },
  systemName: { x: 92, color: HUE.ink, size: 18, anchor: "end" },
  verdictMark: { size: 22 },
  endText: { x: TAG_X, size: 16, anchor: "start" },
  whyText: { x: TAG_X, color: HUE.muted, size: 14, anchor: "start" },
  headRule: { x1: COLUMN_X(0) - 20, y1: 66, x2: COLUMN_X(12) + 20, y2: 66, stroke: HUE.faint, strokeWidth: "2" },
  noteText: { x: 440, y: 312, color: HUE.sand, size: 16 },
} as const;

/**
 * Babak 2: one witness is enough to fail. ℕ, ℤ, ℚ and the even integers go through all thirteen checks, column
 * by column: ℕ fails the additive inverse (1 + b ≥ 1), the even integers have no 1, ℤ fails the multiplicative
 * inverse (2 × b is even), and ℚ passes every check of an ordered field but fails completeness (the fractions
 * below √2 have no least upper bound in ℚ).
 */
export function GridScene({ frame, labels }: ActionProps) {
  const renderLawHeading = (_: FieldLawId, index: number) => {
    const lawHeadingText = labels[`c${index + 1}`] ?? "";
    return (
      <Line
        key={index}
        x={COLUMN_X(index)}
        {...GRID_SCENE.lawHeading}
        text={lawHeadingText}
        color={COLUMN_HUE(index)}
      />
    );
  };
  const lawHeadings = map(LAW_ORDER, renderLawHeading);
  const renderSystemName = (id: FieldSystemId, index: number) => {
    const systemName = { y: ROW_Y(index) + 6, text: labels[`sys_${id}`] ?? id };
    return <Line key={id} {...GRID_SCENE.systemName} {...systemName} />;
  };
  const systemNames = map(ROWS, renderSystemName);
  const renderVerdictRow = ({ marks, id, conclusion }: RenderVerdictRowInput, index: number) => {
    const renderVerdictMark = (isMet: boolean, otherIndex: number) => {
      const verdictMarkShow = grow(frame, 10 + otherIndex * 3.5 + index * 1.5, 15 + otherIndex * 3.5 + index * 1.5);
      return (
        <Mark
          key={otherIndex}
          x={COLUMN_X(otherIndex)}
          y={ROW_Y(index)}
          isMet={isMet}
          show={verdictMarkShow}
          {...GRID_SCENE.verdictMark}
        />
      );
    };
    const verdictMarks = map(marks, renderVerdictMark);
    const endText = {
      y: ROW_Y(index) - 2,
      text: labels[`end_${conclusion}`] ?? "",
      opacity: grow(frame, 62 + index * 4, 70 + index * 4),
    } as const;
    const whyText = {
      y: ROW_Y(index) + 18,
      text: labels[`why_${id}`] ?? "",
      opacity: grow(frame, 66 + index * 4, 74 + index * 4),
    } as const;
    const conclusionColor = TAG_HUE[conclusion] ?? HUE.gold;
    return (
      <Drawing.Group key={id}>
        {verdictMarks}
        <Line {...GRID_SCENE.endText} {...endText} color={conclusionColor} />
        <Line {...GRID_SCENE.whyText} {...whyText} />
      </Drawing.Group>
    );
  };
  const verdictRows = map(VERDICTS, renderVerdictRow);
  const headGroupOpacity = grow(frame, 0, 8);
  const noteText = { text: labels.gridNote ?? "", opacity: grow(frame, 88, 98) } as const;
  return (
    <Drawing.Canvas viewBox={FIELD_VIEW} style={FULL_SIZE}>
      <Drawing.Group opacity={headGroupOpacity}>
        {lawHeadings}
        {systemNames}
        <Drawing.Line {...GRID_SCENE.headRule} />
      </Drawing.Group>
      {verdictRows}
      <Line {...GRID_SCENE.noteText} {...noteText} />
    </Drawing.Canvas>
  );
}
