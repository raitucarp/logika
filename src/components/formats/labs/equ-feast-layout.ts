import { map, range, reduce } from "lodash-es";

/** A seat of the feast: where the diner sits (on the mat, y = 0), the angle round the trays, the plate, and the kobokan's spot. */
export interface Seat {
  readonly x: number;
  readonly z: number;
  /** Polar angle round the centre and distance from it (Inaq Sinah walks just outside). */
  readonly angle: number;
  readonly radius: number;
  /** Rotation that turns a figure (modelled facing +z) towards the trays. */
  readonly facing: number;
  readonly plate: { x: number; z: number };
  /** Right of the plate (Frege's knife, right of the plate): where Inaq Sinah sets the kobokan. */
  readonly bowl: { x: number; z: number };
}

/** Gap between neighbours round a closed circle, the start and growth of the endless spiral, and its gap. */
const CIRCLE_GAP = 1.0;
export const SPIRAL_R0 = 1.3;
export const SPIRAL_GROW = 0.95;
export const SPIRAL_STEP = 1.1;
/** A plate lies this far in front of its diner; the kobokan this far right of the plate. */
const PLATE_IN = 0.38;
const BOWL_RIGHT = 0.2;

/** Radius of a closed circle of n diners. */
export const circleRadius = (n: number) => Math.max(1.5, (n * CIRCLE_GAP) / (2 * Math.PI));
/** Front of the stage (towards the camera): where the stack of plates waits. */
export const FRONT = Math.PI / 2;

function seatAt(angle: number, radius: number): Seat {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const x = radius * c;
  const z = radius * s;
  return {
    x,
    z,
    angle,
    radius,
    facing: Math.atan2(-c, -s),
    plate: { x: x - PLATE_IN * c, z: z - PLATE_IN * s },
    bowl: { x: x - PLATE_IN * c + BOWL_RIGHT * s, z: z - PLATE_IN * s - BOWL_RIGHT * c },
  };
}

/** n diners round the trays, the first just left of the stack at the front, then on round the circle. */
export const circleSeats = (n: number): Seat[] =>
  map(range(n), (i) => seatAt(FRONT + Math.PI / n + (i * 2 * Math.PI) / n, circleRadius(n)));

/** The endless circle: a spiral that winds outwards, neighbours SPIRAL_STEP apart, one ring every SPIRAL_GROW. */
export function spiralSeats(n: number): Seat[] {
  const angles = reduce(
    range(n - 1),
    (acc) => {
      const a = acc[acc.length - 1];
      const r = SPIRAL_R0 + (SPIRAL_GROW * (a - FRONT)) / (2 * Math.PI);
      return [...acc, a + SPIRAL_STEP / r];
    },
    [FRONT + 0.36]
  );
  return map(angles, (a) => seatAt(a, SPIRAL_R0 + (SPIRAL_GROW * (a - FRONT)) / (2 * Math.PI)));
}

/** Where the tray of kobokan waits: in front, outside a circle of n diners (or between the second and third turns of the spiral). */
export const stackSpot = (isEndless: boolean, n: number) => ({ x: 0, z: isEndless ? SPIRAL_R0 + SPIRAL_GROW * 1.5 : circleRadius(n) + 0.85 });
