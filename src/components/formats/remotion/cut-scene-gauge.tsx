"use client";

import React from "react";
import { round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CUT_VIEW, HUE, PostSvg, postY, type PostSpecification } from "./cut-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const ROOT2 = Math.SQRT2;
const MAIN: Omit<PostSpecification, "level"> = {
  x: 210,
  yLow: 296,
  yHigh: 56,
  low: 0,
  high: 2,
  denominator: 4,
  every: 2,
};
const NEAR: Omit<PostSpecification, "level"> = {
  x: 640,
  yLow: 286,
  yHigh: 76,
  low: 1.38,
  high: 1.44,
  denominator: 100,
  every: 1,
  isUnreduced: true,
  side: 1,
};
const NEARER: Omit<PostSpecification, "level"> = {
  x: 640,
  yLow: 286,
  yHigh: 76,
  low: 1.41,
  high: 1.418,
  denominator: 1000,
  every: 2,
  isUnreduced: true,
  side: 1,
};

const LENS_RIM = { cx: 640, cy: 181, r: 128, fill: "none", stroke: HUE.gold, strokeWidth: 3 } as const;

interface LensProps {
  readonly opacity: number;
}

/** A round lens frame round the zoomed post. */
function Lens({ opacity }: LensProps) {
  const rimOpacity = round(opacity, 2);
  return <circle {...LENS_RIM} opacity={rimOpacity} />;
}

const GAUGE_SCENE = {
  waterTag: { x: MAIN.x + 84, fontSize: 15, fontWeight: "bold", fill: HUE.wet },
  titleText: { x: MAIN.x, y: 26, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: HUE.ink },
  leaderLine: { x1: MAIN.x + 20, x2: 512, y2: 181, stroke: HUE.gold, strokeWidth: 1.5, strokeDasharray: "5 4" },
  fullLens: { opacity: 1 },
  zoomText: { x: 640, y: 322, textAnchor: "middle", fontSize: 15, fontWeight: "bold", fill: HUE.gold },
} as const;

/**
 * Babak 1: the water of Lake Limboto rises on Nenek Hadija's post and stops at √2. Every notch below the line is
 * submerged; zoomed in, a higher submerged notch always turns up (141/100, then 1414/1000): the cut has no top.
 */
export function GaugeScene({ frame, labels }: ActionProps) {
  const level = ROOT2 * grow(frame, 4, 44);
  const lens = grow(frame, 46, 54);
  const deeper = grow(frame, 80, 88);
  const waterY = postY({ ...MAIN, level: null }, level);
  const waterTag = { y: waterY + 5, opacity: grow(frame, 30, 40) };
  const titleTextOpacity = grow(frame, 36, 46);
  const lensGroupOpacity = round(lens, 2);
  const nearGroupOpacity = round(1 - deeper, 2);
  const nearerGroupOpacity = round(deeper, 2);
  return (
    <Drawing.Canvas viewBox={CUT_VIEW} style={FULL_SIZE}>
      <PostSvg {...MAIN} level={level} />
      <Drawing.Text {...GAUGE_SCENE.waterTag} {...waterTag}>
        {labels.waterTag}
      </Drawing.Text>
      <Drawing.Text {...GAUGE_SCENE.titleText} opacity={titleTextOpacity}>
        {labels.cutTitle}
      </Drawing.Text>
      <Drawing.Group opacity={lensGroupOpacity}>
        <Drawing.Line {...GAUGE_SCENE.leaderLine} y1={waterY} />
        <Lens {...GAUGE_SCENE.fullLens} />
        <Drawing.Group opacity={nearGroupOpacity}>
          <PostSvg {...NEAR} level={ROOT2} />
          <Drawing.Text {...GAUGE_SCENE.zoomText}>{labels.zoomLine1}</Drawing.Text>
        </Drawing.Group>
        <Drawing.Group opacity={nearerGroupOpacity}>
          <PostSvg {...NEARER} level={ROOT2} />
          <Drawing.Text {...GAUGE_SCENE.zoomText}>{labels.zoomLine2}</Drawing.Text>
        </Drawing.Group>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
