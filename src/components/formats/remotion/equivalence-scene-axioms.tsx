"use client";

import React from "react";
import { map, split, take } from "lodash-es";
import { MiniGraph } from "./prop-scene-graph";
import { TONE_HEX, grow, type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderAxiomRowInput {
  at: number;
  tone: SceneTone;
  label?: string;
}

export const EQUIVALENCE_VIEW = "0 0 880 330";

const arrow = (x: string, y: string, progress: number, tone?: SceneTone): SceneArrow => ({ x, y, progress, tone });

const AXIOMS_SCENE = {
  check: { d: "M21 -3 L26 3 L35 -9", stroke: "#0d1520", strokeWidth: "3", fill: "none", strokeLinecap: "round" },
  rowBox: { x: 0, y: -26, width: 340, height: 46, rx: 14, fill: "rgba(15,23,42,0.75)" },
  checkCircle: { cx: 28, cy: -3, r: 12, strokeWidth: "2" },
  rowText: { x: 54, y: 4, fill: "#F6F0E4", fontSize: "18", fontWeight: "bold" },
  graph: { uniqueIdentifier: "eqv-axioms", x: 60, y: 34, width: 300 },
  stamp: { transform: "translate(640, 290)" },
  stampPlate: {
    x: -150,
    y: -22,
    width: 300,
    height: 40,
    rx: 20,
    fill: "rgba(15,23,42,0.9)",
    stroke: TONE_HEX.gold,
    strokeWidth: "2.5",
  },
  stampText: { y: 6, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "20", fontWeight: "bold" },
} as const;

/** Babak 1: two kin clues grow loops (reflexive), return links (symmetric) and a shortcut (transitive). */
export function AxiomsScene({ frame, labels }: ActionProps) {
  const [first, second, third] = take(split(labels.axiomHouses ?? labels.houses ?? "", ","), 3);
  const ids = [first, second, third];
  const createLoop = (house: string, index: number) =>
    arrow(house, house, grow(frame, 8 + index * 7, 22 + index * 7), "teal");
  const loops = map(ids, createLoop);
  const returns = [
    arrow(second, first, grow(frame, 36, 50), "gold"),
    arrow(third, second, grow(frame, 44, 58), "gold"),
  ];
  const shortcuts = [
    arrow(first, third, grow(frame, 60, 74), "coral"),
    arrow(third, first, grow(frame, 68, 82), "coral"),
  ];
  const rows: { label?: string; at: number; tone: SceneTone }[] = [
    { label: labels.reflexiveRow, at: 34, tone: "teal" },
    { label: labels.symmetricRow, at: 58, tone: "gold" },
    { label: labels.transitiveRow, at: 82, tone: "coral" },
  ];
  const renderAxiomRow = ({ at, tone, label }: RenderAxiomRowInput, index: number) => {
    const on = grow(frame, at - 4, at + 6);
    const boxStrokeWidth = on > 0.5 ? 2.5 : 1;
    const checkFill = on > 0.5 ? TONE_HEX[tone] : "none";
    const checkMark = on > 0.5 ? <Drawing.Path {...AXIOMS_SCENE.check} /> : null;
    const row = { transform: `translate(470, ${70 + index * 66})`, opacity: 0.35 + on * 0.65 };
    const rowKey = label ?? index;
    return (
      <Drawing.Group key={rowKey} {...row}>
        <Drawing.Rectangle {...AXIOMS_SCENE.rowBox} stroke={TONE_HEX[tone]} strokeWidth={boxStrokeWidth} />
        <Drawing.Circle {...AXIOMS_SCENE.checkCircle} fill={checkFill} stroke={TONE_HEX[tone]} />
        {checkMark}
        <Drawing.Text {...AXIOMS_SCENE.rowText}>{label}</Drawing.Text>
      </Drawing.Group>
    );
  };

  const axiomRows = map(rows, renderAxiomRow);
  const graphArrows = [arrow(first, second, 1), arrow(second, third, 1), ...loops, ...returns, ...shortcuts] as const;
  const stampOpacity = grow(frame, 86, 98);
  return (
    <Drawing.Canvas viewBox={EQUIVALENCE_VIEW} style={FULL_SIZE}>
      <MiniGraph {...AXIOMS_SCENE.graph} ids={ids} arrows={graphArrows} title={labels.cluesTitle} />
      {axiomRows}
      <Drawing.Group opacity={stampOpacity} {...AXIOMS_SCENE.stamp}>
        <Drawing.Rectangle {...AXIOMS_SCENE.stampPlate} />
        <Drawing.Text {...AXIOMS_SCENE.stampText}>{labels.equivalenceStamp}</Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
