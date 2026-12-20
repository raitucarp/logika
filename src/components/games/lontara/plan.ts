import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { ScreenBox } from "./frame";
import {
  BUTTON_DEPTH,
  CARD,
  CARD_Z,
  Dimensions,
  GLYPH,
  PlanChoice,
  screenY,
  SIGN_Z,
  size,
  SIZE,
  STAND,
} from "./plan-sizes";

const vector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tier = (index: number, isStagger: boolean) => (isStagger ? index % 2 : 0);

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { name, entry, spell, shift, spellings, endless, button } = dimensions;
  const { textScale, isBelow } = planChoice;
  const scaledHeight = (textSize: number) => textSize * textScale;
  const label = Math.max(name, entry) * textScale + 0.25;
  // Labels alternate in two tiers only when they would not fit side by side.
  const isStagger = planChoice.isStagger && label > 1.1;
  const glyph = GLYPH * Math.min(textScale, 1.5);
  const floor = Math.max(glyph + 0.3, spell * textScale + 0.3);
  const deltaX = Math.max(floor, isStagger ? label / 2 + 0.12 : Math.max(planChoice.isStagger ? 1.1 : 1.3, label));
  const slot = (index: number, slotCount: number) => (index - (slotCount - 1) / 2) * deltaX;
  const sign = (index: number, signCount: number) => vector(slot(index, signCount) + shift * deltaX, 0, SIGN_Z);
  const card = (index: number, cardCount: number) => vector(slot(index, cardCount), 0, CARD_Z);
  const glyphY = STAND + glyph / 2 + 0.04;
  const nameY = (index: number) =>
    STAND +
    glyph +
    0.12 +
    scaledHeight(SIZE.name) / 2 +
    (tier(index, isStagger) * (scaledHeight(SIZE.name) + 0.06)) / screenY;
  const spellY = 0.12 + scaledHeight(SIZE.spell) / 2;
  /** Entry chip depth in front of its leaf (lower on screen), by tier. */
  const entryDeltaZ = (index: number) =>
    CARD.depth / 2 +
    (0.1 + scaledHeight(SIZE.entry) / 2 + tier(index, isStagger) * (scaledHeight(SIZE.entry) + 0.06)) / size;
  const dotsDeltaX = 0.8 * deltaX;
  const xValues = [
    sign(0, dimensions.signs).x,
    sign(dimensions.signs - 1, dimensions.signs).x,
    card(0, spellings).x,
    card(spellings - 1, spellings).x,
  ];
  const x0 = (min(xValues) ?? 0) - CARD.width / 2 - (endless === "both" ? dotsDeltaX : 0);
  const x1 = (max(xValues) ?? 0) + CARD.width / 2 + (endless === "none" ? 0 : dotsDeltaX);

  const buttonWidth = Math.max(1.3, button * textScale + 0.35);
  const textWidth = dimensions.board * textScale;
  const boardWidth = Math.max(2.6, textWidth + 0.6, 2 * buttonWidth + 0.3);
  const placeBoardLine = (index: number) =>
    0.62 + (2 - index) * (scaledHeight(SIZE.line) + 0.12) + (index === 0 ? 0.06 : 0);
  const lineY = map([0, 1, 2], placeBoardLine);
  const top = lineY[0] + scaledHeight(SIZE.title) / 2;
  const entriesLow = -size * (CARD_Z + entryDeltaZ(isStagger ? 1 : 0)) - scaledHeight(SIZE.entry) / 2;
  // Below: the desk's top line sits under the lowest entry chip on screen.
  const boardZ = isBelow ? Math.max(CARD_Z + entryDeltaZ(1) + 0.9, (screenY * top - entriesLow + 0.25) / size) : -0.2;
  const board = vector(isBelow ? (x0 + x1) / 2 : x1 + 0.75 + boardWidth / 2, 0, boardZ);
  const buttonZ = board.z + 0.45 + BUTTON_DEPTH / 2 + 0.55;
  const uji = vector(board.x + buttonWidth / 2 + 0.15, 0, buttonZ);
  const mustahil = vector(board.x - buttonWidth / 2 - 0.15, 0, buttonZ);
  const signY = 0.5 + scaledHeight(SIZE.button) / 2;

  /** Screen rectangles of everything the camera must keep in view (the widest rows of the level). */
  const box = (): ScreenBox => {
    const point = (point: THREE.Vector3, halfWidth = 0, halfHeight = 0) => {
      const otherScreenY = screenY * point.y - size * point.z;
      return [
        { screenX: point.x - halfWidth, screenY: otherScreenY - halfHeight },
        { screenX: point.x + halfWidth, screenY: otherScreenY + halfHeight },
      ];
    };
    const ends = [x0 + CARD.width / 2, x1 - CARD.width / 2];
    const frameSignName = (x: number) =>
      point(vector(x, nameY(1), SIGN_Z), scaledHeight(name) / 2, scaledHeight(SIZE.name) / 2);
    const frameSignBase = (x: number) => point(vector(x, 0, SIGN_Z), 0.45);
    const frameEntryChip = (x: number) =>
      point(vector(x, 0, CARD_Z + entryDeltaZ(1)), scaledHeight(entry) / 2, scaledHeight(SIZE.entry) / 2);
    const frameBoardSide = (side: number) => point(vector(board.x + (side * boardWidth) / 2, 0, board.z + 0.45));
    const frameDeskButton = ({ x, z }: THREE.Vector3) => [
      ...point(vector(x, 0, z + BUTTON_DEPTH / 2), buttonWidth / 2),
      ...point(vector(x, signY, z), buttonWidth / 2, scaledHeight(SIZE.button) / 2),
    ];
    const points = [
      ...flatMap(ends, frameSignName),
      ...flatMap(ends, frameSignBase),
      ...flatMap(ends, frameEntryChip),
      ...flatMap([-1, 1], frameBoardSide),
      ...point(vector(board.x, lineY[0], board.z), textWidth / 2, scaledHeight(SIZE.title) / 2),
      ...flatMap([uji, mustahil], frameDeskButton),
    ];
    return {
      screenX0: min(map(points, "screenX")) ?? -5,
      screenX1: max(map(points, "screenX")) ?? 5,
      screenY0: min(map(points, "screenY")) ?? -3,
      screenY1: max(map(points, "screenY")) ?? 3,
    };
  };

  const right = isBelow ? x1 : board.x + boardWidth / 2;
  const scenery = {
    x0: Math.min(x0, board.x - boardWidth / 2) - 1.2,
    x1: right + 1.2,
    z0: SIGN_Z - 1.4,
    z1: Math.max(buttonZ, CARD_Z + entryDeltaZ(1)) + 1.0,
  };
  return {
    ...planChoice,
    isStagger,
    dx: deltaX,
    sign,
    card,
    glyph,
    glyphY,
    nameY,
    spellY,
    entryDeltaZ,
    dotsDeltaX,
    x0,
    x1,
    board,
    boardWidth,
    lineY,
    uji,
    mustahil,
    buttonWidth,
    signY,
    scenery,
    box: box(),
  };
}

export type Plan = ReturnType<typeof makePlan>;
