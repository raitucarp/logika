import { arc, dot, line, type Stroke } from "./glyph-strokes";

const { PI } = Math;

/** Aksara shapes that hold an arc. */
export const CURVED_GLYPHS: Record<string, Stroke[]> = {
  ombak: [arc(32, 56, 17, PI, 0), arc(68, 44, 17, 0, PI)],
  bulan: [arc(54, 50, 34, PI * 0.55, PI * 1.45), arc(70, 50, 30, PI * 0.62, PI * 1.38)],
  mata: [arc(50, 92, 54, -PI * 0.78, -PI * 0.22), arc(50, 8, 54, PI * 0.22, PI * 0.78), dot(50, 50, 9)],
  kail: [
    line([
      [62, 14],
      [62, 62],
    ]),
    arc(44, 62, 18, 0, PI),
  ],
  cincin: [arc(50, 50, 32, 0, PI * 2), dot(50, 50, 6)],
};
