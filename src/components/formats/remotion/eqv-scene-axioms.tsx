"use client";

import React from "react";
import { map, split, take } from "lodash-es";
import { MiniGraph } from "./prop-scene-graph";
import { TONE_HEX, grow, type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

export const EQV_VIEW = "0 0 880 330";

const arrow = (x: string, y: string, p: number, tone?: SceneTone): SceneArrow => ({ x, y, p, tone });

const AXIOMS_SCENE = {
  check: { d: "M21 -3 L26 3 L35 -9", stroke: "#0d1520", strokeWidth: "3", fill: "none", strokeLinecap: "round" },
  rowBox: { x: 0, y: -26, width: 340, height: 46, rx: 14, fill: "rgba(15,23,42,0.75)" },
  checkCircle: { cx: 28, cy: -3, r: 12, strokeWidth: "2" },
  rowText: { x: 54, y: 4, fill: "#F6F0E4", fontSize: "18", fontWeight: "bold" },
  graph: { uid: "eqv-axioms", x: 60, y: 34, width: 300 },
  stamp: { transform: "translate(640, 290)" },
  stampPlate: { x: -150, y: -22, width: 300, height: 40, rx: 20, fill: "rgba(15,23,42,0.9)", stroke: TONE_HEX.gold, strokeWidth: "2.5" },
  stampText: { y: 6, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "20", fontWeight: "bold" },
} as const;

/** Babak 1: two kin clues grow loops (reflexive), return links (symmetric) and a shortcut (transitive). */
export function AxiomsScene({ frame, t }: ActProps) {
  const [a, b, c] = take(split(t.axiomHouses ?? t.houses ?? "", ","), 3);
  const ids = [a, b, c];
  const loops = map(ids, (s, i) => arrow(s, s, grow(frame, 8 + i * 7, 22 + i * 7), "teal"));
  const returns = [arrow(b, a, grow(frame, 36, 50), "gold"), arrow(c, b, grow(frame, 44, 58), "gold")];
  const shortcuts = [arrow(a, c, grow(frame, 60, 74), "coral"), arrow(c, a, grow(frame, 68, 82), "coral")];
  const rows: { label?: string; at: number; tone: SceneTone }[] = [
    { label: t.reflexiveRow, at: 34, tone: "teal" },
    { label: t.symmetricRow, at: 58, tone: "gold" },
    { label: t.transitiveRow, at: 82, tone: "coral" },
  ];

  const axiomRows = map(rows, ({ at, tone, label }, i) => {
    const on = grow(frame, at - 4, at + 6);
    const boxStrokeWidth = on > 0.5 ? 2.5 : 1;
    const checkFill = on > 0.5 ? TONE_HEX[tone] : "none";
    const checkMark = on > 0.5 ? <path {...AXIOMS_SCENE.check} /> : null;
    const row = { transform: `translate(470, ${70 + i * 66})`, opacity: 0.35 + on * 0.65 };
    return (
      <g key={label ?? i} {...row}>
        <rect {...AXIOMS_SCENE.rowBox} stroke={TONE_HEX[tone]} strokeWidth={boxStrokeWidth} />
        <circle {...AXIOMS_SCENE.checkCircle} fill={checkFill} stroke={TONE_HEX[tone]} />
        {checkMark}
        <text {...AXIOMS_SCENE.rowText}>{label}</text>
      </g>
    );
  });
  const graphArrows = [arrow(a, b, 1), arrow(b, c, 1), ...loops, ...returns, ...shortcuts] as const;
  const stampOpacity = grow(frame, 86, 98);
  return (
    <svg viewBox={EQV_VIEW} style={FULL_SIZE}>
      <MiniGraph {...AXIOMS_SCENE.graph} ids={ids} arrows={graphArrows} title={t.cluesTitle} />
      {axiomRows}
      <g opacity={stampOpacity} {...AXIOMS_SCENE.stamp}>
        <rect {...AXIOMS_SCENE.stampPlate} />
        <text {...AXIOMS_SCENE.stampText}>{t.equivalenceStamp}</text>
      </g>
    </svg>
  );
}
