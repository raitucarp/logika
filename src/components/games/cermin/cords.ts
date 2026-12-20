import * as THREE from "three";
import { flatMap, forEach, map, minBy, range, sumBy } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import { screenOffset } from "./frame";
import { toScreen } from "./frame-points";
import { exists, liveContents, type World } from "./hall-world";
import type { Specification, CabinetSpecification } from "./types";
import type { ScreenPoint } from "./frame-points";

interface CoversPointInput {
  center: ScreenPoint;
  width: number;
  height: number;
}

/**
 * Catalogue cords: an arched rope from a cabinet's crown to every member it
 * holds (fruits, spices, other cabinets), ending in a small arrowhead. A
 * cabinet holding itself shows its mirror ring instead of a cord. A cord
 * that would run behind another thing's name swerves sideways round it.
 */

/** Sideways swerves (screen units, at the arch's control point) tried in turn. */
const SWAYS = [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8];

/** A name shown in the hall: whose it is, its world centre and size, and whether it shows. */
export interface NameSpot {
  readonly id: string;
  readonly at: THREE.Vector3;
  readonly size: THREE.Vector3;
  readonly isShown: boolean;
}

/** The arched path of a cord from `a` to `b` (higher arches for longer cords), swerving `sway` to the side. */
export function cordCurve(point: THREE.Vector3, otherPoint: THREE.Vector3, sway = 0) {
  const lift = 0.55 + point.distanceTo(otherPoint) * 0.2;
  const mid = point
    .clone()
    .lerp(otherPoint, 0.5)
    .setY(Math.max(point.y, otherPoint.y) + lift)
    .add(screenOffset(sway, 0));
  return new THREE.QuadraticBezierCurve3(point, mid, otherPoint.clone().setY(otherPoint.y + 0.08));
}

const createBox = ({ at, size }: NameSpot) => ({ center: toScreen(at), width: size.x / 2, height: size.y / 2 });

/** How many of a curve's sample points fall on a name other than those of its own ends. */
const crossings = (curve: THREE.QuadraticBezierCurve3, names: NameSpot[]) => {
  const boxes = map(names, createBox);
  const countNameCrossing = (index: number) => {
    const point = toScreen(curve.getPoint(index / 32));
    const coversPoint = ({ center, width, height }: CoversPointInput) =>
      Math.abs(point.screenX - center.screenX) < width && Math.abs(point.screenY - center.screenY) < height;
    return boxes.some(coversPoint) ? 1 : 0;
  };
  return sumBy(range(2, 31), countNameCrossing);
};

type ColorOfFunction = (cab: string) => string;

type AnchorOfFunction = (id: string) => THREE.Vector3;

type NamesOfFunction = () => NameSpot[];

export function createCords(
  root: THREE.Group,
  specification: Specification,
  colorOf: ColorOfFunction,
  anchorOf: AnchorOfFunction,
  namesOf: NamesOfFunction
) {
  const { cabinets } = specification;
  const group = new THREE.Group();
  root.add(group);
  const createCordMaterial = ({ id }: CabinetSpecification) =>
    [
      id,
      makeRisoMaterial({ color: colorOf(id), emissive: colorOf(id), emissiveIntensity: 0.25, halftone: 0.15 }),
    ] as const;
  const materials = new Map(map(cabinets, createCordMaterial));
  const head = new THREE.ConeGeometry(0.07, 0.18, 8);
  const state = { key: "" };

  const clear = () => {
    const removeCordPiece = (child: THREE.Object3D) => {
      child.removeFromParent();
      if (child instanceof THREE.Mesh && child.geometry !== head) child.geometry.dispose();
    };
    return forEach([...group.children], removeCordPiece);
  };

  const cord = (from: string, to: string, material: THREE.Material) => {
    const isOtherShownName = ({ isShown, id }: NameSpot) => isShown && id !== from && id !== to;
    const names = namesOf().filter(isOtherShownName);
    const [firstVector, secondVector] = [anchorOf(from), anchorOf(to)];
    const createSwayedCurve = (sway: number) => cordCurve(firstVector, secondVector, sway);
    const readCrossings = (quadraticBezierCurve3: THREE.QuadraticBezierCurve3) =>
      crossings(quadraticBezierCurve3, names);
    const curve = minBy(map(SWAYS, createSwayedCurve), readCrossings) ?? cordCurve(firstVector, secondVector);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.026, 6, false), material);
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(curve.getPoint(0.97));
    tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.97).normalize());
    tube.raycast = () => undefined;
    tip.raycast = () => undefined;
    return [tube, tip];
  };

  /** Rebuilds every cord (only when the catalogue or a position changed). */
  const synchronize = (world: World, key: string) => {
    if (key === state.key) return;
    state.key = key;
    clear();
    const createMesh = ({ id }: CabinetSpecification) => {
      const material = materials.get(id);
      if (!material || !exists(world, id)) return [];
      const createHeldCord = (liveContent: string) => (liveContent === id ? [] : cord(id, liveContent, material));
      return flatMap(liveContents(world, id), createHeldCord);
    };
    const meshes = flatMap(cabinets, createMesh);
    if (meshes.length) group.add(...meshes);
  };

  /** Rebuilds the cords at the next sync (their anchors moved). */
  const invalidate = () => (state.key = "");

  return { synchronize, invalidate };
}
