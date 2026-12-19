"use client";

import React from "react";
import { includes, map } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import { type OvalMapProps, spots, SIDE, type Spot, OvalDot } from "./fnb-scene-kit-parts";

interface GrowingArrowProps {
  readonly uid: string;
  readonly from: Spot;
  readonly to: Spot;
  readonly r: number;
  readonly p: number;
  readonly tone: SceneTone;
}

const GROWING_ARROW_ARROW_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

/** An arrow growing from an argument to its value; its head appears once it has arrived. */
function GrowingArrow({ uid, from, to, r, p, tone }: GrowingArrowProps) {
  const startX = from.x + r + 2;
  const endX = to.x - r - 6;
  const arrowWidth = tone === "base" ? 2.5 : 3.5;
  const arrowOpacity = p > 0 ? 1 : 0;
  const arrowHead = p > 0.96 ? `url(#${uid}-${tone})` : undefined;
  const arrowLine = {
    d: `M${startX} ${from.y} Q${(startX + endX) / 2} ${(from.y + to.y) / 2 - 18} ${endX} ${to.y}`,
    strokeDashoffset: 1 - p,
  };
  return (
    <path
      {...arrowLine}
      {...GROWING_ARROW_ARROW_LINE}
      stroke={TONE_HEX[tone]}
      strokeWidth={arrowWidth}
      opacity={arrowOpacity}
      markerEnd={arrowHead}
    />
  );
}

const OVAL_MAP = {
  oval: { fill: "rgba(19,32,46,0.55)", stroke: "rgba(246,240,228,0.35)", strokeWidth: "2" },
  ovalText: { textAnchor: "middle", fill: "rgba(246,240,228,0.75)", fontSize: "14" },
} as const;

/** Two ovals (daerah asal, daerah kawan) with arrows growing from argument to value, for the animation scenes. */
export function OvalMap({
  uid,
  x,
  y,
  width,
  height,
  left,
  right,
  arrows,
  leftLabel,
  rightLabel,
  lit = [],
  litP = 0,
  ringed = [],
  ringP = 0,
  leftNames = [],
  rightNames = [],
}: OvalMapProps) {
  const cy = y + height / 2;
  const [lx, rx] = [x + width * 0.24, x + width * 0.76];
  const [ovalRx, ovalRy] = [width * 0.17, height * 0.46];
  const at = spots(left, lx, cy, height * 0.66);
  const to = spots(right, rx, cy, height * 0.7);
  const r = right.length > 5 ? 11 : 14;
  const tones: SceneTone[] = ["base", "gold", "teal", "coral"];
  const arrowHeads = map(tones, (tone) => {
    const arrowheadId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const ovals = map([lx, rx], (cx, i) => {
    const ovalLabel = i === 0 ? leftLabel : rightLabel;
    const ovalTextY = y - 4;
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={cy} rx={ovalRx} ry={ovalRy} {...OVAL_MAP.oval} />
        <text x={cx} y={ovalTextY} {...OVAL_MAP.ovalText}>
          {ovalLabel}
        </text>
      </g>
    );
  });
  const mapArrows = map(arrows, (a) => {
    const p = at[a.from];
    const q = to[a.to];
    if (!p || !q) return null;
    const tone = a.tone ?? "base";
    const arrowKey = `${a.from}>${a.to}`;
    return <GrowingArrow key={arrowKey} uid={uid} from={p} to={q} r={r} p={a.p} tone={tone} />;
  });
  const leftDots = map(left, (id, i) => (
    <OvalDot key={id} id={id} spot={at[id]} r={r} side={SIDE.argument} name={leftNames[i]} isRinged={includes(ringed, id)} ringP={ringP} />
  ));
  const rightDots = map(right, (id, i) => (
    <OvalDot key={id} id={id} spot={to[id]} r={r} side={SIDE.value} name={rightNames[i]} isLit={includes(lit, id)} litP={litP} />
  ));
  return (
    <g>
      <defs>{arrowHeads}</defs>
      {ovals}
      {mapArrows}
      {leftDots}
      {rightDots}
    </g>
  );
}
