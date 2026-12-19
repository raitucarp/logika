"use client";

import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inv-math";
import { addSlips, mulSlips } from "@/components/formats/labs/fld-proof";
import {
  ASSOC_SUM,
  DIST_LEFT,
  DIST_RIGHT,
  INVERSE_OF_J,
  INVERSE_SUM,
  SLIP_I,
  SLIP_J,
  SLIP_K,
  writeSlip,
} from "@/components/assembly3d/sculpt-sandeq-example";
import { FLD_VIEW, HUE, Line, Mark } from "./fld-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LIST_X = 44;
const RIGHT_X = 440;
const ROW_Y = (r: number) => 66 + r * 32;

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
export function ChecklistScene({ frame, t }: ActProps) {
  const jk = addSlips(SLIP_J, SLIP_K);
  const ij = addSlips(SLIP_I, SLIP_J);
  const rows = [
    { y: 92, text: fill(t.assocLeft ?? "", { i: writeSlip(SLIP_I), jk: writeSlip(jk), res: writeSlip(ASSOC_SUM) }), at: 12 },
    { y: 120, text: fill(t.assocRight ?? "", { ij: writeSlip(ij), k: writeSlip(SLIP_K), res: writeSlip(ASSOC_SUM) }), at: 20 },
    { y: 166, text: fill(t.invRow ?? "", { j: writeSlip(SLIP_J), n: writeSlip(INVERSE_OF_J), s: writeSlip(INVERSE_SUM) }), at: 32 },
    { y: 212, text: fill(t.distLeft ?? "", { i: writeSlip(SLIP_I), jk: writeSlip(jk), res: writeSlip(DIST_LEFT) }), at: 44 },
    {
      y: 240,
      text: fill(t.distRight ?? "", {
        ij: writeSlip(mulSlips(SLIP_I, SLIP_J)),
        ik: writeSlip(mulSlips(SLIP_I, SLIP_K)),
        res: writeSlip(DIST_RIGHT),
      }),
      at: 52,
    },
  ];
  const lawBoxes = map(range(8), (r) => {
    const lawBoxY = ROW_Y(r) - 2;
    const lawMark = { y: ROW_Y(r) + 9, show: grow(frame, 64 + r * 4, 70 + r * 4) };
    const lawText = { y: ROW_Y(r) + 15, text: t[`l${r + 1}`] ?? "" } as const;
    return (
      <g key={r}>
        <rect {...CHECKLIST_SCENE.lawBox} y={lawBoxY} />
        <Mark {...CHECKLIST_SCENE.lawMark} {...lawMark} />
        <Line {...CHECKLIST_SCENE.lawText} {...lawText} />
      </g>
    );
  });
  const resultLines = map(rows, ({ y, text, at }) => {
    const resultLineOpacity = grow(frame, at, at + 8);
    return <Line key={y} {...CHECKLIST_SCENE.resultLine} y={y} text={text} opacity={resultLineOpacity} />;
  });
  const listGroupOpacity = grow(frame, 0, 8);
  const listTitleText = t.listTitle ?? "";
  const slipsText = {
    text: fill(t.slipsLine ?? "", { i: writeSlip(SLIP_I), j: writeSlip(SLIP_J), k: writeSlip(SLIP_K) }),
    opacity: grow(frame, 2, 10),
  } as const;
  const provedText = { text: t.provedStamp ?? "", opacity: grow(frame, 96, 106) } as const;
  return (
    <svg viewBox={FLD_VIEW} style={FULL_SIZE}>
      <g opacity={listGroupOpacity}>
        <rect {...CHECKLIST_SCENE.listPaper} />
        <Line {...CHECKLIST_SCENE.listTitle} text={listTitleText} />
        {lawBoxes}
      </g>
      <Line {...CHECKLIST_SCENE.slipsText} {...slipsText} />
      {resultLines}
      <Line {...CHECKLIST_SCENE.provedText} {...provedText} />
    </svg>
  );
}
