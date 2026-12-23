"use client";

import React from "react";
import { map } from "lodash-es";
import { GROUP_ROLE, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import * as Drawing from "@/components/ui/Drawing";
import { useFieldFit } from "./field-fit";
import type { Point } from "./ink-shapes";
import type { InkLevel } from "./ink-level";
import { inkLooks } from "./ink.styles";
import type { FieldSize, InkStroke } from "./sample-layout-types";
import { sampleLooks } from "./sample.styles";

const EARNED_INKS: ReadonlySet<InkLevel> = new Set(["tinta-penuh", "prada"]);

type FieldStyle = React.CSSProperties & { readonly "--words-width": string; readonly "--field-scale": number };

type FieldProps = React.PropsWithChildren<{
  readonly size: FieldSize;
  /** How wide the words beside each node may run, in the drawing's pixels. */
  readonly wordsWidth: number;
  /** A column is fitted to the frame's width only, and read by scrolling down. */
  readonly isColumn: boolean;
  readonly label: string;
  /** What is drawn under the buttons: strokes, washes, dots. */
  readonly drawing: React.ReactNode;
}>;

/**
 * A drawing laid out one unit to one pixel, then shrunk as a whole, words with it, until it shows complete in the frame.
 * When it has to shrink a lot, counts and class titles are left out and only the names stay.
 */
export function SampleField({ size, wordsWidth, isColumn, label, drawing, children }: FieldProps) {
  const { width, height } = size;
  const { scale, isCompact } = useFieldFit(size, isColumn);
  const fieldStyle: FieldStyle = {
    width,
    height,
    zoom: scale,
    "--words-width": `${wordsWidth}px`,
    "--field-scale": scale,
  };
  const viewBox = `0 0 ${width} ${height}`;
  const fieldClassName = sampleLooks.field({ compact: isCompact });
  return (
    <Drawing.Panel role={GROUP_ROLE} aria-label={label} className={fieldClassName} style={fieldStyle}>
      <Drawing.Canvas viewBox={viewBox} className={sampleLooks.strokes()} aria-hidden={IS_HIDDEN_FROM_READERS}>
        {drawing}
      </Drawing.Canvas>
      {children}
    </Drawing.Panel>
  );
}

type SpotProps = React.PropsWithChildren<{
  readonly point: Point;
  readonly size: FieldSize;
  /** A width in the drawing's units, for content that must scale with it; otherwise the content sets its own. */
  readonly breadth?: number;
  /** Whether the content is centred on the point; content that places itself round the point turns this off. */
  readonly isCentred?: boolean;
}>;

const percentOf = (part: number, whole: number) => `${(part / whole) * 100}%`;

/** Centres its content on a point of the drawing, in percent so it follows the field as it scales. */
export function FieldSpot({ point, size, breadth, isCentred = true, children }: SpotProps) {
  const width = breadth === undefined ? undefined : percentOf(breadth, size.width);
  const spotStyle = { left: percentOf(point.x, size.width), top: percentOf(point.y, size.height), width };
  return (
    <Drawing.Panel className={sampleLooks.spot({ centred: isCentred })} style={spotStyle}>
      {children}
    </Drawing.Panel>
  );
}

interface InkStrokesProps {
  readonly strokes: readonly InkStroke[];
  /** The chosen node and everything it builds on. */
  readonly path: ReadonlySet<string>;
  readonly inkOf: (nodeId: string) => InkLevel;
  /** Strokes crowded in a gutter rest faintly until a path through them is chosen. */
  readonly isHushed?: boolean;
}

/** Links as brush strokes: red along the chosen path, faded off it, firmly inked between two earned nodes. */
export function InkStrokes({ strokes, path, inkOf, isHushed = false }: InkStrokesProps) {
  const hasPath = path.size > 0;
  const drawStroke = ({ key, from, to, outline, isAlternative }: InkStroke) => {
    const isLit = path.has(from) && path.has(to);
    const isInked = EARNED_INKS.has(inkOf(from)) && EARNED_INKS.has(inkOf(to));
    const earnedTone = isInked ? "inked" : "quiet";
    const quietTone = isHushed ? "hushed" : earnedTone;
    const resting = hasPath ? "dim" : quietTone;
    const tone = isLit ? "lit" : resting;
    const strokeClassName = inkLooks.stroke({ tone, alternative: isAlternative });
    return <Drawing.Path key={key} d={outline} className={strokeClassName} />;
  };
  const strokeShapes = map(strokes, drawStroke);
  return <Drawing.Group>{strokeShapes}</Drawing.Group>;
}
