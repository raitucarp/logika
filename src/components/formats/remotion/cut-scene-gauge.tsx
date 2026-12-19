"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CUT_VIEW, HUE, PostSvg, postY, type PostSpec } from "./cut-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const ROOT2 = Math.SQRT2;
const MAIN: Omit<PostSpec, "level"> = { x: 210, yLo: 296, yHi: 56, lo: 0, hi: 2, d: 4, every: 2 };
const NEAR: Omit<PostSpec, "level"> = { x: 640, yLo: 286, yHi: 76, lo: 1.38, hi: 1.44, d: 100, every: 1, isUnreduced: true, side: 1 };
const NEARER: Omit<PostSpec, "level"> = { x: 640, yLo: 286, yHi: 76, lo: 1.41, hi: 1.418, d: 1000, every: 2, isUnreduced: true, side: 1 };

/** A round lens frame round the zoomed post. */
function Lens({ opacity }: { readonly opacity: number }) {
  return <circle cx={640} cy={181} r={128} fill="none" stroke={HUE.gold} strokeWidth={3} opacity={round(opacity, 2)} />;
}

/**
 * Babak 1: the water of Lake Limboto rises on Nenek Hadija's post and stops at √2. Every notch below the line is
 * submerged; zoomed in, a higher submerged notch always turns up (141/100, then 1414/1000): the cut has no top.
 */
export function GaugeScene({ frame, t }: ActProps) {
  const level = ROOT2 * grow(frame, 4, 44);
  const lens = grow(frame, 46, 54);
  const deeper = grow(frame, 80, 88);
  const wy = postY({ ...MAIN, level: null }, level);
  return (
    <svg viewBox={CUT_VIEW} style={FULL_SIZE}>
      <PostSvg {...MAIN} level={level} />
      <text x={MAIN.x + 84} y={wy + 5} fontSize={15} fontWeight="bold" fill={HUE.wet} opacity={grow(frame, 30, 40)}>{t.waterTag}</text>
      <text x={MAIN.x} y={26} textAnchor="middle" fontSize={16} fontWeight="bold" fill={HUE.ink} opacity={grow(frame, 36, 46)}>{t.cutTitle}</text>
      <g opacity={round(lens, 2)}>
        <line x1={MAIN.x + 20} y1={wy} x2={512} y2={181} stroke={HUE.gold} strokeWidth={1.5} strokeDasharray="5 4" />
        <Lens opacity={1} />
        <g opacity={round(1 - deeper, 2)}>
          <PostSvg {...NEAR} level={ROOT2} />
          <text x={640} y={322} textAnchor="middle" fontSize={15} fontWeight="bold" fill={HUE.gold}>{t.zoomLine1}</text>
        </g>
        <g opacity={round(deeper, 2)}>
          <PostSvg {...NEARER} level={ROOT2} />
          <text x={640} y={322} textAnchor="middle" fontSize={15} fontWeight="bold" fill={HUE.gold}>{t.zoomLine2}</text>
        </g>
      </g>
    </svg>
  );
}
