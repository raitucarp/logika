/**
 * Glyph shapes of the aksara tiles, as strokes in a 100 × 100 box. Lontara
 * letters are said to grow from the sulapa' eppa', the four-sided rhombus,
 * so the shapes are built from rhombus pieces, hooks, waves and dots: each
 * a distinct silhouette that reads without any font. They stand for the
 * aksara; they are not the real letter forms.
 */

import { BRANCHED_GLYPHS } from "./glyph-shapes-branched";
import { CURVED_GLYPHS } from "./glyph-shapes-curved";
import { dot, line, RHOMB, type Stroke } from "./glyph-strokes";

export const GLYPHS: Record<string, Stroke[]> = {
  belah: [line(RHOMB, true)],
  bintik: [line(RHOMB, true), dot(50, 50, 9)],
  kait: [
    line([
      [14, 74],
      [50, 24],
      [86, 74],
    ]),
    line([
      [86, 74],
      [68, 88],
    ]),
  ],
  tangga: [
    line([
      [14, 82],
      [38, 82],
      [38, 58],
      [62, 58],
      [62, 34],
      [86, 34],
    ]),
  ],
  layar: [
    line([
      [30, 12],
      [30, 88],
    ]),
    line(
      [
        [36, 18],
        [82, 70],
        [36, 70],
      ],
      true
    ),
  ],
  silang: [
    line([
      [20, 20],
      [80, 80],
    ]),
    line([
      [80, 20],
      [20, 80],
    ]),
  ],
  kembar: [
    line(
      [
        [30, 20],
        [48, 38],
        [30, 56],
        [12, 38],
      ],
      true
    ),
    line(
      [
        [70, 44],
        [88, 62],
        [70, 80],
        [52, 62],
      ],
      true
    ),
  ],
  tetes: [
    line([
      [50, 14],
      [50, 66],
    ]),
    dot(50, 84, 10),
  ],
  ...BRANCHED_GLYPHS,
  ...CURVED_GLYPHS,
};
