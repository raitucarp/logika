import { map, range } from "lodash-es";
import {
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector3,
} from "three";
import { paintOf, partOf, turnsAround, type GoodModel, type Piece, type Triple } from "./good-geometry";

const BALL = new SphereGeometry(1, 18, 14);
const ROD = new CylinderGeometry(1, 1, 1, 8);
const STEM: Piece = { geometry: ROD, at: [0, 0.8, 0], stretch: [0.025, 0.14, 0.025] };

/** The outline of a star fruit cut across: five ridges with rounded valleys between them. */
function starOutline(): Shape {
  const shape = new Shape();
  const pointOf = (index: number) => {
    const turn = (index / 10) * Math.PI * 2 + Math.PI / 2;
    const radius = index % 2 === 0 ? 0.4 : 0.2;
    return [Math.cos(turn) * radius, Math.sin(turn) * radius] as const;
  };
  const points = map(range(10), pointOf);
  shape.moveTo(...points[0]);
  const drawTo = ([x, y]: readonly [number, number]) => shape.lineTo(x, y);
  map(points.slice(1), drawTo);
  shape.closePath();
  return shape;
}

/** Belimbing: a waxy yellow star fruit lying on its side, its five ridges catching the light. */
export function starFruit(): GoodModel {
  const options = { depth: 0.78, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 3 };
  const body: Piece = {
    geometry: new ExtrudeGeometry(starOutline(), options),
    at: [-0.43, 0.42, 0],
    turn: [0, Math.PI / 2, 0],
  };
  const stem: Piece = { geometry: ROD, at: [-0.5, 0.42, 0], turn: [0, 0, Math.PI / 2], stretch: [0.025, 0.1, 0.025] };
  return { parts: [partOf(paintOf("#e2bf37", 0.5), [body]), partOf(paintOf("#6b5a2a"), [stem])] };
}

/** Manggis: a deep purple globe under a green cap of four thick sepals. */
export function mangosteen(): GoodModel {
  const body: Piece = { geometry: BALL, at: [0, 0.38, 0], stretch: [0.38, 0.36, 0.38] };
  const sepalOf = (turn: number): Piece => ({
    geometry: BALL,
    at: [Math.cos(turn) * 0.11, 0.71, Math.sin(turn) * 0.11],
    turn: [0, -turn, 0],
    stretch: [0.15, 0.05, 0.11],
  });
  const sepals = map(map(range(4), turnsAround(4)), sepalOf);
  return { parts: [partOf(paintOf("#4a1a34", 0.55), [body]), partOf(paintOf("#5e6d2c"), [...sepals, STEM])] };
}

const UP = new Vector3(0, 1, 0);

/** Points spread evenly over a sphere: the golden-angle spiral. */
const evenDirection = (count: number) => (index: number) => {
  const height = 1 - ((index + 0.5) / count) * 2;
  const across = Math.sqrt(1 - height * height);
  const turn = index * Math.PI * (3 - Math.sqrt(5));
  return new Vector3(Math.cos(turn) * across, height, Math.sin(turn) * across);
};

/** Rambutan: a red ball covered in soft hairs, a little lighter at their ends. */
export function rambutan(): GoodModel {
  const centre = 0.36;
  const hair = new ConeGeometry(0.03, 0.17, 5);
  const directions = map(range(46), evenDirection(46));
  const hairOf = (direction: Vector3): Piece => {
    const turning = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(UP, direction));
    const at: Triple = [direction.x * 0.33, centre + direction.y * 0.33, direction.z * 0.33];
    return { geometry: hair, at, turn: [turning.x, turning.y, turning.z] };
  };
  const body: Piece = { geometry: BALL, at: [0, centre, 0], stretch: [0.29, 0.29, 0.29] };
  return { parts: [partOf(paintOf("#a82a26", 0.6), [body]), partOf(paintOf("#d0503a", 0.7), map(directions, hairOf))] };
}

/** Mangga: a plump golden mango leaning on its side, a green leaf still on its stem. */
export function mango(): GoodModel {
  const body: Piece = { geometry: BALL, at: [0, 0.34, 0], turn: [0, 0.3, 0.25], stretch: [0.48, 0.34, 0.33] };
  const stem: Piece = { geometry: ROD, at: [-0.33, 0.6, -0.1], turn: [0, 0, 0.6], stretch: [0.025, 0.12, 0.025] };
  const leaf: Piece = { geometry: BALL, at: [-0.2, 0.66, -0.18], turn: [0.3, 0.7, 0.2], stretch: [0.2, 0.025, 0.07] };
  return { parts: [partOf(paintOf("#e09a2a", 0.5), [body]), partOf(paintOf("#4f7a32"), [stem, leaf])] };
}
