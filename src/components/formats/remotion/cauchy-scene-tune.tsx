"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { CAUCHY_VIEW, HUE, PlotFrame, SasandoString, Tag, decimalText } from "./cauchy-scene-kit";
import { decimalsOf } from "@/components/formats/labs/cauchy-sequence";
import { toNumber } from "@/components/formats/labs/cauchy-rational";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface PanelShape {
  x0: number;
  x1: number;
  low: number;
  high: number;
}

const LAST = 7;
const Y0 = 64;
const Y1 = 250;
/** Left: Bapa Lodo's decimals of √2 on [0,9; 1,5]; right: Om Dami's 0, 1, 0, 1, … on [−0,25; 1,25]. */
const LEFT = { x0: 60, x1: 400, low: 0.9, high: 1.5 };
const RIGHT = { x0: 500, x1: 840, low: -0.25, high: 1.25 };
const BAND_AT = 66;
const appear = (termIndex: number) => 6 + termIndex * 7;

type Panel = typeof LEFT;
const xOf = ({ x0, x1 }: Panel, termIndex: number) => x0 + (termIndex * (x1 - x0)) / LAST;
const yOf = ({ low, high }: Panel, termValue: number) => Y1 - ((termValue - low) / (high - low)) * (Y1 - Y0);

const TUNE_SCENE = {
  cutLine: { y1: Y0 - 8, y2: Y1 + 8, stroke: HUE.gold, strokeWidth: 2, strokeDasharray: "5 4" },
  cutText: { y: Y1 + 44, size: 14, color: HUE.gold },
  decimalLabel: { size: 14 },
  leftDot: { r: 6, fill: HUE.gold },
  rightDot: { r: 6, fill: HUE.coral, strokeWidth: 2 },
  stevinText: { x: (LEFT.x0 + LEFT.x1) / 2, y: 20, size: 16, color: HUE.gold },
  wobbleText: { x: (RIGHT.x0 + RIGHT.x1) / 2, y: 20, size: 16, color: HUE.coral },
  settlingString: { x0: LEFT.x0, x1: LEFT.x1, y: 44 },
  shakingString: { x0: RIGHT.x0, x1: RIGHT.x1, y: 44, amplitude: 6, color: HUE.coral },
  leftBand: {
    y: round(yOf(LEFT, 1.5), 2),
    height: round(yOf(LEFT, 1.4) - yOf(LEFT, 1.5), 2),
    fill: HUE.green,
    fillOpacity: 0.22,
    stroke: HUE.green,
    strokeDasharray: "6 4",
  },
  rightBand: {
    y: round(yOf(RIGHT, 1.05), 2),
    height: round(yOf(RIGHT, 0.95) - yOf(RIGHT, 1.05), 2),
    fill: HUE.coral,
    fillOpacity: 0.2,
    stroke: HUE.coral,
    strokeDasharray: "6 4",
  },
  bandText: { x: (LEFT.x0 + LEFT.x1) / 2, y: Y0 + 6, size: 15, color: HUE.green },
  wobbleBandText: { x: (RIGHT.x0 + RIGHT.x1) / 2, y: round(yOf(RIGHT, 0.5), 2), size: 15, color: HUE.coral },
} as const;

const createValue = (index: number) => toNumber(decimalsOf(index));
const alternateZeroOne = (index: number) => index % 2;

/**
 * Babak 1: two ways of turning a peg. Bapa Lodo's tunings 1; 1,4; 1,41; … appear one per turn and, once ε = 1/10
 * is named, everything beyond ℓ = 0 fits in the green band; Om Dami's 0, 1, 0, 1, … never fits in any band
 * narrower than 1, and his string never stops shaking.
 */
export function TuneScene({ frame, labels }: ActionProps) {
  const band = grow(frame, BAND_AT, BAND_AT + 10);
  const settle = 1 - grow(frame, 10, 70);
  const values = map(range(0, LAST + 1), createValue);
  const wobble = map(range(0, LAST + 1), alternateZeroOne);
  const cut = (panel: Panel) => round(xOf(panel, 0.5), 2);
  const renderPanel = (panel: PanelShape | PanelShape) => {
    const cutTextText = labels.ellTag ?? "";
    return (
      <Drawing.Group key={panel.x0}>
        <Drawing.Line x1={cut(panel)} x2={cut(panel)} {...TUNE_SCENE.cutLine} />
        <Tag x={cut(panel)} {...TUNE_SCENE.cutText} text={cutTextText} />
      </Drawing.Group>
    );
  };

  const cutLines = map([LEFT, RIGHT], renderPanel);
  const renderTermDot = (index: number) => {
    const on = grow(frame, appear(index), appear(index) + 4);
    const decimalTagX = xOf(LEFT, index) + (index === 0 ? 0 : 6);
    const decimalTagY = yOf(LEFT, values[index]) + (index === 0 ? -22 : 24 + index * 15);
    const decimalTag =
      index < 4 ? <Tag x={decimalTagX} y={decimalTagY} text={decimalText(index)} {...TUNE_SCENE.decimalLabel} /> : null;
    const dotStroke = band > 0.5 && index > 0 ? HUE.ink : "none";
    const termGroupOpacity = round(on, 2);
    const leftDot = { cx: round(xOf(LEFT, index), 2), cy: round(yOf(LEFT, values[index]), 2) };
    const rightDot = { cx: round(xOf(RIGHT, index), 2), cy: round(yOf(RIGHT, wobble[index]), 2) };
    return (
      <Drawing.Group key={index} opacity={termGroupOpacity}>
        <Drawing.Circle {...leftDot} {...TUNE_SCENE.leftDot} />
        {decimalTag}
        <Drawing.Circle {...rightDot} {...TUNE_SCENE.rightDot} stroke={dotStroke} />
      </Drawing.Group>
    );
  };
  const termDots = map(range(0, LAST + 1), renderTermDot);
  const stevinTextText = labels.stevinTitle ?? "";
  const wobbleTextText = labels.wobbleTitle ?? "";
  const settlingStringAmplitude = 6 * settle + 0.4;
  const bandGroupOpacity = round(band, 2);
  const leftBandWidth = round(LEFT.x1 + 12 - cut(LEFT), 2);
  const rightBandWidth = round(RIGHT.x1 + 12 - cut(RIGHT), 2);
  const tagGroupOpacity = round(grow(frame, BAND_AT + 12, BAND_AT + 20), 2);
  const bandTextText = labels.bandTag ?? "";
  const wobbleBandTextText = labels.wobbleTag ?? "";
  return (
    <Drawing.Canvas viewBox={CAUCHY_VIEW} style={FULL_SIZE}>
      <PlotFrame x0={LEFT.x0} x1={LEFT.x1} y0={Y0} y1={Y1} last={LAST} />
      <PlotFrame x0={RIGHT.x0} x1={RIGHT.x1} y0={Y0} y1={Y1} last={LAST} />
      <Tag {...TUNE_SCENE.stevinText} text={stevinTextText} />
      <Tag {...TUNE_SCENE.wobbleText} text={wobbleTextText} />
      <SasandoString {...TUNE_SCENE.settlingString} amplitude={settlingStringAmplitude} frame={frame} />
      <SasandoString {...TUNE_SCENE.shakingString} frame={frame} />

      <Drawing.Group opacity={bandGroupOpacity}>
        <Drawing.Rectangle x={cut(LEFT)} width={leftBandWidth} {...TUNE_SCENE.leftBand} />
        <Drawing.Rectangle x={cut(RIGHT)} width={rightBandWidth} {...TUNE_SCENE.rightBand} />
        {cutLines}
      </Drawing.Group>

      {termDots}

      <Drawing.Group opacity={tagGroupOpacity}>
        <Tag {...TUNE_SCENE.bandText} text={bandTextText} />
        <Tag {...TUNE_SCENE.wobbleBandText} text={wobbleBandTextText} />
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
