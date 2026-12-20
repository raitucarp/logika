/**
 * Where each chapter sits on the skill-tree canvas, laid out like a passive tree: the gate in the middle,
 * one sector per realm, and rings outward by prerequisite depth.
 */
import { max } from "lodash-es";
import { CURRICULUM_NODES, NODE_BY_ID, type CurriculumNode, type PrerequisiteClause } from "@/lib/curriculum/graph";
import { EMBLEM, EMBLEM_SEATS, INNER_RADIUS, maxColumn, Point, RING, Seat, slotAngle } from "./emblem-seats";

interface Shapes {
  edges: EdgeShape[];
  junctions: Junction[];
}

interface CreateAllEdgeInput {
  edges: EdgeShape[];
}

interface CreateAllJunctionInput {
  junctions: Junction[];
}
/** How far before its chapter a choice clause gathers its members. */
const JUNCTION_GAP = 76;

const readRadius = ({ radius }: Seat) => radius;
/** The edge of the tree: the farthest emblem. */
export const OUTER_RADIUS = (max(EMBLEM_SEATS.map(readRadius)) ?? 0) + EMBLEM;
const MARGIN = 60;

/** A wide sky: the camera may zoom in deeper than on the world map. */
export const TREE_WORLD = { width: (OUTER_RADIUS + MARGIN) * 2, height: (OUTER_RADIUS + MARGIN) * 2, depth: 6 };
export const CENTRE = { x: TREE_WORLD.width / 2, y: TREE_WORLD.height / 2 };

const createRing = (_: unknown, index: number) => INNER_RADIUS + index * RING;
export const RINGS = Array.from({ length: maxColumn + 1 }, createRing);

/** Rounded to a hundredth so the server and the browser draw the very same coordinates. */
const tidy = (coordinate: number) => Math.round(coordinate * 100) / 100;
export const polar = (angle: number, radius: number) => ({
  x: tidy(CENTRE.x + radius * Math.cos(angle)),
  y: tidy(CENTRE.y + radius * Math.sin(angle)),
});

export const nodeAngle = (node: CurriculumNode) => slotAngle(node.row + 0.5);
export const nodeRadius = (node: CurriculumNode) => INNER_RADIUS + node.column * RING;
export const nodeCentre = (id: string) => polar(nodeAngle(NODE_BY_ID[id]), nodeRadius(NODE_BY_ID[id]));

interface Lane {
  row: number;
  rows: number;
}

/** A realm's sector: its middle angle and its two borders. */
export const sectorOf = (lane: Lane) => ({
  mid: slotAngle(lane.row + lane.rows / 2),
  from: slotAngle(lane.row),
});

/** A curve that bends along the rings, like the orbits of a passive tree. */
const arc = (first: Point, second: Point) => {
  const angle = (point: Point) => Math.atan2(point.y - CENTRE.y, point.x - CENTRE.x);
  const distance = (point: Point) => Math.hypot(point.x - CENTRE.x, point.y - CENTRE.y);
  const [startAngle, endAngle] = [angle(first), angle(second)];
  const turn = Math.atan2(Math.sin(endAngle - startAngle), Math.cos(endAngle - startAngle));
  const controlPoint = polar(
    startAngle + turn / 2,
    ((distance(first) + distance(second)) / 2) * (1 - Math.abs(turn) * 0.08)
  );
  return `M ${first.x} ${first.y} Q ${controlPoint.x} ${controlPoint.y} ${second.x} ${second.y}`;
};

export interface EdgeShape {
  key: string;
  from: string;
  to: string;
  pathData: string;
  clause: PrerequisiteClause;
}

export interface Junction {
  key: string;
  to: string;
  x: number;
  y: number;
  clause: PrerequisiteClause;
}

/** Edges of one chapter: straight from each prerequisite, or through a junction for a choice. */
export function edgesOf(node: CurriculumNode): { edges: EdgeShape[]; junctions: Junction[] } {
  const target = nodeCentre(node.id);
  const accumulateClauseShapes = (shapes: Shapes, clause: PrerequisiteClause, clauseIndex: number) => {
    const { any: choices } = clause;
    if (choices.length === 1) {
      const [from] = choices;
      const edge = { key: `${from}>${node.id}`, from, to: node.id, pathData: arc(nodeCentre(from), target), clause };
      return { ...shapes, edges: [...shapes.edges, edge] };
    }
    const junctionPoint = polar(nodeAngle(node), nodeRadius(node) - JUNCTION_GAP);
    const junction = { key: `${node.id}#${clauseIndex}`, to: node.id, ...junctionPoint, clause };
    const createLeg = (choiceId: string) => ({
      key: `${choiceId}>${junction.key}`,
      from: choiceId,
      to: node.id,
      pathData: arc(nodeCentre(choiceId), junctionPoint),
      clause,
    });
    const legs = choices.map(createLeg);
    const stubPath = `M ${junctionPoint.x} ${junctionPoint.y} L ${target.x} ${target.y}`;
    const stub = { key: `${junction.key}>`, from: junction.key, to: node.id, pathData: stubPath, clause };
    return { edges: [...shapes.edges, ...legs, stub], junctions: [...shapes.junctions, junction] };
  };
  return node.prereqs.reduce<{ edges: EdgeShape[]; junctions: Junction[] }>(accumulateClauseShapes, {
    edges: [],
    junctions: [],
  });
}

export const ALL_SHAPES = CURRICULUM_NODES.map(edgesOf);

const createAllEdge = ({ edges }: CreateAllEdgeInput) => edges;
export const ALL_EDGES = ALL_SHAPES.flatMap(createAllEdge);

const createAllJunction = ({ junctions }: CreateAllJunctionInput) => junctions;
export const ALL_JUNCTIONS = ALL_SHAPES.flatMap(createAllJunction);

const isLengthOfZero = ({ prereqs }: CurriculumNode) => prereqs.length === 0;
/** The first chapters hang from the gate itself. */
export const ROOT_NODES = CURRICULUM_NODES.filter(isLengthOfZero);
