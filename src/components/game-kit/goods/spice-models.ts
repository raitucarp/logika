import { map, range } from "lodash-es";
import {
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { paintOf, partOf, turnsAround, type GoodModel, type Piece } from "./good-geometry";

const BALL = new SphereGeometry(1, 16, 12);
const SMALL_BALL = new SphereGeometry(1, 10, 8);
const ROD = new CylinderGeometry(1, 1, 1, 10);
const CONE = new ConeGeometry(1, 1, 8);

/** Pala: a brown seed wrapped in the red lace of its mace, fuli. */
export function nutmeg(): GoodModel {
  const seed: Piece = { geometry: BALL, at: [0, 0.36, 0], stretch: [0.34, 0.33, 0.34] };
  const strand = new TorusGeometry(0.36, 0.028, 6, 28);
  const meridianOf = (turn: number): Piece => ({ geometry: strand, at: [0, 0.36, 0], turn: [0, turn, 0.15] });
  const meridians = map(map(range(5), turnsAround(10)), meridianOf);
  const band: Piece = { geometry: strand, at: [0, 0.4, 0], turn: [Math.PI / 2 + 0.3, 0, 0], stretch: [1, 1, 1] };
  return { parts: [partOf(paintOf("#5b3420"), [seed]), partOf(paintOf("#b3262a", 0.6), [...meridians, band])] };
}

/** Cengkih: a dark nail of a stem crowned by four pointed sepals around a round bud. */
export function clove(): GoodModel {
  const stem: Piece = { geometry: new CylinderGeometry(0.11, 0.07, 0.6, 10), at: [0, 0.3, 0] };
  const calyx: Piece = { geometry: new CylinderGeometry(0.18, 0.11, 0.16, 10), at: [0, 0.68, 0] };
  const sepalOf = (turn: number): Piece => ({
    geometry: CONE,
    at: [Math.cos(turn) * 0.15, 0.82, Math.sin(turn) * 0.15],
    turn: [Math.sin(turn) * 0.55, 0, -Math.cos(turn) * 0.55],
    stretch: [0.08, 0.24, 0.08],
  });
  const sepals = map(map(range(4), turnsAround(4)), sepalOf);
  const bud: Piece = { geometry: BALL, at: [0, 0.84, 0], stretch: [0.12, 0.12, 0.12] };
  return {
    parts: [
      partOf(paintOf("#4a2616"), [stem, calyx]),
      partOf(paintOf("#5e3019"), sepals),
      partOf(paintOf("#7b4a2c"), [bud]),
    ],
  };
}

/** A curl of bark, open along one side, as cinnamon dries into a quill. */
function curl(outer: number, thickness: number, from: number): ExtrudeGeometry {
  const shape = new Shape();
  shape.absarc(0, 0, outer, from, from + Math.PI * 1.75, false);
  shape.absarc(0, 0, outer - thickness, from + Math.PI * 1.75, from, true);
  return new ExtrudeGeometry(shape, { depth: 0.92, bevelEnabled: false, curveSegments: 14 });
}

/** Kayu manis: two quills of rolled bark lying side by side, each curled in on itself. */
export function cinnamon(): GoodModel {
  const outer = curl(0.17, 0.045, 0.4);
  const inner = curl(0.11, 0.04, 3.4);
  const curlAt =
    (geometry: ExtrudeGeometry) =>
    (z: number): Piece => ({ geometry, at: [-0.46, 0.17, z], turn: [0, Math.PI / 2, 0] });
  const quills = [-0.17, 0.19];
  /** The inner curl is the bark's darker underside, which shows the roll for what it is. */
  return {
    parts: [
      partOf(paintOf("#9a5a2c"), map(quills, curlAt(outer))),
      partOf(paintOf("#6a3a1c"), map(quills, curlAt(inner))),
    ],
  };
}

/** Lada: a heap of black peppercorns, a few still reddish brown. */
export function pepper(): GoodModel {
  const cornAt = (x: number, y: number, z: number): Piece => ({
    geometry: SMALL_BALL,
    at: [x, y, z],
    stretch: [0.12, 0.12, 0.12],
  });
  const ringOf = (turn: number) => cornAt(Math.cos(turn) * 0.24, 0.12, Math.sin(turn) * 0.24);
  const lower = [cornAt(0, 0.12, 0), ...map(map(range(6), turnsAround(6)), ringOf)];
  const upper = [cornAt(0.1, 0.32, 0.05), cornAt(-0.1, 0.32, 0.06), cornAt(0, 0.32, -0.12), cornAt(0, 0.5, 0)];
  return {
    parts: [
      partOf(paintOf("#26201c", 0.9), [...lower, upper[0], upper[2]]),
      partOf(paintOf("#5a2f22", 0.9), [upper[1], upper[3]]),
    ],
  };
}

/** Bunga lawang: eight boat-shaped pods in a star, a glossy seed showing in each. */
export function starAnise(): GoodModel {
  const turns = map(range(8), turnsAround(8));
  const podOf = (turn: number): Piece => ({
    geometry: BALL,
    at: [Math.cos(turn) * 0.24, 0.12, Math.sin(turn) * 0.24],
    turn: [0, -turn, 0],
    stretch: [0.26, 0.12, 0.12],
  });
  const seedOf = (turn: number): Piece => ({
    geometry: BALL,
    at: [Math.cos(turn) * 0.27, 0.22, Math.sin(turn) * 0.27],
    stretch: [0.06, 0.04, 0.05],
  });
  const hub: Piece = { geometry: ROD, at: [0, 0.14, 0], stretch: [0.08, 0.16, 0.08] };
  return {
    parts: [
      partOf(paintOf("#6a3220"), [...map(turns, podOf), hub]),
      partOf(paintOf("#c08448", 0.5), map(turns, seedOf)),
    ],
  };
}

/** Kunyit: a knobbly rhizome with a few fingers, their cut ends bright orange. */
export function turmeric(): GoodModel {
  const finger = new CapsuleGeometry(0.09, 0.34, 4, 10);
  const fingers: Piece[] = [
    { geometry: finger, at: [0, 0.1, 0], turn: [0, 0, Math.PI / 2] },
    { geometry: finger, at: [0.16, 0.1, 0.17], turn: [0, -0.9, Math.PI / 2], stretch: [0.85, 0.7, 0.85] },
    { geometry: finger, at: [-0.14, 0.1, -0.17], turn: [0, -0.8, Math.PI / 2], stretch: [0.8, 0.65, 0.8] },
    { geometry: finger, at: [-0.12, 0.13, 0.16], turn: [0, 0.9, Math.PI / 2 - 0.2], stretch: [0.75, 0.55, 0.75] },
  ];
  const cutOf = (x: number, z: number): Piece => ({
    geometry: ROD,
    at: [x, 0.1, z],
    turn: [0, 0, Math.PI / 2],
    stretch: [0.08, 0.02, 0.08],
  });
  return {
    parts: [partOf(paintOf("#a86a2c"), fingers), partOf(paintOf("#e8a22c", 0.6), [cutOf(0.27, 0), cutOf(-0.27, 0)])],
  };
}
