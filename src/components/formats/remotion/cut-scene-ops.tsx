"use client";

import React from "react";
import { map, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CUT_VIEW, HUE, PostSvg, postY, type PostSpec } from "./cut-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const ROOT2 = Math.SQRT2;
const POST: Omit<PostSpec, "level" | "x"> = { yLo: 280, yHi: 70, lo: 0, hi: 3, d: 2, every: 2 };
const NEG: Omit<PostSpec, "level" | "x"> = { yLo: 280, yHi: 70, lo: -3, hi: 0, d: 2, every: 2 };
/** The three posts of the sum and the mirrored post of the negative. */
const XS = { a: 110, b: 280, s: 470, n: 740 };

/** A marked fraction on a post: a dot and its value to the right. */
function Dot({ x, y, text, tone, opacity }: { readonly x: number; readonly y: number; readonly text: string; readonly tone: string; readonly opacity: number }) {
  return (
    <g opacity={round(opacity, 2)}>
      <circle cx={x} cy={y} r={6} fill={tone} stroke={HUE.night} strokeWidth={1.5} />
      <text x={x + 14} y={y + 5} fontSize={15} fontWeight="bold" fill={tone}>{text}</text>
    </g>
  );
}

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
          <text x={x} y={40} textAnchor="middle" fontSize={16} fontWeight="bold" fill={HUE.ink}>{name}</text>
        </g>
      );
    }
  );
  return (
    <svg viewBox={CUT_VIEW} style={FULL_SIZE}>
      {posts}
      <Dot x={XS.a} y={y(1.4)} text={t.pMark} tone={HUE.gold} opacity={grow(frame, 20, 26)} />
      <Dot x={XS.b} y={y(0.9)} text={t.qMark} tone={HUE.gold} opacity={grow(frame, 24, 30)} />
      <Dot x={XS.s} y={y(2.3)} text={t.tMark} tone={HUE.gold} opacity={sum} />
      <text x={XS.b + 95} y={315} textAnchor="middle" fontSize={15} fontWeight="bold" fill={HUE.gold} opacity={round(sum, 2)}>{t.sumLine}</text>
      <g opacity={round(neg, 2)}>
        <PostSvg {...NEG} x={XS.n} level={-ROOT2} />
        <text x={XS.n} y={40} textAnchor="middle" fontSize={16} fontWeight="bold" fill={HUE.ink}>{t.negName}</text>
        <Dot x={XS.n} y={ny(-2)} text={t.negMark} tone={HUE.coral} opacity={grow(frame, 76, 84)} />
        <text x={XS.n} y={315} textAnchor="middle" fontSize={15} fontWeight="bold" fill={HUE.coral} opacity={round(grow(frame, 80, 90), 2)}>{t.negLine}</text>
      </g>
    </svg>
  );
}
