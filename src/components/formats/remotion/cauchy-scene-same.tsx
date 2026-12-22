"use client";

import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CAUCHY_VIEW, PlotFrame, Tag } from "./cauchy-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { GapBarsProps } from "./cauchy-scene-same-types";
import { appear, BARS, LAST, PLOT, SAME_SCENE, SeriesRows } from "./cauchy-scene-same-series";
import * as Drawing from "@/components/ui/Drawing";
const CLASS_AT = 80;

/** The gap between the two sequences at every n, shrinking tenfold. */
function GapBars({ frame }: GapBarsProps) {
  const renderGapBar = (index: number) => {
    const width = (BARS.x1 - BARS.x0) / (LAST + 1);
    const x = BARS.x0 + index * width + width * 0.2;
    const height = BARS.height * 10 ** -index * grow(frame, appear(index), appear(index) + 6);
    const gapBar = {
      x: round(x, 2),
      y: round(BARS.y1 - height, 2),
      width: round(width * 0.6, 2),
      height: round(Math.max(height, 0.5), 2),
    };
    const gapNumberX = round(x + width * 0.3, 2);
    return (
      <g key={index}>
        <rect {...gapBar} {...SAME_SCENE.gapBar} />
        <text x={gapNumberX} {...SAME_SCENE.gapNumber}>
          {index}
        </text>
      </g>
    );
  };
  const gapBars = map(range(0, LAST + 1), renderGapBar);
  return <>{gapBars}</>;
}

/**
 * Babak 2: Bapa Lodo tunes 1; 1,4; 1,41; … from below, Ita 2; 1,5; 1,42; … from above, Om Dami 7; 1,4; 1,41; ….
 * The bars on the right are Ita's lead over Bapa Lodo, exactly 1/10ⁿ: it tends to 0, so the tunings are the same
 * note, f ≎ k ≎ g, and all three belong to one class, one real number.
 */
export function SameScene({ frame, labels }: ActionProps) {
  const classProgress = grow(frame, CLASS_AT, CLASS_AT + 10);

  const differenceTextText = labels.diffTitle ?? "";
  const classGroupOpacity = round(classProgress, 2);
  const classTextText = labels.classLine ?? "";
  return (
    <Drawing.Canvas viewBox={CAUCHY_VIEW} style={FULL_SIZE}>
      <PlotFrame x0={PLOT.x0} x1={PLOT.x1} y0={PLOT.y0} y1={PLOT.y1} last={LAST} />
      <Drawing.Line {...SAME_SCENE.rootLine} />
      <SeriesRows frame={frame} labels={labels} />

      <Tag {...SAME_SCENE.differenceText} text={differenceTextText} />
      <Drawing.Line {...SAME_SCENE.baseLine} />
      <GapBars frame={frame} />

      <Drawing.Group opacity={classGroupOpacity}>
        <Drawing.Rectangle {...SAME_SCENE.classFrame} />
        <Tag {...SAME_SCENE.classText} text={classTextText} />
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
