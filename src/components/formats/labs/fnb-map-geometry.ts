import { times, zipObject } from "lodash-es";

export interface MapPt {
  readonly x: number;
  readonly y: number;
}

/** Frame of the two-oval arrow diagram (SVG user units): daerah asal left, daerah kawan right. */
export const MAP = { width: 360, height: 280, cy: 150, rx: 70, ry: 112, leftCx: 92, rightCx: 268, dotShift: 26, span: 188 };

/** Radius of a member dot: smaller when an oval holds many members. */
export const dotRadius = (count: number) => (count > 5 ? 12 : 15);

/** Members stacked down the middle of an oval, nudged towards the other oval so names fit outside them. */
export function memberSpots(ids: string[], side: "left" | "right"): Record<string, MapPt> {
  const n = ids.length;
  const gap = n > 1 ? Math.min(46, MAP.span / (n - 1)) : 0;
  const x = side === "left" ? MAP.leftCx + MAP.dotShift : MAP.rightCx - MAP.dotShift;
  return zipObject(ids, times(n, (i) => ({ x, y: MAP.cy + (i - (n - 1) / 2) * gap })));
}

/** A gently bowed arrow from an argument to a value, stopping short of both dots. */
export function mapArrowPath(p: MapPt, q: MapPt, rp: number, rq: number) {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / len, dy / len];
  const bow = 14;
  const cx = (p.x + q.x) / 2 + uy * bow;
  const cy = (p.y + q.y) / 2 - ux * bow;
  const toward = ({ x, y }: MapPt, r: number) => {
    const vx = cx - x;
    const vy = cy - y;
    const l = Math.hypot(vx, vy) || 1;
    return { x: x + (vx / l) * r, y: y + (vy / l) * r };
  };
  const s = toward(p, rp + 1);
  const e = toward(q, rq + 4);
  return `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
}

/** Outline of an oval as an SVG ellipse box. */
export const ovalOf = (side: "left" | "right") => ({ cx: side === "left" ? MAP.leftCx : MAP.rightCx, cy: MAP.cy, rx: MAP.rx, ry: MAP.ry });
