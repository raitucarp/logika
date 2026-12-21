import { max, map, filter, some, every } from "lodash-es";
import { CURRICULUM_LANES, CURRICULUM_NODES, type CurriculumNode } from "@/lib/curriculum/graph";
import type { CurriculumLane } from "@/lib/curriculum/graph-types";

/** Radius of the first ring, and the step between rings. */
export const INNER_RADIUS = 380;

export const RING = 150;

export const HUB_RADIUS = 150;

/** Radius of a realm emblem. */
export const EMBLEM = 60;

const readColumn = ({ column }: CurriculumNode) => column;

export const maxColumn = max(map(CURRICULUM_NODES, readColumn)) ?? 0;

const measureLaneEnd = ({ row, rows }: CurriculumLane) => row + rows;

const SLOTS = max(map(CURRICULUM_LANES, measureLaneEnd)) ?? 0;

/** Angle of a row slot, starting at the top and going clockwise. */
export const slotAngle = (slot: number) => (slot / SLOTS) * 2 * Math.PI - Math.PI / 2;

export type Point = { x: number; y: number };

const around = (angle: number, radius: number): Point => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });

const apart = (first: Point, second: Point) => Math.hypot(first.x - second.x, first.y - second.y);

export interface Seat {
  part: string;
  angle: number;
  radius: number;
}

const createNodePoint = ({ row, column }: CurriculumNode) => around(slotAngle(row + 0.5), INNER_RADIUS + column * RING);

const NODE_POINTS = map(CURRICULUM_NODES, createNodePoint);

/** Clearance an emblem keeps from a chapter, and from another emblem, before it settles. */
const NODE_CLEARANCE = EMBLEM + 60;

const SEAT_CLEARANCE = 2 * EMBLEM + 70;

/** How far an emblem moves out per round, and how many rounds it gets. */
const SETTLE_STEP = 20;

const SETTLE_ROUNDS = 200;

const lastColumnOf = (part: string) => {
  const isNodePartOfPart = ({ part: nodePart }: CurriculumNode) => nodePart === part;
  const readColumn = ({ column }: CurriculumNode) => column;
  return max(map(filter(CURRICULUM_NODES, isNodePartOfPart), readColumn)) ?? 0;
};

const createFirstSeat = ({ part, row, rows }: CurriculumLane) => ({
  part,
  angle: slotAngle(row + rows / 2),
  radius: INNER_RADIUS + (lastColumnOf(part) + 0.9) * RING + 30,
});

/** Each emblem caps its realm's spoke, just past its last chapter. */
const firstSeats: Seat[] = map(CURRICULUM_LANES, createFirstSeat);

/** Whether another emblem, nearer in (or equally near and earlier), crowds this seat. */
const isCrowdedBySeat = (seats: Seat[], seat: Seat, seatIndex: number, seatPoint: Point) => {
  const isCrowdingSeat = (other: Seat, otherIndex: number) => {
    const isNearerIn = other.radius < seat.radius || (other.radius === seat.radius && otherIndex < seatIndex);
    return (
      isNearerIn && otherIndex !== seatIndex && apart(around(other.angle, other.radius), seatPoint) < SEAT_CLEARANCE
    );
  };
  return some(seats, isCrowdingSeat);
};

/** Push an emblem outward while it sits on a chapter or on a nearer emblem, until all are clear. */
const settle = (seats: Seat[], roundsLeft: number): Seat[] => {
  const createNextSeat = (seat: Seat, seatIndex: number) => {
    const seatPoint = around(seat.angle, seat.radius);
    const isApartBelowNodeClearance = (nodePoint: Point) => apart(nodePoint, seatPoint) < NODE_CLEARANCE;
    const isOnNode = some(NODE_POINTS, isApartBelowNodeClearance);
    const isOnSeat = isCrowdedBySeat(seats, seat, seatIndex, seatPoint);
    return isOnNode || isOnSeat ? { ...seat, radius: seat.radius + SETTLE_STEP } : seat;
  };
  const nextSeats = map(seats, createNextSeat);
  const isRadius = ({ radius }: Seat, seatIndex: number) => radius === seats[seatIndex].radius;
  const hasSettled = every(nextSeats, isRadius);
  return roundsLeft === 0 || hasSettled ? nextSeats : settle(nextSeats, roundsLeft - 1);
};

export const EMBLEM_SEATS = settle(firstSeats, SETTLE_ROUNDS);
