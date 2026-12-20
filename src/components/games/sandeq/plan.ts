import { flatMap, map, max, range } from "lodash-es";
import type { ScreenBox } from "./frame";
import {
  Choice,
  CRATE_TOP,
  DECK_Y,
  Dimensions,
  GAP,
  PLAQUE,
  screenY,
  size,
  SIZE,
  StepSpots,
  wrap,
  zAt,
} from "./plan-sizes";

const countPlaqueRows = (stepSpots: StepSpots[]) => (max(map(stepSpots, "row")) ?? -1) + 1;

export function makePlan(dimensions: Dimensions, choice: Choice) {
  const { cargo, slot, line, cells } = dimensions;
  const { textScale, isTall } = choice;
  const textHeight = SIZE.text * textScale;
  const signHeight = SIZE.sign * textScale;
  const deltaX = Math.max(0.62, cargo * textScale + 0.12);
  const slotDeltaX = Math.max(0.9, slot * textScale + 0.24);
  const scalePlaqueWidths = (plaque: number[]) => {
    const scaleTextWidth = (width: number) => width * textScale + 0.32;
    return map(plaque, scaleTextWidth);
  };
  const plaqueWidth = map(dimensions.plaques, scalePlaqueWidths);
  const widest = max(flatMap(plaqueWidth)) ?? 0;
  const other = Math.max(
    dimensions.boat * textScale + 0.3,
    dimensions.law * textScale + 0.3,
    3 * slotDeltaX,
    isTall ? widest : line * textScale + 0.3
  );
  // Tall canvases put the crates in two rows on the deck when one row would be the widest thing.
  const rows = isTall && cells * deltaX > other ? 2 : 1;
  const columns = Math.ceil(cells / rows);
  // The hull runs past the crates at both ends; the mast stands on the free deck at the stern,
  // and the name sign moves right when it would cross the mast.
  const end = isTall ? 0.5 : 0.7;
  const length = columns * deltaX + 2 * end;
  const mastX = -(columns * deltaX) / 2 - end * 0.4;
  const signX = (width: number) => Math.max(0, mastX + 0.14 + width / 2);
  const half = Math.max(length / 2 + 0.3, signX(dimensions.boat * textScale) + (dimensions.boat * textScale) / 2);
  const mainWidth = Math.max(2 * half, other);
  const room = isTall ? Math.max(mainWidth, widest) : widest;
  const deltaZ = (textHeight + 0.1) / size;

  // Main column, top down. Labels rise with the text so they clear their crate or pad.
  const yLabel = CRATE_TOP + (textHeight / 2 + 0.15) / screenY;
  const yPad = 0.06 + (textHeight / 2 + 0.18) / screenY;
  const signScreenY = -signHeight / 2;
  const cargoScreenY = -signHeight - GAP - textHeight / 2;
  const frontScreenY = cargoScreenY - (rows - 1) * size * deltaZ;
  const cargoLow = frontScreenY - (isTall ? 0.74 : screenY * (yLabel - 0.05) + 0.3);
  const lawScreenY = cargoLow - GAP - signHeight / 2;
  const slotScreenY = lawScreenY - signHeight / 2 - GAP - textHeight / 2;
  const slotLow = slotScreenY - screenY * (yPad - 0.06) - 0.16;
  const measureLineCenter = (index: number) => slotLow - GAP - textHeight / 2 - index * (textHeight + 0.08);
  const lineScreenY = isTall ? [] : map(range(2), measureLineCenter);
  const mainLow = isTall ? slotLow : (lineScreenY[1] ?? slotLow) - textHeight / 2;

  // Plaques: a sign over a low wooden block; band from the sign's top to the block's front edge.
  const band = Math.max(textHeight / 2 + screenY * PLAQUE.signY + (size * PLAQUE.depth) / 2, textHeight + 0.04);
  const wrapWidths = (widths: number[]) => wrap(widths, room, 0.2);
  const laid = map(plaqueWidth, wrapWidths);
  const plaqueRows = max(map(laid, countPlaqueRows)) ?? 0;
  const columnHeight = plaqueRows * band + Math.max(0, plaqueRows - 1) * 0.07;
  const centerX1 = isTall ? 0 : -(room + 0.6) / 2;
  const centerX2 = isTall ? 0 : (mainWidth + 0.6) / 2;
  const top2 = isTall ? mainLow - GAP : Math.min(0, (mainLow + columnHeight) / 2);
  const plaqueScreenY = (row: number) => top2 - textHeight / 2 - row * (band + 0.07);
  const createPlaque = (stepSpots: StepSpots[]) => {
    const placePlaqueSpot = ({ x, row }: StepSpots) => ({ x: centerX2 + x, screenY: plaqueScreenY(row) });
    return map(stepSpots, placePlaqueSpot);
  };
  const plaques = map(laid, createPlaque);
  const low = Math.min(mainLow, top2 - columnHeight);

  const screenX0 = isTall ? -Math.max(mainWidth, room) / 2 : centerX1 - mainWidth / 2;
  const screenX1 = isTall ? Math.max(mainWidth, room) / 2 : centerX2 + room / 2;
  const zBoat = zAt(yLabel, cargoScreenY) + ((rows - 1) * deltaZ) / 2;
  const spread = ((rows - 1) * deltaZ) / 2;
  const mast = { x: mastX, z: 0, height: 1.45 };
  const mastTop = screenY * (DECK_Y + mast.height) - size * (zBoat + mast.z);
  const box: ScreenBox = { screenX0, screenX1, screenY0: low - 0.05, screenY1: Math.max(0.05, mastTop + 0.05) };
  /** A crate's place on the deck (boat frame) when the boat carries n crates. */
  const cellAt = (index: number, crateCount: number) => {
    const per = Math.ceil(crateCount / rows);
    const row = Math.floor(index / per);
    const inRow = row < rows - 1 ? per : crateCount - row * per;
    return { x: ((index % per) - (inRow - 1) / 2) * deltaX, z: (row - (rows - 1) / 2) * deltaZ };
  };
  const slotX = (index: number, slotCount: number) => centerX1 + (index - (slotCount - 1) / 2) * slotDeltaX;
  const scenery = {
    x0: screenX0 - 2,
    x1: screenX1 + 2,
    zTop: zBoat - 1.2 - ((rows - 1) * deltaZ) / 2,
    zLow: zAt(0, low) + 1,
  };

  const hull = {
    length,
    spread,
    mast,
    signX,
    sail: { height: 1.05, width: Math.min(1.5, columns * deltaX * 0.45), z: -0.22 - spread },
  };

  return {
    textScale,
    isTall,
    age: textHeight,
    ts: signHeight,
    deltaX,
    deltaZ,
    rows,
    slotDeltaX,
    w1: mainWidth,
    hull,
    room,
    centerX1,
    cx2: centerX2,
    yLabel,
    yPad,
    signScreenY,
    cargoSy: cargoScreenY,
    zBoat,
    lawScreenY,
    slotScreenY,
    lineScreenY,
    plaques,
    band,
    box,
    cellAt,
    slotX,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
