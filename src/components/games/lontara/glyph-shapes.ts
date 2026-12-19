/**
 * Glyph shapes of the aksara tiles, as strokes in a 100 × 100 box. Lontara
 * letters are said to grow from the sulapa' eppa', the four-sided rhombus,
 * so the shapes are built from rhombus pieces, hooks, waves and dots: each
 * a distinct silhouette that reads without any font. They stand for the
 * aksara; they are not the real letter forms.
 */

export type Pen = CanvasRenderingContext2D;
export type Stroke = (pen: Pen) => void;

const line = (pts: number[][], isClose = false): Stroke => (context) => {
  context.beginPath();
  pts.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  if (isClose) context.closePath();
  context.stroke();
};
const dot = (x: number, y: number, r = 8): Stroke => (context) => {
  context.beginPath();
  context.arc(x, y, r, 0, Math.PI * 2);
  context.fill();
};
const arc = (x: number, y: number, r: number, a0: number, a1: number): Stroke => (context) => {
  context.beginPath();
  context.arc(x, y, r, a0, a1);
  context.stroke();
};
const { PI } = Math;
const RHOMB = [
  [50, 14],
  [84, 50],
  [50, 86],
  [16, 50],
];

export const GLYPHS: Record<string, Stroke[]> = {
  belah: [line(RHOMB, true)],
  bintik: [line(RHOMB, true), dot(50, 50, 9)],
  kait: [line([[14, 74], [50, 24], [86, 74]]), line([[86, 74], [68, 88]])],
  ombak: [arc(32, 56, 17, PI, 0), arc(68, 44, 17, 0, PI)],
  tangga: [line([[14, 82], [38, 82], [38, 58], [62, 58], [62, 34], [86, 34]])],
  layar: [line([[30, 12], [30, 88]]), line([[36, 18], [82, 70], [36, 70]], true)],
  bulan: [arc(54, 50, 34, PI * 0.55, PI * 1.45), arc(70, 50, 30, PI * 0.62, PI * 1.38)],
  silang: [line([[20, 20], [80, 80]]), line([[80, 20], [20, 80]])],
  kembar: [line([[30, 20], [48, 38], [30, 56], [12, 38]], true), line([[70, 44], [88, 62], [70, 80], [52, 62]], true)],
  tetes: [line([[50, 14], [50, 66]]), dot(50, 84, 10)],
  garpu: [line([[50, 88], [50, 14]]), line([[20, 14], [20, 40], [80, 40], [80, 14]])],
  pagar: [line([[30, 14], [30, 86]]), line([[70, 14], [70, 86]]), dot(50, 50, 9)],
  kipas: [line([[50, 86], [16, 26]]), line([[50, 86], [50, 14]]), line([[50, 86], [84, 26]])],
  mata: [arc(50, 92, 54, -PI * 0.78, -PI * 0.22), arc(50, 8, 54, PI * 0.22, PI * 0.78), dot(50, 50, 9)],
  sayap: [line([[10, 30], [30, 64], [50, 40], [70, 64], [90, 30]])],
  tombak: [line([[50, 88], [50, 14]]), line([[28, 38], [50, 14], [72, 38]])],
  kail: [line([[62, 14], [62, 62]]), arc(44, 62, 18, 0, PI)],
  gunung: [line([[12, 82], [31, 22], [50, 62], [69, 22], [88, 82]])],
  cincin: [arc(50, 50, 32, 0, PI * 2), dot(50, 50, 6)],
  dayung: [line([[50, 12], [50, 52]]), line([[50, 52], [66, 70], [50, 88], [34, 70]], true)],
  bintang: [line([[50, 14], [50, 86]]), line([[19, 32], [81, 68]]), line([[81, 32], [19, 68]])],
};
