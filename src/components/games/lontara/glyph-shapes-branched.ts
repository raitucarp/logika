import { dot, line, type Stroke } from "./glyph-strokes";

/** Aksara shapes that branch or cross. */
export const BRANCHED_GLYPHS: Record<string, Stroke[]> = {
  garpu: [
    line([
      [50, 88],
      [50, 14],
    ]),
    line([
      [20, 14],
      [20, 40],
      [80, 40],
      [80, 14],
    ]),
  ],
  pagar: [
    line([
      [30, 14],
      [30, 86],
    ]),
    line([
      [70, 14],
      [70, 86],
    ]),
    dot(50, 50, 9),
  ],
  kipas: [
    line([
      [50, 86],
      [16, 26],
    ]),
    line([
      [50, 86],
      [50, 14],
    ]),
    line([
      [50, 86],
      [84, 26],
    ]),
  ],
  sayap: [
    line([
      [10, 30],
      [30, 64],
      [50, 40],
      [70, 64],
      [90, 30],
    ]),
  ],
  tombak: [
    line([
      [50, 88],
      [50, 14],
    ]),
    line([
      [28, 38],
      [50, 14],
      [72, 38],
    ]),
  ],
  gunung: [
    line([
      [12, 82],
      [31, 22],
      [50, 62],
      [69, 22],
      [88, 82],
    ]),
  ],
  dayung: [
    line([
      [50, 12],
      [50, 52],
    ]),
    line(
      [
        [50, 52],
        [66, 70],
        [50, 88],
        [34, 70],
      ],
      true
    ),
  ],
  bintang: [
    line([
      [50, 14],
      [50, 86],
    ]),
    line([
      [19, 32],
      [81, 68],
    ]),
    line([
      [81, 32],
      [19, 68],
    ]),
  ],
};
