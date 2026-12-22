"use client";

import { HUE } from "./count-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

export const JALI_Y = 282;

const JALI_SVG = {
  body: { y: JALI_Y - 34, width: 18, height: 30, rx: 6, fill: "#26262C", stroke: HUE.muted, strokeWidth: "1.5" },
  sash: { y: JALI_Y - 20, width: 20, height: 5, fill: HUE.coral },
  leg: { y: JALI_Y - 6, width: 6, height: 8, fill: "#26262C" },
  head: { cy: JALI_Y - 42, r: 8, fill: "#8A5A3A" },
  peci: { y: JALI_Y - 53, width: 14, height: 6, rx: 2, fill: "#111111" },
  scrollRoll: { y: JALI_Y - 48, width: 8, height: 22, rx: 4, fill: HUE.gold },
} as const;

interface JaliSvgProps {
  readonly x: number;
}

/** Bang Jali: black pangsi, a red sash, a peci, and the gold scroll held up in one hand. */
export function JaliSvg({ x }: JaliSvgProps) {
  const bodyX = x - 9;
  const sashX = x - 10;
  const leftLegX = x - 8;
  const rightLegX = x + 2;
  const peciX = x - 7;
  const scrollRollX = x + 12;
  return (
    <Drawing.Group>
      <Drawing.Rectangle x={bodyX} {...JALI_SVG.body} />
      <Drawing.Rectangle x={sashX} {...JALI_SVG.sash} />
      <Drawing.Rectangle x={leftLegX} {...JALI_SVG.leg} />
      <Drawing.Rectangle x={rightLegX} {...JALI_SVG.leg} />
      <Drawing.Circle cx={x} {...JALI_SVG.head} />
      <Drawing.Rectangle x={peciX} {...JALI_SVG.peci} />
      <Drawing.Rectangle x={scrollRollX} {...JALI_SVG.scrollRoll} />
    </Drawing.Group>
  );
}
