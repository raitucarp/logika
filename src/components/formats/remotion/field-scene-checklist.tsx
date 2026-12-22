"use client";

import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inverse-math-text";
import { addSlips, multiplySlips } from "@/components/formats/labs/field-proof";
import {
  ASSOCIATIVE_SUM,
  DISTANCE_LEFT,
  DISTANCE_RIGHT,
  SECOND_SLIP_INVERSE,
  INVERSE_SUM,
  FIRST_SLIP,
  SECOND_SLIP,
  THIRD_SLIP,
  writeSlip,
} from "@/components/assembly3d/sculpt-sandeq-example";
import { FIELD_VIEW, HUE, Line, Mark } from "./field-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { RenderResultLineInput } from "./field-scene-checklist-types";
import * as Drawing from "@/components/ui/Drawing";

const LIST_X = 44;
const RIGHT_X = 440;
const ROW_Y = (row: number) => 66 + row * 32;

const CHECKLIST_SCENE = {
  lawBox: { x: LIST_X - 2, width: 22, height: 22, rx: 5, fill: "none", stroke: HUE.muted, strokeWidth: "1.5" },
  lawMark: { x: LIST_X + 9, isMet: true, size: 22 },
  lawText: { x: LIST_X + 32, size: 15, anchor: "start" },
  resultLine: { x: RIGHT_X, size: 16, anchor: "start" },
  listPaper: {
    x: LIST_X - 22,
    y: 20,
    width: 360,
    height: 300,
    rx: 14,
    fill: HUE.sand,
    opacity: "0.1",
    stroke: HUE.sand,
    strokeOpacity: "0.4",
  },
  listTitle: { x: LIST_X, y: 44, color: HUE.gold, size: 17, anchor: "start" },
  slipsText: { x: RIGHT_X, y: 46, color: HUE.sea, size: 17, anchor: "start" },
  provedText: { x: RIGHT_X, y: 294, color: HUE.ok, size: 16, anchor: "start" },
} as const;

/**
 * Babak 1: the eight checks of a commutative ring, for ℤ. Indah's list stands on the left; on the right the
 * notes of Juragan Haris i = [0, 2], j = [4, 6], k = [7, 2] run through the three laws the source proves
 * (i + (j + k) = (i + j) + k = [11, 10]; j + [6, 4] = [10, 10] = 0; i × (j + k) = i × j + i × k = [16, 22]), then the eight boxes are ticked
 * because each law is proved for every member, not only for these three.
 */
export function ChecklistScene({ frame, labels }: ActionProps) {
  const secondPlusThird = addSlips(SECOND_SLIP, THIRD_SLIP);
  const firstPlusSecond = addSlips(FIRST_SLIP, SECOND_SLIP);
  const rows = [
    {
      y: 92,
      text: fill(labels.assocLeft ?? "", {
        i: writeSlip(FIRST_SLIP),
        jk: writeSlip(secondPlusThird),
        res: writeSlip(ASSOCIATIVE_SUM),
      }),
      at: 12,
    },
    {
      y: 120,
      text: fill(labels.assocRight ?? "", {
        ij: writeSlip(firstPlusSecond),
        k: writeSlip(THIRD_SLIP),
        res: writeSlip(ASSOCIATIVE_SUM),
      }),
      at: 20,
    },
    {
      y: 166,
      text: fill(labels.invRow ?? "", {
        j: writeSlip(SECOND_SLIP),
        n: writeSlip(SECOND_SLIP_INVERSE),
        s: writeSlip(INVERSE_SUM),
      }),
      at: 32,
    },
    {
      y: 212,
      text: fill(labels.distLeft ?? "", {
        i: writeSlip(FIRST_SLIP),
        jk: writeSlip(secondPlusThird),
        res: writeSlip(DISTANCE_LEFT),
      }),
      at: 44,
    },
    {
      y: 240,
      text: fill(labels.distRight ?? "", {
        ij: writeSlip(multiplySlips(FIRST_SLIP, SECOND_SLIP)),
        ik: writeSlip(multiplySlips(FIRST_SLIP, THIRD_SLIP)),
        res: writeSlip(DISTANCE_RIGHT),
      }),
      at: 52,
    },
  ];
  const renderLawBox = (index: number) => {
    const lawBoxY = ROW_Y(index) - 2;
    const lawMark = { y: ROW_Y(index) + 9, show: grow(frame, 64 + index * 4, 70 + index * 4) };
    const lawText = { y: ROW_Y(index) + 15, text: labels[`l${index + 1}`] ?? "" } as const;
    return (
      <Drawing.Group key={index}>
        <Drawing.Rectangle {...CHECKLIST_SCENE.lawBox} y={lawBoxY} />
        <Mark {...CHECKLIST_SCENE.lawMark} {...lawMark} />
        <Line {...CHECKLIST_SCENE.lawText} {...lawText} />
      </Drawing.Group>
    );
  };
  const lawBoxes = map(range(8), renderLawBox);
  const renderResultLine = ({ y, text, at }: RenderResultLineInput) => {
    const resultLineOpacity = grow(frame, at, at + 8);
    return <Line key={y} {...CHECKLIST_SCENE.resultLine} y={y} text={text} opacity={resultLineOpacity} />;
  };
  const resultLines = map(rows, renderResultLine);
  const listGroupOpacity = grow(frame, 0, 8);
  const listTitleText = labels.listTitle ?? "";
  const slipsText = {
    text: fill(labels.slipsLine ?? "", {
      i: writeSlip(FIRST_SLIP),
      j: writeSlip(SECOND_SLIP),
      k: writeSlip(THIRD_SLIP),
    }),
    opacity: grow(frame, 2, 10),
  } as const;
  const provedText = { text: labels.provedStamp ?? "", opacity: grow(frame, 96, 106) } as const;
  return (
    <Drawing.Canvas viewBox={FIELD_VIEW} style={FULL_SIZE}>
      <Drawing.Group opacity={listGroupOpacity}>
        <Drawing.Rectangle {...CHECKLIST_SCENE.listPaper} />
        <Line {...CHECKLIST_SCENE.listTitle} text={listTitleText} />
        {lawBoxes}
      </Drawing.Group>
      <Line {...CHECKLIST_SCENE.slipsText} {...slipsText} />
      {resultLines}
      <Line {...CHECKLIST_SCENE.provedText} {...provedText} />
    </Drawing.Canvas>
  );
}
