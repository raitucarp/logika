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
const maxCol = max(CURRICULUM_NODES.map((n) => n.col)) ?? 0;
const SLOTS = CURRICULUM_LANES.reduce((n, lane) => Math.max(n, lane.row + lane.rows), 0);
/** How far before its chapter a choice clause gathers its members. */
const JUNCTION_GAP = 76;

/** Angle of a row slot, starting at the top and going clockwise. */
export const slotAngle = (slot: number) => (slot / SLOTS) * 2 * Math.PI - Math.PI / 2;
const around = (a: number, r: number) => ({ x: r * Math.cos(a), y: r * Math.sin(a) });
const apart = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);

interface Seat {
  part: string;
  angle: number;
  r: number;
}
const NODE_POINTS = CURRICULUM_NODES.map((n) => around(slotAngle(n.row + 0.5), INNER_R + n.col * RING));
/** Each emblem caps its realm's spoke, just past its last chapter. */
const firstSeats: Seat[] = CURRICULUM_LANES.map((lane) => ({
  part: lane.part,
  angle: slotAngle(lane.row + lane.rows / 2),
  r: INNER_R + ((max(CURRICULUM_NODES.filter((n) => n.part === lane.part).map((n) => n.col)) ?? 0) + 0.9) * RING + 30,
}));
/** Push an emblem outward while it sits on a chapter or on a nearer emblem, until all are clear. */
const settle = (seats: Seat[], left: number): Seat[] => {
  const next = seats.map((s, i) => {
    const p = around(s.angle, s.r);
    const onNode = NODE_POINTS.some((n) => apart(n, p) < EMBLEM + 60);
    const onSeat = seats.some((o, j) => (o.r < s.r || (o.r === s.r && j < i)) && j !== i && apart(around(o.angle, o.r), p) < 2 * EMBLEM + 70);
    return onNode || onSeat ? { ...s, r: s.r + 20 } : s;
  });
  return left === 0 || next.every((s, i) => s.r === seats[i].r) ? next : settle(next, left - 1);
};
export const EMBLEM_SEATS = settle(firstSeats, 200);
/** The edge of the tree: the farthest emblem. */
export const OUTER_R = (max(EMBLEM_SEATS.map((s) => s.r)) ?? 0) + EMBLEM;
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
    (acc, clause, i) => {
      if (clause.any.length === 1) {
        const from = clause.any[0];
        const edge = { key: `${from}>${node.id}`, from, to: node.id, d: arc(nodeCentre(from), target), clause };
        return { ...acc, edges: [...acc.edges, edge] };
      }
      const at = polar(nodeAngle(node), nodeRadius(node) - JUNCTION_GAP);
      const j = { key: `${node.id}#${i}`, to: node.id, ...at, clause };
      const legs = clause.any.map((m) => ({ key: `${m}>${j.key}`, from: m, to: node.id, d: arc(nodeCentre(m), at), clause }));
      const stub = { key: `${j.key}>`, from: j.key, to: node.id, d: `M ${at.x} ${at.y} L ${target.x} ${target.y}`, clause };
      return { edges: [...acc.edges, ...legs, stub], junctions: [...acc.junctions, j] };
    },
    { edges: [], junctions: [] }
  );
}

export const ALL_SHAPES = CURRICULUM_NODES.map(edgesOf);
export const ALL_EDGES = ALL_SHAPES.flatMap((s) => s.edges);
export const ALL_JUNCTIONS = ALL_SHAPES.flatMap((s) => s.junctions);
/** The first chapters hang from the gate itself. */
export const ROOT_NODES = CURRICULUM_NODES.filter((n) => n.prereqs.length === 0);
