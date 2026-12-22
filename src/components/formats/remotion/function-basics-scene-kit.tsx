"use client";

import { includes, map } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import { type OvalMapProps, spots, SIDE, OvalDot } from "./function-basics-scene-kit-parts";
import type { OvalArrow } from "./function-basics-scene-kit-parts";
import type { GrowingArrowProps, OvalIndex } from "./function-basics-scene-kit-types";
import * as Drawing from "@/components/ui/Drawing";

const GROWING_ARROW_ARROW_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

/** An arrow growing from an argument to its value; its head appears once it has arrived. */
function GrowingArrow({ uniqueIdentifier, from, to, radius, progress, tone }: GrowingArrowProps) {
  const startX = from.x + radius + 2;
  const endX = to.x - radius - 6;
  const arrowWidth = tone === "base" ? 2.5 : 3.5;
  const arrowOpacity = progress > 0 ? 1 : 0;
  const arrowHead = progress > 0.96 ? `url(#${uniqueIdentifier}-${tone})` : undefined;
  const arrowLine = {
    d: `M${startX} ${from.y} Q${(startX + endX) / 2} ${(from.y + to.y) / 2 - 18} ${endX} ${to.y}`,
    strokeDashoffset: 1 - progress,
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
  uniqueIdentifier,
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
  litProgress = 0,
  ringed = [],
  ringProgress = 0,
  leftNames = [],
  rightNames = [],
}: OvalMapProps) {
  const centerY = y + height / 2;
  const [labelX, radiusX] = [x + width * 0.24, x + width * 0.76];
  const [ovalRadiusX, ovalRadiusY] = [width * 0.17, height * 0.46];
  const at = spots(left, labelX, centerY, height * 0.66);
  const to = spots(right, radiusX, centerY, height * 0.7);
  const radius = right.length > 5 ? 11 : 14;
  const tones: SceneTone[] = ["base", "gold", "teal", "coral"];
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(tones, renderArrowHead);
  const renderOval = (ovalX: number, ovalIndex: OvalIndex) => {
    const ovalLabel = ovalIndex === 0 ? leftLabel : rightLabel;
    const ovalTextY = y - 4;
    return (
      <Drawing.Group key={ovalX}>
        <Drawing.Ellipse cx={ovalX} cy={centerY} rx={ovalRadiusX} ry={ovalRadiusY} {...OVAL_MAP.oval} />
        <Drawing.Text x={ovalX} y={ovalTextY} {...OVAL_MAP.ovalText}>
          {ovalLabel}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const ovals = map([labelX, radiusX], renderOval);
  const renderMapArrow = (arrow: OvalArrow) => {
    const start = at[arrow.from];
    const end = to[arrow.to];
    if (!start || !end) return null;
    const tone = arrow.tone ?? "base";
    const arrowKey = `${arrow.from}>${arrow.to}`;
    return (
      <GrowingArrow
        key={arrowKey}
        uniqueIdentifier={uniqueIdentifier}
        from={start}
        to={end}
        radius={radius}
        progress={arrow.progress}
        tone={tone}
      />
    );
  };
  const mapArrows = map(arrows, renderMapArrow);
  const renderLeftDot = (id: string, index: number) => (
    <OvalDot
      key={id}
      id={id}
      spot={at[id]}
      radius={radius}
      side={SIDE.argument}
      name={leftNames[index]}
      isRinged={includes(ringed, id)}
      ringProgress={ringProgress}
    />
  );
  const leftDots = map(left, renderLeftDot);
  const renderRightDot = (id: string, index: number) => (
    <OvalDot
      key={id}
      id={id}
      spot={to[id]}
      radius={radius}
      side={SIDE.value}
      name={rightNames[index]}
      isLit={includes(lit, id)}
      litProgress={litProgress}
    />
  );
  const rightDots = map(right, renderRightDot);
  return (
    <Drawing.Group>
      <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
      {ovals}
      {mapArrows}
      {leftDots}
      {rightDots}
    </Drawing.Group>
  );
}
