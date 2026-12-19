import * as THREE from "three";
import { forEach, fromPairs, map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { DIKE, edgesOf, GHOST, PAN } from "./layout";
import { keyOf, windowPans } from "./order";
import { BRINE_Y, makePanKit, makePanPiece, type PanPiece } from "./pans";
import { AXIS_Y, axisLeft, axisTop, type Plan } from "./plan";
import { label } from "./sprites";
import { colLabel, rowLabel } from "./text";
import type { Labels, Pan, Spec } from "./types";
import { addAll } from "@/lib/three-add";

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
/** The clay gap between two neighbouring pans. */
const PITCH_GAP = 1 - PAN;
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
  const across = map(range(1, frame.rows + 1), (n) => ridge(reachX - edges.left, PITCH_GAP, (edges.left + reachX) / 2, frame.z(n) - 0.5));
  const down = map(range(1, frame.cols + 1), (m) => ridge(PITCH_GAP, reachZ - edges.top, frame.x(m) - 0.5, (edges.top + reachZ) / 2));
  const group = new THREE.Group();
  addAll(group, ...across, ...down);
  return group;
}

export function buildField(plan: Plan, spec: Spec, labels: Labels, palette: GamePalette) {
  const { isOpen: isCurrentlyOpen, numSize, axisSize, leftW, frame } = plan;
  const edges = edgesOf(frame);
  const group = new THREE.Group();
  const far = isCurrentlyOpen ? GHOST + 0.12 : 0.36;
  const x0 = edges.left - DIKE - 0.12;
  const z0 = edges.top - DIKE - 0.12;
  // The bed's top (with its bevel) stays under the brine, so every pan reads as a sunken cell.
  const bed = makeBlock(edges.right + far - x0, 0.3, edges.bottom + far - z0, { color: CLAY, halftone: 0.38 }, 0.03);
  bed.position.set((x0 + edges.right + far) / 2, -0.4, (z0 + edges.bottom + far) / 2);
  const topWalk = makeBlock(edges.right - edges.left + DIKE, 0.05, DIKE - 0.08, { color: DIKE_TOP, halftone: 0.3 }, 0.03);
  topWalk.position.set((edges.left - DIKE + edges.right) / 2, 0, edges.top - DIKE / 2);
  const leftWalk = makeBlock(DIKE - 0.08, 0.05, edges.bottom - edges.top, { color: DIKE_TOP, halftone: 0.3 }, 0.03);
  leftWalk.position.set(edges.left - DIKE / 2, 0, (edges.top + edges.bottom) / 2);
  group.add(bed, topWalk, leftWalk, buildRidges(plan));

  const kit = makePanKit(palette);
  const pieces = map(windowPans(frame.rows, frame.cols), (pan) => {
    const piece = makePanPiece(pan, keyOf(pan), kit, palette, numSize);
    piece.group.position.set(frame.x(pan[1]), 0, frame.z(pan[0]));
    return piece;
  });
  addAll(group, ...map(pieces, "group"));

  const axis = { color: palette.inkSoft, size: axisSize };
  const cols = map(range(frame.cols), (m) => {
    const sprite = label(colLabel(spec, m), axis);
    sprite.position.set(frame.x(m), AXIS_Y, axisTop(frame));
    return sprite;
  });
  const rows = map(range(frame.rows), (n) => {
    const sprite = label(rowLabel(spec, n), axis);
    sprite.position.set(axisLeft(frame, leftW), AXIS_Y, frame.z(n));
    return sprite;
  });
  addAll(group, ...cols, ...rows);

  const ghosts = isCurrentlyOpen ? buildGhosts(plan, labels, palette) : buildWalls(plan);
  group.add(ghosts.group);
  const byKey: Record<string, PanPiece> = fromPairs(map(pieces, (panPiece) => [keyOf(panPiece.pan), panPiece]));
  const tick = (deltaSeconds: number) => forEach(pieces, ({ tick }) => tick(deltaSeconds));
  return { group, pieces, byKey, kit, ghostAt: ghosts.at, tick };
}

export type Field = ReturnType<typeof buildField>;

/** The strip of faded pans past the right and bottom edges, and the "…" signs. */
function buildGhosts(plan: Plan, labels: Labels, palette: GamePalette) {
  const { water, inkSoft } = palette;
  const { frame, axisSize } = plan;
  const edges = edgesOf(frame);
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: water, transparent: true, opacity: 0.3, depthWrite: false });
  const ghost = (pan: Pan, width: number, depth: number, x: number, z: number) => {
    const mesh = pickable(new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material), { pan: keyOf(pan) });
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, BRINE_Y, z);
    return mesh;
  };
  const gx = edges.right + (PITCH_GAP + GHOST) / 2;
  const gz = edges.bottom + (PITCH_GAP + GHOST) / 2;
  const right = map(range(frame.rows), (n) => ghost([n, frame.cols], GHOST, PAN, gx, frame.z(n)));
  const below = map(range(frame.cols), (m) => ghost([frame.rows, m], PAN, GHOST, frame.x(m), gz));
  const corner = ghost([frame.rows, frame.cols], GHOST, GHOST, gx, gz);
  const dot = (text: string, x: number, z: number) => {
    const sprite = label(text, { color: inkSoft, size: axisSize * 1.2 });
    sprite.position.set(x, 0.12, z);
    return sprite;
  };
  const dots = [
    dot(labels.dots, gx, (edges.top + edges.bottom) / 2 - PITCH_GAP),
    dot(labels.dots, (edges.left + edges.right) / 2 + PITCH_GAP, gz),
    dot(labels.dotsCorner, gx, gz),
  ];
  group.add(...right, ...below, corner, ...dots);
  /** Where a faded pan lies (site frame), for walks and floating numbers. */
  const at = ([n, m]: Pan) => new THREE.Vector3(m >= frame.cols ? gx : frame.x(m), 0, n >= frame.rows ? gz : frame.z(n));
  return { group, at };
}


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
  return { group, at: ([n, m]: Pan) => new THREE.Vector3(frame.x(m), 0, frame.z(n)) };
}
