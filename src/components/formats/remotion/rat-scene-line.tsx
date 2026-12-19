"use client";

import React from "react";
import { filter, flatMap, map, range, round } from "lodash-es";
import { fill } from "@/components/formats/labs/inv-math";
import { grow } from "./prop-scene-kit-parts";
import { STRONG, LIGHT, writeNum, writePair, type KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";
import { HUE, Line, RAT_VIEW } from "./rat-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const A = 6;
const B = 4;
const CX = 440;
const CY = 168;
const SX = 36;
const SY = 34;
const RIM = CX + (A + 0.6) * SX;
const LEFT_RIM = CX - (A + 0.6) * SX;
const at = ({ a, b }: KerinciPair) => ({ x: CX + a * SX, y: CY - b * SY });
/** The class of p inside the window, ordered outward from the origin on both sides. */
const classOf = ({ a, b }: KerinciPair) =>
  filter(
    flatMap(range(1, A + 1), (k) => [
      { a: a * k, b: b * k },
      { a: -a * k, b: -b * k },
    ]),
    ({ a, b }) => Math.abs(a) <= A && Math.abs(b) <= B,
  );

const CLASS_LINE_CLASS_STROKE = { strokeWidth: "3", opacity: "0.6", strokeLinecap: "round" } as const;

/** The class as the line through the origin, both ways across the window, drawn in by `s`. */
function ClassLine({ p, color, s }: { readonly p: KerinciPair; readonly color: string; readonly s: number }) {
  if (s <= 0) return null;
  const k = Math.min((A + 0.5) / Math.max(1, Math.abs(p.a)), (B + 0.5) / Math.max(1, Math.abs(p.b)));
  const end = at({ a: p.a * k * s, b: p.b * k * s });
  const start = at({ a: -p.a * k * s, b: -p.b * k * s });
  const classStroke = { x1: round(start.x, 2), y1: round(start.y, 2), x2: round(end.x, 2), y2: round(end.y, 2) };
  return <line {...classStroke} stroke={color} {...CLASS_LINE_CLASS_STROKE} />;
}

const LINE_SCENE = {
  zeroPeg: { stroke: HUE.warn, strokeWidth: "2" },
  peg: { r: 3, fill: HUE.muted },
  lightDot: { r: 6.5, fill: HUE.teal },
  strongDot: { r: 7, fill: HUE.gold },
  strongText: { color: HUE.gold, size: 15 },
  zeroBand: { x: CX - (A + 0.5) * SX, y: CY - 12, width: (2 * A + 1) * SX, height: 24, rx: 8, fill: HUE.warn, opacity: "0.18" },
  axis: { x1: CX, y1: CY - (B + 0.5) * SY, x2: CX, y2: CY + (B + 0.5) * SY, stroke: HUE.muted, strokeWidth: "1.2" },
  axisText: { x: RIM, y: CY + 6, color: HUE.ink, size: 15, anchor: "start" },
  zeroText: { x: RIM, y: CY + 30, color: HUE.warn, size: 15, anchor: "start" },
  verticalText: { x: CX + 10, y: CY - (B + 0.5) * SY + 2, color: HUE.ink, size: 15, anchor: "start" },
  strongTag: { x: LEFT_RIM, y: 96, color: HUE.gold, size: 15, anchor: "end" },
  lightTag: { x: LEFT_RIM, y: 122, color: HUE.teal, size: 15, anchor: "end" },
} as const;

/**
 * Babak 2: a class is a line. On the pegboard of pairs (the row b = 0 forbidden), the members of [3, 2] light up
 * one by one, ⟨6, 4⟩ and the negative twins ⟨−3, −2⟩, ⟨−6, −4⟩ too, all on one line through the origin; then
 * the class [1, 2] lights its own line.
 */
export function LineScene({ frame, t }: ActProps) {
  const strong = classOf(STRONG);
  const light = classOf(LIGHT);
  const litStrong = (i: number) => grow(frame, 18 + i * 8, 24 + i * 8);
  const litLight = (i: number) => grow(frame, 66 + i * 5, 70 + i * 5);
  const gridMarks = flatMap(range(-B, B + 1), (b) =>
    map(range(-A, A + 1), (a) => {
      const { x, y } = at({ a, b });
      const zeroPegKey = `${a},${b}`;
      const zeroPegPath = `M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`;
      const pegKey = `${a},${b}`;
      return b === 0 ? (
        <path key={zeroPegKey} d={zeroPegPath} {...LINE_SCENE.zeroPeg} />
      ) : (
        <circle key={pegKey} cx={x} cy={y} {...LINE_SCENE.peg} />
      );
    }),
  );
  const lightDots = map(light, (p, i) => {
    const lightDotKey = `l${i}`;
    const lightDotOpacity = round(litLight(i), 2);
    return <circle key={lightDotKey} cx={at(p).x} cy={at(p).y} {...LINE_SCENE.lightDot} opacity={lightDotOpacity} />;
  });
  const strongDots = map(strong, (p, i) => {
    const s = litStrong(i);
    const { x, y } = at(p);
    const isRight = p.a > 0;
    const labelX = isRight ? x + 12 : x - 12;
    const labelAnchor = isRight ? "start" : "end";
    const strongGroupKey = `s${i}`;
    const strongGroupOpacity = round(s, 2);
    const strongTextY = y - 10;
    return (
      <g key={strongGroupKey} opacity={strongGroupOpacity}>
        <circle cx={x} cy={y} {...LINE_SCENE.strongDot} />
        <Line x={labelX} y={strongTextY} text={writePair(p)} {...LINE_SCENE.strongText} anchor={labelAnchor} />
      </g>
    );
  });
  const boardOpacity = grow(frame, 0, 10);
  const strongLineS = grow(frame, 40, 56);
  const lightLineS = grow(frame, 80, 96);
  const strongTagOpacity = grow(frame, 40, 50);
  const lightTagOpacity = grow(frame, 80, 90);
  return (
    <svg viewBox={RAT_VIEW} style={FULL_SIZE}>
      <g opacity={boardOpacity}>
        <rect {...LINE_SCENE.zeroBand} />
        <line {...LINE_SCENE.axis} />
        {gridMarks}
        <Line {...LINE_SCENE.axisText} text={t.axisA} />
        <Line {...LINE_SCENE.zeroText} text={t.zeroRow} />
        <Line {...LINE_SCENE.verticalText} text={t.axisB} />
      </g>
      <ClassLine p={STRONG} color={HUE.gold} s={strongLineS} />
      <ClassLine p={LIGHT} color={HUE.teal} s={lightLineS} />
      {lightDots}
      {strongDots}
      <Line
        {...LINE_SCENE.strongTag}
        text={fill(t.strongTag, { a: writeNum(STRONG.a), b: writeNum(STRONG.b) })}
        opacity={strongTagOpacity}
      />
      <Line {...LINE_SCENE.lightTag} text={fill(t.lightTag, { a: writeNum(LIGHT.a), b: writeNum(LIGHT.b) })} opacity={lightTagOpacity} />
    </svg>
  );
}
