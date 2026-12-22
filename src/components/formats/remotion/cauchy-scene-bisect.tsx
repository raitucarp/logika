"use client";

import { round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { CAUCHY_VIEW, SasandoString, Tag, fillLabel } from "./cauchy-scene-kit";
import { bisect } from "@/components/formats/labs/cauchy-bisect";
import { fractionText, toNumber } from "@/components/formats/labs/cauchy-rational";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { BISECT_SCENE, Mark, WIDE, X0, X1 } from "./cauchy-scene-bisect-mark";
import * as Drawing from "@/components/ui/Drawing";

/** S = {x : x² < 2}, tuned from p = 2 above and q = 1 below (the topic's worked example). */
const SET = {
  id: "",
  label: "",
  kind: "squareBelow" as const,
  value: { numerator: 2, denominator: 1 },
  top: { numerator: 2, denominator: 1 },
  bottom: { numerator: 1, denominator: 1 },
  setTex: "",
  leastUpperBoundTag: "",
  note: "",
};
const ROWS = bisect(SET, 8);
const STEPS = 7;
const START = 8;
const EVERY = 11;

/**
 * Babak 3: completeness by halving. On the wide line f comes down from 2 and g comes up from 1 towards √2; on the
 * line below, the view zooms in two times at every step, so f and g stay apart on screen while the real gap halves:
 * 1, 1/2, 1/4, …, 1/128. Then [f] = [g] is the least upper bound.
 */
export function BisectScene({ frame, labels }: ActionProps) {
  const stepIndex = Math.min(STEPS, Math.max(0, Math.floor((frame - START) / EVERY)));
  const local = (frame - START - stepIndex * EVERY) / EVERY;
  const row = ROWS[stepIndex];
  const next = ROWS[Math.min(STEPS, stepIndex + 1)];
  const slide = stepIndex < STEPS ? interpolate(local, [0.15, 0.5], [0, 1], CLAMP) : 0;
  const zoom = stepIndex < STEPS ? interpolate(local, [0.55, 0.95], [0, 1], CLAMP) : 0;
  const firstValue = toNumber(row.upper) + (toNumber(next.upper) - toNumber(row.upper)) * slide;
  const secondValue = toNumber(row.lower) + (toNumber(next.lower) - toNumber(row.lower)) * slide;
  const wideX = (number: number) => X0 + ((number - WIDE.low) / (WIDE.high - WIDE.low)) * (X1 - X0);
  // The zoomed view keeps f and g at 86% and 14% of its width, then zooms in two times once a step is taken.
  const halfOf = ({ gap }: typeof row) => toNumber(gap) / 2 / 0.36;
  const midOf = ({ upper, lower }: typeof row) => (toNumber(upper) + toNumber(lower)) / 2;
  const half = halfOf(row) * (halfOf(next) / halfOf(row)) ** zoom;
  const mid = midOf(row) + (midOf(next) - midOf(row)) * zoom;
  const zoomX = (number: number) => X0 + ((number - (mid - half)) / (2 * half)) * (X1 - X0);
  const shown = slide >= 1 ? next : row;
  const shownStep = slide >= 1 ? stepIndex + 1 : stepIndex;
  const leastUpperBound = grow(frame, 98, 106);

  const midpointOpacity = round(1 - slide, 2);
  const midpointMark =
    stepIndex < STEPS ? (
      <Drawing.Group opacity={midpointOpacity}>
        <Mark
          x={zoomX(toNumber(row.midpoint))}
          {...BISECT_SCENE.midMark}
          tag={fillLabel(labels.midTag, { n: stepIndex, v: fractionText(row.midpoint) })}
        />
      </Drawing.Group>
    ) : null;
  const sasandoAmplitude = 7 * (firstValue - secondValue) + 0.3;
  const gapBand = {
    x: round(wideX(secondValue), 2),
    width: round(Math.max(1, wideX(firstValue) - wideX(secondValue)), 2),
  };
  const rootLine = { x1: round(wideX(Math.SQRT2), 2), x2: round(wideX(Math.SQRT2), 2) };
  const upperDotCenterX = round(wideX(firstValue), 2);
  const lowerDotCenterX = round(wideX(secondValue), 2);
  const twoTagX = wideX(2);
  const zoomTextText = fillLabel(labels.zoomTag, { zoom: 2 ** shownStep });
  const leastUpperBoundGroupOpacity = round(leastUpperBound, 2);
  const leastUpperBoundTextText = labels.lubLine ?? "";
  return (
    <Drawing.Canvas viewBox={CAUCHY_VIEW} style={FULL_SIZE}>
      <SasandoString {...BISECT_SCENE.sasando} amplitude={sasandoAmplitude} frame={frame} />
      <Drawing.Line {...BISECT_SCENE.wideLine} />
      <Drawing.Rectangle {...gapBand} {...BISECT_SCENE.gapBand} />
      <Drawing.Line {...rootLine} {...BISECT_SCENE.rootLine} />
      <Drawing.Circle cx={upperDotCenterX} {...BISECT_SCENE.upperDot} />
      <Drawing.Circle cx={lowerDotCenterX} {...BISECT_SCENE.lowerDot} />
      <Tag {...BISECT_SCENE.oneTag} />
      <Tag x={twoTagX} {...BISECT_SCENE.twoTag} />

      <Drawing.Line {...BISECT_SCENE.zoomLine} />
      <Tag {...BISECT_SCENE.zoomText} text={zoomTextText} />
      {midpointMark}
      <Mark
        x={zoomX(firstValue)}
        {...BISECT_SCENE.upperMark}
        tag={fillLabel(labels.upperTag, { n: shownStep, v: fractionText(shown.upper) })}
      />
      <Mark
        x={zoomX(secondValue)}
        {...BISECT_SCENE.lowerMark}
        tag={fillLabel(labels.lowerTag, { n: shownStep, v: fractionText(shown.lower) })}
      />
      <Tag {...BISECT_SCENE.gapText} text={fillLabel(labels.gapTag, { gap: fractionText(shown.gap) })} />
      <Drawing.Group opacity={leastUpperBoundGroupOpacity}>
        <Tag {...BISECT_SCENE.leastUpperBoundText} text={leastUpperBoundTextText} />
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
