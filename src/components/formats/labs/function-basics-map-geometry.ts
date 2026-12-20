import { times, zipObject } from "lodash-es";

export interface MapPoint {
  readonly x: number;
  readonly y: number;
}

/** Frame of the two-oval arrow diagram (SVG user units): daerah asal left, daerah kawan right. */
export const MAP = {
  width: 360,
  height: 280,
  centerY: 150,
  radiusX: 70,
  radiusY: 112,
  leftCenterX: 92,
  rightCenterX: 268,
  dotShift: 26,
  span: 188,
};

/** Radius of a member dot: smaller when an oval holds many members. */
export const dotRadius = (count: number) => (count > 5 ? 12 : 15);

type Side = "left" | "right";

/** Members stacked down the middle of an oval, nudged towards the other oval so names fit outside them. */
export function memberSpots(ids: string[], side: Side): Record<string, MapPoint> {
  const length = ids.length;
  const gap = length > 1 ? Math.min(46, MAP.span / (length - 1)) : 0;
  const x = side === "left" ? MAP.leftCenterX + MAP.dotShift : MAP.rightCenterX - MAP.dotShift;
  const placeMemberSpot = (index: number) => ({ x, y: MAP.centerY + (index - (length - 1) / 2) * gap });
  return zipObject(ids, times(length, placeMemberSpot));
}

/** A gently bowed arrow from an argument to a value, stopping short of both dots. */
export function mapArrowPath(firstPoint: MapPoint, secondPoint: MapPoint, firstRadius: number, secondRadius: number) {
  const deltaX = secondPoint.x - firstPoint.x;
  const deltaY = secondPoint.y - firstPoint.y;
  const length = Math.hypot(deltaX, deltaY) || 1;
  const [unitX, unitY] = [deltaX / length, deltaY / length];
  const bow = 14;
  const centerX = (firstPoint.x + secondPoint.x) / 2 + unitY * bow;
  const centerY = (firstPoint.y + secondPoint.y) / 2 - unitX * bow;
  const toward = ({ x, y }: MapPoint, radius: number) => {
    const valueX = centerX - x;
    const valueY = centerY - y;
    const controlDistance = Math.hypot(valueX, valueY) || 1;
    return { x: x + (valueX / controlDistance) * radius, y: y + (valueY / controlDistance) * radius };
  };
  const start = toward(firstPoint, firstRadius + 1);
  const end = toward(secondPoint, secondRadius + 4);
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${centerX.toFixed(1)} ${centerY.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

/** Outline of an oval as an SVG ellipse box. */
export const ovalOf = (side: Side) => ({
  cx: side === "left" ? MAP.leftCenterX : MAP.rightCenterX,
  cy: MAP.centerY,
  rx: MAP.radiusX,
  ry: MAP.radiusY,
});
