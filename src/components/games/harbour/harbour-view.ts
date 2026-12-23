import { flatMap, map, max, min } from "lodash-es";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { BELT_LINE, PARAPET, WAREHOUSE_FRONT, type HarbourLayout } from "./harbour-layout";

/**
 * Framing the harbour in the game board. The camera keeps the site's one isometric direction, from [10, 10, 10], and
 * only its aim and zoom change: the whole harbour fills the board, leaving room for the chips along the top. A phone
 * board is too narrow for that, so there the camera comes closer, crates big enough to tap, and the reader slides the
 * harbour sideways.
 */
export interface HarbourView {
  readonly target: Place;
  readonly position: Place;
  /** Pixels per metre. */
  readonly zoom: number;
  /** How far, in metres, the harbour may slide left (negative) and right; both 0 when it fits whole. */
  readonly slide: SlideRange;
}

export interface SlideRange {
  readonly lowest: number;
  readonly highest: number;
}

export interface BoardSize {
  readonly width: number;
  readonly height: number;
}

export const CAMERA_OFFSET: Place = [10, 10, 10];
/** Screen directions of the isometric camera, in the world: right across the board, and up it. */
const RIGHT: Place = [Math.SQRT1_2, 0, -Math.SQRT1_2];
const UP: Place = [-1 / Math.sqrt(6), 2 / Math.sqrt(6), -1 / Math.sqrt(6)];
/** Board pixels kept clear for the chips at the top and the buttons at the bottom. */
const BOARD_MARGIN = { top: 64, bottom: 24, side: 8 } as const;
/** The harbour's extent across the pier: from behind the warehouses to the front of the sea, and up to the roofs. */
const DEPTH = { back: -2.9, front: 2.9 } as const;
const HEIGHT = { low: -0.2, high: 1.9 } as const;
/** The far corners of the sand and sea may fall outside the board; the harbour itself never does. */
const CORNER_CROP = 1.06;
/** Below this width the board is a phone's; there a crate must stay at least about 40 pixels across. */
const PHONE_BOARD = 480;
const PHONE_ZOOM = 66;
/** On a phone the board's chips take two rows at the top and the warehouse panel sits at the bottom; the crates are
 * framed in the band between. */
const PHONE_MARGIN = { top: 112, bottom: 176 } as const;
const STILL: SlideRange = { lowest: 0, highest: 0 };

const dot = ([firstX, firstY, firstZ]: Place, [secondX, secondY, secondZ]: Place) =>
  firstX * secondX + firstY * secondY + firstZ * secondZ;
const scaled = ([x, y, z]: Place, factor: number): Place => [x * factor, y * factor, z * factor];
const added = ([firstX, firstY, firstZ]: Place, [secondX, secondY, secondZ]: Place): Place => [
  firstX + secondX,
  firstY + secondY,
  firstZ + secondZ,
];

/** The eight corners of the box the harbour stands in. */
const cornersOf = ({ ground }: HarbourLayout): Place[] => {
  const atX = (x: number) => {
    const atHeight = (y: number) => {
      const atDepth = (z: number): Place => [x, y, z];
      return map([DEPTH.back, DEPTH.front], atDepth);
    };
    return flatMap([HEIGHT.low, HEIGHT.high], atHeight);
  };
  return flatMap([ground.left, ground.right], atX);
};
const acrossOf = (corner: Place) => dot(corner, RIGHT);
const upwardOf = (corner: Place) => dot(corner, UP);

export function harbourViewFor(layout: HarbourLayout, { width, height }: BoardSize, pan = 0): HarbourView {
  const corners = cornersOf(layout);
  const across = map(corners, acrossOf);
  const upward = map(corners, upwardOf);
  const [left, right, bottom, top] = [min(across) ?? 0, max(across) ?? 0, min(upward) ?? 0, max(upward) ?? 0];
  const usableWidth = Math.max(1, width - 2 * BOARD_MARGIN.side);
  const usableHeight = Math.max(1, height - BOARD_MARGIN.top - BOARD_MARGIN.bottom);
  const zoom = Math.min(usableWidth / (right - left), usableHeight / (top - bottom)) * CORNER_CROP;
  if (width < PHONE_BOARD && zoom < PHONE_ZOOM) return phoneViewFor(layout, { left, right }, usableWidth, pan);
  const centreUp = (top + bottom) / 2 + (BOARD_MARGIN.top - BOARD_MARGIN.bottom) / 2 / zoom;
  const target = added(scaled(RIGHT, (left + right) / 2), scaled(UP, centreUp));
  return { target, position: added(target, CAMERA_OFFSET), zoom, slide: STILL };
}

interface Extent {
  readonly left: number;
  readonly right: number;
}

/**
 * A phone's view: close in on the crate belt and the warehouse signs above it, both framed between the chips and the
 * panel, sliding along the harbour.
 */
function phoneViewFor({ belt }: HarbourLayout, { left, right }: Extent, usableWidth: number, pan: number): HarbourView {
  const focus: Place = [(belt.left + belt.right) / 2, BELT_LINE.top, BELT_LINE.z];
  const focusAcross = dot(focus, RIGHT);
  const halfView = usableWidth / PHONE_ZOOM / 2;
  const slide = {
    lowest: Math.min(0, left + halfView - focusAcross),
    highest: Math.max(0, right - halfView - focusAcross),
  };
  const across = focusAcross + Math.min(slide.highest, Math.max(slide.lowest, pan));
  const sign: Place = [focus[0], PARAPET.signHeight, WAREHOUSE_FRONT];
  const middleUp = (dot(focus, UP) + dot(sign, UP)) / 2;
  const centreUp = middleUp + (PHONE_MARGIN.top - PHONE_MARGIN.bottom) / 2 / PHONE_ZOOM;
  const target = added(scaled(RIGHT, across), scaled(UP, centreUp));
  return { target, position: added(target, CAMERA_OFFSET), zoom: PHONE_ZOOM, slide };
}

const LABEL_SIZE = { perMetre: 0.15, smallest: 9, largest: 15 } as const;

/** Pixel size of the lettering over the harbour, growing with the board but never too small to read. */
export const labelSizeOf = ({ zoom }: HarbourView) =>
  Math.round(Math.min(LABEL_SIZE.largest, Math.max(LABEL_SIZE.smallest, zoom * LABEL_SIZE.perMetre)));
