"use client";

import React from "react";
import { map, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CUT_VIEW, HUE, PostSvg, postY, type PostSpec } from "./cut-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const ROOT2 = Math.SQRT2;
const POST: Omit<PostSpec, "level" | "x"> = { yLo: 280, yHi: 70, lo: 0, hi: 3, d: 2, every: 2 };
const NEG: Omit<PostSpec, "level" | "x"> = { yLo: 280, yHi: 70, lo: -3, hi: 0, d: 2, every: 2 };
/** The three posts of the sum and the mirrored post of the negative. */
const XS = { a: 110, b: 280, s: 470, n: 740 };

const DOT = {
  markDot: { r: 6, stroke: HUE.night, strokeWidth: 1.5 },
  markText: { fontSize: 15, fontWeight: "bold" },
} as const;

/** A marked fraction on a post: a dot and its value to the right. */
function Dot({
  x,
  y,
  text,
  tone,
  opacity,
}: {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly tone: string;
  readonly opacity: number;
}) {
  const markOpacity = round(opacity, 2);
  const markText = { x: x + 14, y: y + 5 };
  return (
    <g opacity={markOpacity}>
      <circle cx={x} cy={y} {...DOT.markDot} fill={tone} />
      <text {...markText} {...DOT.markText} fill={tone}>
        {text}
      </text>
    </g>
  );
}

const OPS_SCENE = {
  nameText: { y: 40, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: HUE.ink },
  sumText: { x: XS.b + 95, y: 315, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.gold },
  mirrorName: { x: XS.n, y: 40, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: HUE.ink },
  mirrorText: { x: XS.n, y: 315, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.coral },
} as const;

/**
 * Babak 3: α = √2 and β = 1 on two posts; a submerged mark of each, 7/5 and 9/10, add to 23/10, a submerged mark
 * of α + β = 1 + √2. Then the post seen in the lake's mirror: −α = {p − q : p < 0, q ∉ α}, with −1/2 − 3/2 = −2.
 */
export function OpsScene({ frame, t }: ActProps) {
  const rise = grow(frame, 2, 22);
  const sum = grow(frame, 30, 44);
  const neg = grow(frame, 58, 70);
  const y = (v: number) => postY({ ...POST, x: 0, level: null }, v);
  const ny = (v: number) => postY({ ...NEG, x: 0, level: null }, v);
  const posts = map(
    [
      { x: XS.a, level: ROOT2 * rise, name: t.alphaName },
      { x: XS.b, level: rise, name: t.betaName },
      { x: XS.s, level: (1 + ROOT2) * sum, name: t.sumName },
    ],
    ({ level, x, name }) => {
      const waterLevel = level > 0 ? level : null;
      return (
        <g key={x}>
          <PostSvg {...POST} x={x} level={waterLevel} />
          <text x={x} {...OPS_SCENE.nameText}>
            {name}
          </text>
        </g>
      );
    },
  );
  const alphaMark = { y: y(1.4), opacity: grow(frame, 20, 26) };
  const betaMark = { y: y(0.9), opacity: grow(frame, 24, 30) };
  const sumMarkY = y(2.3);
  const sumTextOpacity = round(sum, 2);
  const mirrorGroupOpacity = round(neg, 2);
  const mirrorMark = { y: ny(-2), opacity: grow(frame, 76, 84) };
  const mirrorTextOpacity = round(grow(frame, 80, 90), 2);
  return (
    <svg viewBox={CUT_VIEW} style={FULL_SIZE}>
      {posts}
      <Dot x={XS.a} {...alphaMark} text={t.pMark} tone={HUE.gold} />
      <Dot x={XS.b} {...betaMark} text={t.qMark} tone={HUE.gold} />
      <Dot x={XS.s} y={sumMarkY} text={t.tMark} tone={HUE.gold} opacity={sum} />
      <text {...OPS_SCENE.sumText} opacity={sumTextOpacity}>
        {t.sumLine}
      </text>
      <g opacity={mirrorGroupOpacity}>
        <PostSvg {...NEG} x={XS.n} level={-ROOT2} />
        <text {...OPS_SCENE.mirrorName}>{t.negName}</text>
        <Dot x={XS.n} {...mirrorMark} text={t.negMark} tone={HUE.coral} />
        <text {...OPS_SCENE.mirrorText} opacity={mirrorTextOpacity}>
          {t.negLine}
        </text>
      </g>
    </svg>
  );
}
