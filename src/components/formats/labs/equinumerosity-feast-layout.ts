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
export const SPIRAL_INNER_RADIUS = 1.3;
export const SPIRAL_GROW = 0.95;
export const SPIRAL_STEP = 1.1;
/** A plate lies this far in front of its diner; the kobokan this far right of the plate. */
const PLATE_IN = 0.38;
const BOWL_RIGHT = 0.2;

/** Radius of a closed circle of n diners. */
export const circleRadius = (dinerCount: number) => Math.max(1.5, (dinerCount * CIRCLE_GAP) / (2 * Math.PI));
/** Front of the stage (towards the camera): where the stack of plates waits. */
export const FRONT = Math.PI / 2;

function seatAt(angle: number, radius: number): Seat {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const x = radius * cosine;
  const z = radius * sine;
  return {
    x,
    z,
    angle,
    radius,
    facing: Math.atan2(-cosine, -sine),
    plate: { x: x - PLATE_IN * cosine, z: z - PLATE_IN * sine },
    bowl: { x: x - PLATE_IN * cosine + BOWL_RIGHT * sine, z: z - PLATE_IN * sine - BOWL_RIGHT * cosine },
  };
}

/** n diners round the trays, the first just left of the stack at the front, then on round the circle. */
export const circleSeats = (dinerCount: number): Seat[] => {
  const createCircleSeat = (index: number) =>
    seatAt(FRONT + Math.PI / dinerCount + (index * 2 * Math.PI) / dinerCount, circleRadius(dinerCount));
  return map(range(dinerCount), createCircleSeat);
};

const addSeatAngle = (accumulator: number[]) => {
  const angle = accumulator[accumulator.length - 1];
  const radius = SPIRAL_INNER_RADIUS + (SPIRAL_GROW * (angle - FRONT)) / (2 * Math.PI);
  return [...accumulator, angle + SPIRAL_STEP / radius];
};
const createSpiralSeat = (angle: number) =>
  seatAt(angle, SPIRAL_INNER_RADIUS + (SPIRAL_GROW * (angle - FRONT)) / (2 * Math.PI));

/** The endless circle: a spiral that winds outwards, neighbours SPIRAL_STEP apart, one ring every SPIRAL_GROW. */
export function spiralSeats(dinerCount: number): Seat[] {
  const angles = reduce(range(dinerCount - 1), addSeatAngle, [FRONT + 0.36]);
  return map(angles, createSpiralSeat);
}

/** Where the tray of kobokan waits: in front, outside a circle of n diners (or between the second and third turns of the spiral). */
export const stackSpot = (isEndless: boolean, dinerCount: number) => ({
  x: 0,
  z: isEndless ? SPIRAL_INNER_RADIUS + SPIRAL_GROW * 1.5 : circleRadius(dinerCount) + 0.85,
});
