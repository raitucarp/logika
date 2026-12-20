/**
 * Screen rectangles (x right, y up) of the phone layout. `w` runs along the
 * text, `h` across it; `rot` turns the text counter-clockwise (a tilted sign
 * lies along an isometric edge).
 */
export interface Rectangle {
  readonly centerX: number;
  readonly centerY: number;
  readonly width: number;
  readonly height: number;
  readonly rotation?: number;
}

export interface Box {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}
