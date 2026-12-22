"use client";

import React from "react";
import { map, range } from "lodash-es";
import { TONE_HEX } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const STEP = 70;

const ZERO_X = 300;

const LABEL_X = 52;

export const SIDE_X = 612;

export const xOf = (number: number) => ZERO_X + number * STEP;

const HOP_HOP_LINE = { pathLength: 1, fill: "none", strokeWidth: "3", strokeDasharray: "1" } as const;

interface HopProps {
  readonly first: number;
  readonly second: number;
  readonly y: number;
  readonly progress: number;
  readonly isUnder: boolean;
}

/** One hop over (f, +1) or under (g, −1) between two numbers of a strip, drawn as it grows. */
export function Hop({ first, second, y, progress, isUnder }: HopProps) {
  const bowDirection = isUnder ? 1 : -1;
  const [x1, x2] = [xOf(first), xOf(second)];
  const hopColor = isUnder ? TONE_HEX.gold : TONE_HEX.teal;
  const hopLine = {
    d: `M${x1} ${y + bowDirection * 18} Q${(x1 + x2) / 2} ${y + bowDirection * 58} ${x2} ${y + bowDirection * 20}`,
    strokeDashoffset: 1 - progress,
  };
  return <Drawing.Path {...hopLine} {...HOP_HOP_LINE} stroke={hopColor} />;
}

const STRIP = {
  disc: { r: 18, fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "2.5" },
  numberText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "17", fontWeight: "bold" },
  stripText: { x: LABEL_X, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "24", fontWeight: "bold" },
} as const;

interface StripProps {
  readonly from: number;
  readonly to: number;
  readonly y: number;
  readonly label?: string;
}

/** A strip of numbers with its name, every number a dark disc. */
export function Strip({ from, to, y, label }: StripProps) {
  const renderStripDot = (index: number) => {
    const numberTextY = y + 6;
    return (
      <Drawing.Group key={index}>
        <Drawing.Circle cx={xOf(index)} cy={y} {...STRIP.disc} />
        <Drawing.Text x={xOf(index)} y={numberTextY} {...STRIP.numberText}>
          {index}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const stripDots = map(range(from, to + 1), renderStripDot);
  const stripTextY = y + 8;
  return (
    <Drawing.Group>
      <Drawing.Text {...STRIP.stripText} y={stripTextY}>
        {label}
      </Drawing.Text>
      {stripDots}
    </Drawing.Group>
  );
}
