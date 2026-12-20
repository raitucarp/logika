/**
 * Pieces of a tall (portrait) plan in the site frame, whose screen offset is
 * sx = x, sy = SX·y − SZ·z: the climb row with alternating name stacks, the
 * seed tray in short rows, and the wide, short papan. Rects are screen boxes.
 */
export const screenX = Math.sqrt(2 / 3);

export const size = Math.sqrt(1 / 3);

export const GAP = 0.08;

export const BUD = 0.21;

export interface Rectangle {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  /** Text items (names, chips, signs) must never overlap one another. */
  readonly hasText: boolean;
  readonly what: string;
}

/** A sprite of height `h` centred at a screen point. */
export const rectangleAt = (
  screenX: number,
  screenY: number,
  width: number,
  height: number,
  what: string,
  hasText = true
): Rectangle => ({
  x0: screenX - width / 2,
  x1: screenX + width / 2,
  y0: screenY - height / 2,
  y1: screenY + height / 2,
  hasText,
  what,
});

/** Tier step (world y) of stacked labels of height lh, and the name height above a bud. */
export const stepOf = (lineHeight: number) => (lineHeight + 0.06) / screenX;

export const name0Of = (lineHeight: number, under = BUD) => (under + 0.03 + lineHeight / 2) / screenX;
