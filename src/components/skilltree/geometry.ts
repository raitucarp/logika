/**
 * Where each chapter sits on the skill-tree canvas, laid out like a passive tree: the gate in the middle,
 * one sector per realm, and rings outward by prerequisite depth.
 */
import { max } from "lodash-es";
import { CURRICULUM_LANES, CURRICULUM_NODES, NODE_BY_ID, type CurriculumNode, type PrereqClause } from "@/lib/curriculum/graph";

/** Radius of the first ring, and the step between rings. */
export const INNER_R = 380;
export const RING = 150;
export const HUB_R = 150;
/** Radius of a realm emblem. */
export const EMBLEM = 60;
const maxCol = max(CURRICULUM_NODES.map(({ col }) => col)) ?? 0;
const SLOTS = max(CURRICULUM_LANES.map(({ row, rows }) => row + rows)) ?? 0;
/** How far before its chapter a choice clause gathers its members. */
const JUNCTION_GAP = 76;

/** Angle of a row slot, starting at the top and going clockwise. */
export const slotAngle = (slot: number) => (slot / SLOTS) * 2 * Math.PI - Math.PI / 2;
type Point = { x: number; y: number };
const around = (angle: number, radius: number): Point => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
const apart = (first: Point, second: Point) => Math.hypot(first.x - second.x, first.y - second.y);

interface Seat {
  part: string;
  angle: number;
  r: number;
}
const NODE_POINTS = CURRICULUM_NODES.map(({ row, col }) => around(slotAngle(row + 0.5), INNER_R + col * RING));
/** Clearance an emblem keeps from a chapter, and from another emblem, before it settles. */
const NODE_CLEARANCE = EMBLEM + 60;
const SEAT_CLEARANCE = 2 * EMBLEM + 70;
/** How far an emblem moves out per round, and how many rounds it gets. */
const SETTLE_STEP = 20;
const SETTLE_ROUNDS = 200;

const lastColumnOf = (part: string) =>
  max(CURRICULUM_NODES.filter(({ part: nodePart }) => nodePart === part).map(({ col }) => col)) ?? 0;

/** Each emblem caps its realm's spoke, just past its last chapter. */
const firstSeats: Seat[] = CURRICULUM_LANES.map(({ part, row, rows }) => ({
  part,
  angle: slotAngle(row + rows / 2),
  r: INNER_R + (lastColumnOf(part) + 0.9) * RING + 30,
}));

/** Whether another emblem, nearer in (or equally near and earlier), crowds this seat. */
const isCrowdedBySeat = (seats: Seat[], seat: Seat, seatIndex: number, seatPoint: Point) =>
  seats.some((other, otherIndex) => {
    const isNearerIn = other.r < seat.r || (other.r === seat.r && otherIndex < seatIndex);
    return isNearerIn && otherIndex !== seatIndex && apart(around(other.angle, other.r), seatPoint) < SEAT_CLEARANCE;
  });

/** Push an emblem outward while it sits on a chapter or on a nearer emblem, until all are clear. */
const settle = (seats: Seat[], roundsLeft: number): Seat[] => {
  const nextSeats = seats.map((seat, seatIndex) => {
    const seatPoint = around(seat.angle, seat.r);
    const isOnNode = NODE_POINTS.some((nodePoint) => apart(nodePoint, seatPoint) < NODE_CLEARANCE);
    const isOnSeat = isCrowdedBySeat(seats, seat, seatIndex, seatPoint);
    return isOnNode || isOnSeat ? { ...seat, r: seat.r + SETTLE_STEP } : seat;
  });
  const hasSettled = nextSeats.every(({ r }, seatIndex) => r === seats[seatIndex].r);
  return roundsLeft === 0 || hasSettled ? nextSeats : settle(nextSeats, roundsLeft - 1);
};
export const EMBLEM_SEATS = settle(firstSeats, SETTLE_ROUNDS);
/** The edge of the tree: the farthest emblem. */
export const OUTER_R = (max(EMBLEM_SEATS.map(({ r }) => r)) ?? 0) + EMBLEM;
const MARGIN = 60;

/** A wide sky: the camera may zoom in deeper than on the world map. */
export const TREE_WORLD = { w: (OUTER_R + MARGIN) * 2, h: (OUTER_R + MARGIN) * 2, depth: 6 };
export const CENTRE = { x: TREE_WORLD.w / 2, y: TREE_WORLD.h / 2 };
export const RINGS = Array.from({ length: maxCol + 1 }, (_, c) => INNER_R + c * RING);

/** Rounded to a hundredth so the server and the browser draw the very same coordinates. */
const tidy = (v: number) => Math.round(v * 100) / 100;
export const polar = (angle: number, r: number) => ({ x: tidy(CENTRE.x + r * Math.cos(angle)), y: tidy(CENTRE.y + r * Math.sin(angle)) });

export const nodeAngle = (n: CurriculumNode) => slotAngle(n.row + 0.5);
export const nodeRadius = (n: CurriculumNode) => INNER_R + n.col * RING;
export const nodeCentre = (id: string) => polar(nodeAngle(NODE_BY_ID[id]), nodeRadius(NODE_BY_ID[id]));

/** A realm's sector: its middle angle and its two borders. */
export const sectorOf = (lane: { row: number; rows: number }) => ({
  mid: slotAngle(lane.row + lane.rows / 2),
  from: slotAngle(lane.row),
});

/** A curve that bends along the rings, like the orbits of a passive tree. */
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const angle = (p: { x: number; y: number }) => Math.atan2(p.y - CENTRE.y, p.x - CENTRE.x);
  const dist = (p: { x: number; y: number }) => Math.hypot(p.x - CENTRE.x, p.y - CENTRE.y);
  const [a1, a2] = [angle(a), angle(b)];
  const turn = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
  const c = polar(a1 + turn / 2, ((dist(a) + dist(b)) / 2) * (1 - Math.abs(turn) * 0.08));
  return `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`;
};

export interface EdgeShape {
  key: string;
  from: string;
  to: string;
  d: string;
  clause: PrereqClause;
}

export interface Junction {
  key: string;
  to: string;
  x: number;
  y: number;
  clause: PrereqClause;
}

/** Edges of one chapter: straight from each prerequisite, or through a junction for a choice. */
export function edgesOf(node: CurriculumNode): { edges: EdgeShape[]; junctions: Junction[] } {
  const target = nodeCentre(node.id);
  return node.prereqs.reduce<{ edges: EdgeShape[]; junctions: Junction[] }>(
    (shapes, clause, clauseIndex) => {
      const { any: choices } = clause;
      if (choices.length === 1) {
        const [from] = choices;
        const edge = { key: `${from}>${node.id}`, from, to: node.id, d: arc(nodeCentre(from), target), clause };
        return { ...shapes, edges: [...shapes.edges, edge] };
      }
      const junctionPoint = polar(nodeAngle(node), nodeRadius(node) - JUNCTION_GAP);
      const junction = { key: `${node.id}#${clauseIndex}`, to: node.id, ...junctionPoint, clause };
      const legs = choices.map((choiceId) => ({
        key: `${choiceId}>${junction.key}`,
        from: choiceId,
        to: node.id,
        d: arc(nodeCentre(choiceId), junctionPoint),
        clause,
      }));
      const stubPath = `M ${junctionPoint.x} ${junctionPoint.y} L ${target.x} ${target.y}`;
      const stub = { key: `${junction.key}>`, from: junction.key, to: node.id, d: stubPath, clause };
      return { edges: [...shapes.edges, ...legs, stub], junctions: [...shapes.junctions, junction] };
    },
    { edges: [], junctions: [] }
  );
}

export const ALL_SHAPES = CURRICULUM_NODES.map(edgesOf);
export const ALL_EDGES = ALL_SHAPES.flatMap(({ edges }) => edges);
export const ALL_JUNCTIONS = ALL_SHAPES.flatMap(({ junctions }) => junctions);
/** The first chapters hang from the gate itself. */
export const ROOT_NODES = CURRICULUM_NODES.filter(({ prereqs }) => prereqs.length === 0);
