import * as THREE from "three";
import { forEach, fromPairs, map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { DIKE, edgesOf, GHOST } from "./layout";
import { keyOf, windowPans } from "./order";
import { makePanPiece, type PanPiece } from "./pans";
import { makePanKit } from "./pan-kit";
import { AXIS_Y, axisLeft, axisTop } from "./plan";
import { type Plan } from "./plan-types";
import { label } from "./sprites";
import { columnLabel, rowLabel } from "./text";
import type { Labels, Pan, Specification } from "./types";
import { addAll } from "@/lib/three-add";
import { buildGhosts, PITCH_GAP } from "./field-helpers";

/**
 * The visible corner of the salt field: the clay bed with its pematang
 * (the wide dike walk along the top and left, where ⟨0, 0⟩'s corner is),
 * the low dikes between pans, the pans, the axis labels, and on the open edges a strip of faded pans
 * with "…" signs where the field goes on without end. A closed field is
 * walled by the sea instead.
 */

const CLAY = "#cdb68c";
const DIKE_TOP = "#e2d2aa";
const STONE = "#8f8a7e";
/** The low dikes between pans: from the bed (below the brine) up to y = 0.02. */
const RIDGE = { bottom: -0.07, top: 0.02 };

/** The grid of low dikes between pans, running on through the faded strip. */
function buildRidges(plan: Plan) {
  const { isOpen, frame } = plan;
  const edges = edgesOf(frame);
  const material = makeRisoMaterial({ color: DIKE_TOP, halftone: 0.35 });
  const height = RIDGE.top - RIDGE.bottom;
  const reachX = edges.right + (isOpen ? PITCH_GAP + GHOST : 0.02);
  const reachZ = edges.bottom + (isOpen ? PITCH_GAP + GHOST : 0.02);
  const ridge = (width: number, depth: number, x: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, RIDGE.bottom + height / 2, z);
    mesh.receiveShadow = true;
    return mesh;
  };
  const createRowRidge = (row: number) =>
    ridge(reachX - edges.left, PITCH_GAP, (edges.left + reachX) / 2, frame.z(row) - 0.5);
  const across = map(range(1, frame.rows + 1), createRowRidge);
  const createColumnRidge = (index: number) =>
    ridge(PITCH_GAP, reachZ - edges.top, frame.x(index) - 0.5, (edges.top + reachZ) / 2);
  const down = map(range(1, frame.columns + 1), createColumnRidge);
  const group = new THREE.Group();
  addAll(group, ...across, ...down);
  return group;
}

export function buildField(plan: Plan, specification: Specification, labels: Labels, palette: GamePalette) {
  const { isOpen: isCurrentlyOpen, numberSize, axisSize, leftWidth, frame } = plan;
  const edges = edgesOf(frame);
  const group = new THREE.Group();
  const far = isCurrentlyOpen ? GHOST + 0.12 : 0.36;
  const x0 = edges.left - DIKE - 0.12;
  const z0 = edges.top - DIKE - 0.12;
  // The bed's top (with its bevel) stays under the brine, so every pan reads as a sunken cell.
  const bed = makeBlock(edges.right + far - x0, 0.3, edges.bottom + far - z0, { color: CLAY, halftone: 0.38 }, 0.03);
  bed.position.set((x0 + edges.right + far) / 2, -0.4, (z0 + edges.bottom + far) / 2);
  const topWalk = makeBlock(
    edges.right - edges.left + DIKE,
    0.05,
    DIKE - 0.08,
    { color: DIKE_TOP, halftone: 0.3 },
    0.03
  );
  topWalk.position.set((edges.left - DIKE + edges.right) / 2, 0, edges.top - DIKE / 2);
  const leftWalk = makeBlock(DIKE - 0.08, 0.05, edges.bottom - edges.top, { color: DIKE_TOP, halftone: 0.3 }, 0.03);
  leftWalk.position.set(edges.left - DIKE / 2, 0, (edges.top + edges.bottom) / 2);
  group.add(bed, topWalk, leftWalk, buildRidges(plan));

  const kit = makePanKit(palette);
  const createPiece = (pan: Pan) => {
    const piece = makePanPiece(pan, keyOf(pan), kit, palette, numberSize);
    piece.group.position.set(frame.x(pan[1]), 0, frame.z(pan[0]));
    return piece;
  };
  const pieces = map(windowPans(frame.rows, frame.columns), createPiece);
  addAll(group, ...map(pieces, "group"));

  const axis = { color: palette.inkSoft, size: axisSize };
  const createColumn = (index: number) => {
    const sprite = label(columnLabel(specification, index), axis);
    sprite.position.set(frame.x(index), AXIS_Y, axisTop(frame));
    return sprite;
  };
  const columns = map(range(frame.columns), createColumn);
  const createRow = (row: number) => {
    const sprite = label(rowLabel(specification, row), axis);
    sprite.position.set(axisLeft(frame, leftWidth), AXIS_Y, frame.z(row));
    return sprite;
  };
  const rows = map(range(frame.rows), createRow);
  addAll(group, ...columns, ...rows);

  const ghosts = isCurrentlyOpen ? buildGhosts(plan, labels, palette) : buildWalls(plan);
  group.add(ghosts.group);
  const createPieceEntry = (panPiece: PanPiece): [string, PanPiece] => [keyOf(panPiece.pan), panPiece];
  const byKey: Record<string, PanPiece> = fromPairs(map(pieces, createPieceEntry));
  const tick = (deltaSeconds: number) => {
    const tickPiece = ({ tick }: PanPiece) => tick(deltaSeconds);
    return forEach(pieces, tickPiece);
  };
  return { group, pieces, byKey, kit, ghostAt: ghosts.at, tick };
}

export type Field = ReturnType<typeof buildField>;


/**
 * The sea wall around a closed field: a low stone kerb set just outside the
 * last row and column, its top no higher than the dikes, so it marks the
 * edge without hiding any pan.
 */
function buildWalls(plan: Plan) {
  const { frame } = plan;
  const edges = edgesOf(frame);
  const group = new THREE.Group();
  const kerb = { color: STONE, halftone: 0.4 };
  const right = makeBlock(0.2, 0.2, edges.bottom - edges.top + 0.3, kerb, 0.03);
  right.position.set(edges.right + 0.2, -0.2, (edges.top + edges.bottom) / 2 + 0.15);
  const below = makeBlock(edges.right - edges.left + DIKE + 0.3, 0.2, 0.2, kerb, 0.03);
  below.position.set((edges.left - DIKE + edges.right) / 2 + 0.15, -0.2, edges.bottom + 0.2);
  group.add(right, below);
  return { group, at: ([row, column]: Pan) => new THREE.Vector3(frame.x(column), 0, frame.z(row)) };
}
