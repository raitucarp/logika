/** The pen strokes the aksara shapes are drawn with, in a 100 × 100 box. */

export type Pen = CanvasRenderingContext2D;
export type Stroke = (pen: Pen) => void;

export const line =
  (points: number[][], isClose = false): Stroke =>
  (context) => {
    context.beginPath();
    const traceLinePoint = ([x, y]: number[], index: number) =>
      index === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
    points.forEach(traceLinePoint);
    if (isClose) context.closePath();
    context.stroke();
  };
export const dot =
  (x: number, y: number, radius = 8): Stroke =>
  (context) => {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };
export const arc =
  (x: number, y: number, radius: number, startAngle: number, endAngle: number): Stroke =>
  (context) => {
    context.beginPath();
    context.arc(x, y, radius, startAngle, endAngle);
    context.stroke();
  };
export const RHOMB = [
  [50, 14],
  [84, 50],
  [50, 86],
  [16, 50],
];
