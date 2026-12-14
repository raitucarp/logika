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
  const f = plan.frame;
  const e = edgesOf(f);
  const mat = makeRisoMaterial({ color: DIKE_TOP, halftone: 0.35 });
  const h = RIDGE.top - RIDGE.bottom;
  const reachX = e.right + (plan.open ? PITCH_GAP + GHOST : 0.02);
  const reachZ = e.bottom + (plan.open ? PITCH_GAP + GHOST : 0.02);
  const ridge = (w: number, d: number, x: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, RIDGE.bottom + h / 2, z);
    mesh.receiveShadow = true;
    return mesh;
  };
  const across = map(range(1, f.rows + 1), (n) => ridge(reachX - e.left, PITCH_GAP, (e.left + reachX) / 2, f.z(n) - 0.5));
  const down = map(range(1, f.cols + 1), (m) => ridge(PITCH_GAP, reachZ - e.top, f.x(m) - 0.5, (e.top + reachZ) / 2));
  const group = new THREE.Group();
  addAll(group, ...across, ...down);
  return group;
}

export function buildField(plan: Plan, spec: Spec, labels: Labels, palette: GamePalette) {
  const f = plan.frame;
  const e = edgesOf(f);
  const group = new THREE.Group();
  const far = plan.open ? GHOST + 0.12 : 0.36;
  const x0 = e.left - DIKE - 0.12;
  const z0 = e.top - DIKE - 0.12;
  // The bed's top (with its bevel) stays under the brine, so every pan reads as a sunken cell.
  const bed = makeBlock(e.right + far - x0, 0.3, e.bottom + far - z0, { color: CLAY, halftone: 0.38 }, 0.03);
  bed.position.set((x0 + e.right + far) / 2, -0.4, (z0 + e.bottom + far) / 2);
  const topWalk = makeBlock(e.right - e.left + DIKE, 0.05, DIKE - 0.08, { color: DIKE_TOP, halftone: 0.3 }, 0.03);
  topWalk.position.set((e.left - DIKE + e.right) / 2, 0, e.top - DIKE / 2);
  const leftWalk = makeBlock(DIKE - 0.08, 0.05, e.bottom - e.top, { color: DIKE_TOP, halftone: 0.3 }, 0.03);
  leftWalk.position.set(e.left - DIKE / 2, 0, (e.top + e.bottom) / 2);
  group.add(bed, topWalk, leftWalk, buildRidges(plan));

  const kit = makePanKit(palette);
  const pieces = map(windowPans(f.rows, f.cols), (p) => {
    const piece = makePanPiece(p, keyOf(p), kit, palette, plan.numSize);
    piece.group.position.set(f.x(p[1]), 0, f.z(p[0]));
    return piece;
  });
  addAll(group, ...map(pieces, "group"));

  const axis = { color: palette.inkSoft, size: plan.axisSize };
  const cols = map(range(f.cols), (m) => {
    const s = label(colLabel(spec, m), axis);
    s.position.set(f.x(m), AXIS_Y, axisTop(f));
    return s;
  });
  const rows = map(range(f.rows), (n) => {
    const s = label(rowLabel(spec, n), axis);
    s.position.set(axisLeft(f, plan.leftW), AXIS_Y, f.z(n));
    return s;
  });
  addAll(group, ...cols, ...rows);

  const ghosts = plan.open ? buildGhosts(plan, labels, palette) : buildWalls(plan);
  group.add(ghosts.group);
  const byKey: Record<string, PanPiece> = fromPairs(map(pieces, (p) => [keyOf(p.pan), p]));
  const tick = (dt: number) => forEach(pieces, (p) => p.tick(dt));
  return { group, pieces, byKey, kit, ghostAt: ghosts.at, tick };
}

export type Field = ReturnType<typeof buildField>;

/** The strip of faded pans past the right and bottom edges, and the "…" signs. */
function buildGhosts(plan: Plan, labels: Labels, palette: GamePalette) {
  const f = plan.frame;
  const e = edgesOf(f);
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: palette.water, transparent: true, opacity: 0.3, depthWrite: false });
  const ghost = (pan: Pan, w: number, d: number, x: number, z: number) => {
    const g = pickable(new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat), { pan: keyOf(pan) });
    g.rotation.x = -Math.PI / 2;
    g.position.set(x, BRINE_Y, z);
    return g;
  };
  const gx = e.right + (PITCH_GAP + GHOST) / 2;
  const gz = e.bottom + (PITCH_GAP + GHOST) / 2;
  const right = map(range(f.rows), (n) => ghost([n, f.cols], GHOST, PAN, gx, f.z(n)));
  const below = map(range(f.cols), (m) => ghost([f.rows, m], PAN, GHOST, f.x(m), gz));
  const corner = ghost([f.rows, f.cols], GHOST, GHOST, gx, gz);
  const dot = (text: string, x: number, z: number) => {
    const s = label(text, { color: palette.inkSoft, size: plan.axisSize * 1.2 });
    s.position.set(x, 0.12, z);
    return s;
  };
  const dots = [
    dot(labels.dots, gx, (e.top + e.bottom) / 2 - PITCH_GAP),
    dot(labels.dots, (e.left + e.right) / 2 + PITCH_GAP, gz),
    dot(labels.dotsCorner, gx, gz),
  ];
  group.add(...right, ...below, corner, ...dots);
  /** Where a faded pan lies (site frame), for walks and floating numbers. */
  const at = ([n, m]: Pan) => new THREE.Vector3(m >= f.cols ? gx : f.x(m), 0, n >= f.rows ? gz : f.z(n));
  return { group, at };
}


/**
 * The sea wall around a closed field: a low stone kerb set just outside the
 * last row and column, its top no higher than the dikes, so it marks the
 * edge without hiding any pan.
 */
function buildWalls(plan: Plan) {
  const f = plan.frame;
  const e = edgesOf(f);
  const group = new THREE.Group();
  const kerb = { color: STONE, halftone: 0.4 };
  const right = makeBlock(0.2, 0.2, e.bottom - e.top + 0.3, kerb, 0.03);
  right.position.set(e.right + 0.2, -0.2, (e.top + e.bottom) / 2 + 0.15);
  const below = makeBlock(e.right - e.left + DIKE + 0.3, 0.2, 0.2, kerb, 0.03);
  below.position.set((e.left - DIKE + e.right) / 2 + 0.15, -0.2, e.bottom + 0.2);
  group.add(right, below);
  return { group, at: ([n, m]: Pan) => new THREE.Vector3(f.x(m), 0, f.z(n)) };
}
