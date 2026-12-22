"use client";

import { map, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { signed, squareSlots, squares } from "@/components/formats/labs/real-line-math";
import { CarvedSquare, PlankFloor, REAL_LINE_VIEW, Tag, fillLabel } from "./real-line-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import {
  FLOOR_SIDE,
  PANEL_SIDE,
  FLOOR_BOX,
  UNIT_PIXELS,
  MINI,
  LADDER,
  ladderAt,
  Mini,
} from "./real-line-scene-squares-parts";
import { SQUARES_SCENE } from "./real-line-scene-squares-helpers";
import * as Drawing from "@/components/ui/Drawing";

interface RenderLadderStepInput {
  floorSide: number;
  panelSide: number;
}

/**
 * Babak 2: Tennenbaum in wood. Two carved panels of side 5 slide into opposite corners of a floor of side 7; the
 * overlap (side 3) and the two bare corners (side 2) differ by one unit, as 49 and 50 do. The overlap becomes the
 * next floor: (7, 5) → (3, 2) → (1, 1), and there the descent must stop.
 */
export function SquaresScene({ frame, labels }: ActionProps) {
  const otherSquares = squares(FLOOR_SIDE, PANEL_SIDE);
  const slots = squareSlots(otherSquares);
  const firstSlide = interpolate(frame, [10, 28], [220, 0], CLAMP);
  const secondSlide = interpolate(frame, [22, 40], [220, 0], CLAMP);
  const lit = grow(frame, 42, 52);
  const bare = grow(frame, 50, 60);
  const panelWidth = PANEL_SIDE * UNIT_PIXELS;
  const openWidth = otherSquares.cornerSide * UNIT_PIXELS;
  const renderOpenSquare = ([x, y]: number[]) => {
    const openSquare = {
      x: x + 3,
      y: y + 3,
      width: openWidth - 6,
      height: openWidth - 6,
      fillOpacity: round(0.18 * bare, 2),
      opacity: round(bare, 2),
    };
    return <Drawing.Rectangle key={x} {...openSquare} {...SQUARES_SCENE.openSquare} />;
  };

  const openSquares = map(
    [
      [FLOOR_BOX.x, FLOOR_BOX.y],
      [FLOOR_BOX.x + FLOOR_BOX.width - openWidth, FLOOR_BOX.y + FLOOR_BOX.width - openWidth],
    ],
    renderOpenSquare
  );
  const renderLadderStep = ({ floorSide, panelSide }: RenderLadderStepInput, index: number) => {
    const x = 380 + index * 150;
    const on = grow(frame, ladderAt(index), ladderAt(index) + 6);
    const gap = squares(floorSide, panelSide).gap;
    const arrowTextX = x - 33;
    const ladderArrow = index > 0 ? <Tag x={arrowTextX} {...SQUARES_SCENE.arrowText} /> : null;
    const ladderGroupOpacity = round(on, 2);
    const pairText = { x: x + MINI / 2, text: `(${floorSide}, ${panelSide})` };
    const gapText = {
      x: x + MINI / 2,
      text: fillLabel(labels.ladderGap, {
        mm: floorSide * floorSide,
        nn2: 2 * panelSide * panelSide,
        gap: signed(gap),
      }),
    };
    return (
      <Drawing.Group key={index} opacity={ladderGroupOpacity}>
        {ladderArrow}
        <Mini floorSide={floorSide} panelSide={panelSide} x={x} {...SQUARES_SCENE.miniFloor} />
        <Tag {...pairText} {...SQUARES_SCENE.pairText} />
        <Tag {...gapText} {...SQUARES_SCENE.gapText} />
      </Drawing.Group>
    );
  };
  const ladderSteps = map(LADDER, renderLadderStep);
  const overlapBox = {
    x: FLOOR_BOX.x + openWidth,
    y: FLOOR_BOX.y + openWidth,
    width: otherSquares.overlapSide * UNIT_PIXELS,
    height: otherSquares.overlapSide * UNIT_PIXELS,
    fillOpacity: round(0.85 * lit, 2),
    strokeOpacity: round(lit, 2),
  };
  const overlapGroupOpacity = round(lit, 2);
  const cornerGroupOpacity = round(bare, 2);
  const firstCorner = { x: FLOOR_BOX.x + openWidth / 2, y: FLOOR_BOX.y + openWidth / 2 };
  const secondCorner = {
    x: FLOOR_BOX.x + FLOOR_BOX.width - openWidth / 2,
    y: FLOOR_BOX.y + FLOOR_BOX.width - openWidth / 2,
  };
  const areasGroupOpacity = round(grow(frame, 56, 62), 2);
  const partsGroupOpacity = round(grow(frame, 62, 68), 2);
  const stopGroupOpacity = round(grow(frame, 96, 102), 2);
  const stopTextText = labels.stopLine ?? "";
  return (
    <Drawing.Canvas viewBox={REAL_LINE_VIEW} style={FULL_SIZE}>
      <PlankFloor x={FLOOR_BOX.x} y={FLOOR_BOX.y} width={FLOOR_BOX.width} plankCount={FLOOR_SIDE} />
      <CarvedSquare
        x={FLOOR_BOX.x - firstSlide}
        y={FLOOR_BOX.y + FLOOR_BOX.width - panelWidth + firstSlide}
        width={panelWidth}
        {...SQUARES_SCENE.firstPanel}
      />
      <CarvedSquare
        x={FLOOR_BOX.x + FLOOR_BOX.width - panelWidth + secondSlide}
        y={FLOOR_BOX.y - secondSlide}
        width={panelWidth}
        {...SQUARES_SCENE.secondPanel}
      />
      <Drawing.Rectangle {...overlapBox} {...SQUARES_SCENE.overlapBox} />
      {openSquares}
      <Drawing.Group opacity={overlapGroupOpacity}>
        <Tag {...SQUARES_SCENE.overlapText} text={fillLabel(labels.overlapTag, slots)} />
      </Drawing.Group>
      <Drawing.Group opacity={cornerGroupOpacity}>
        <Tag {...firstCorner} text={fillLabel(labels.cornerTag, slots)} {...SQUARES_SCENE.firstCorner} />
        <Tag {...secondCorner} text={fillLabel(labels.cornerTag, slots)} {...SQUARES_SCENE.secondCorner} />
      </Drawing.Group>
      <Tag {...SQUARES_SCENE.floorText} text={fillLabel(labels.floorTag, slots)} />

      <Drawing.Group opacity={areasGroupOpacity}>
        <Tag {...SQUARES_SCENE.areasText} text={fillLabel(labels.areasLine, slots)} />
      </Drawing.Group>
      <Drawing.Group opacity={partsGroupOpacity}>
        <Tag {...SQUARES_SCENE.partsText} text={fillLabel(labels.partsLine, slots)} />
      </Drawing.Group>
      {ladderSteps}
      <Drawing.Group opacity={stopGroupOpacity}>
        <Tag {...SQUARES_SCENE.stopText} text={stopTextText} />
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
