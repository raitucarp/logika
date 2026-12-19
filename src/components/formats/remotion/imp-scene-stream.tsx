"use client";

import React from "react";
import { map, range } from "lodash-es";
import { SvgMathText } from "./StageHeader";
import { ActCaption, DRAWN_ACT_VIEW, type SceneActProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";

const STREAM = {
  title: { x: "430", y: "76", textAnchor: "middle", fill: STAGE_INK.gold, fontSize: "24", fontWeight: "bold" },
  band: {
    x: "40",
    y: "128",
    width: "780",
    height: "96",
    rx: "20",
    fill: "rgba(73,182,198,0.14)",
    stroke: STAGE_INK.teal,
    strokeWidth: "2.5",
  },
  disc: { cy: "176", r: "28" },
  bit: { y: "184", textAnchor: "middle", fill: "#fff", fontSize: "22", fontWeight: "bold" },
  caption: { y: "294", fontSize: "20" },
} as const;

const STREAM_BITS = { count: 10, from: 90, gap: 82, width: 740 } as const;

const STREAM_SPEED = 3;

/** The bits 0, 1, 0, 1, … drifting to the left; those that leave the band come back on the right. */
function StreamBits({ frame }: Pick<SceneActProps, "frame">) {
  const { count, from, gap, width } = STREAM_BITS;
  const drift = (frame * STREAM_SPEED) % gap;
  const bits = map(range(count), (i) => {
    const x = from + ((i * gap - drift + gap) % width);
    const isZero = i % 2 === 0;
    const color = isZero ? STAGE_INK.coral : STAGE_INK.teal;
    const digit = isZero ? "0" : "1";
    return (
      <g key={i}>
        <circle {...STREAM.disc} cx={x} fill={color} />
        <text {...STREAM.bit} x={x}>
          {digit}
        </text>
      </g>
    );
  });
  return <>{bits}</>;
}

/** Act 3: one endless sequence of bits streams past. */
export function StreamAct({ frame, active }: SceneActProps) {
  const title = active.heading ?? "";
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <text {...STREAM.title}>
        <SvgMathText text={title} />
      </text>
      <rect {...STREAM.band} />
      <StreamBits frame={frame} />
      <ActCaption {...STREAM.caption} text={active.caption} />
    </svg>
  );
}
