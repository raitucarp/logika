import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { DOORS, FLOOR_Y, GAP, HOP, WALL_Z, numberStrip, turnOf, type BetangMaterials } from "./sculpt-betang-materials";
import { figure } from "./sculpt-betang-stair";

/** Height and depth of the line Tingang runs along, in front of the doors. */
export const RUN_Y = FLOOR_Y + 0.02;
export const RUN_Z = 0.12;
/** Lamps hang over the doors; the turn plank sits just above them. */
export const LAMP_Y = FLOOR_Y + 0.64;

/** A hop from door a to door b: a thin tube arching higher the farther it reaches. */
function hopArc(material: THREE.Material, first: number, second: number) {
  const from = new THREE.Vector3(first * GAP, RUN_Y, RUN_Z);
  const to = new THREE.Vector3(second * GAP, RUN_Y, RUN_Z);
  const mid = from
    .clone()
    .add(to)
    .multiplyScalar(0.5)
    .add(new THREE.Vector3(0, 0.18 + Math.abs(second - first) * GAP * 0.14, 0.04 * (second - first)));
  return new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 32, 0.012, 6, false),
    material
  );
}

/**
 * Step 4 · Tingang's hops across the staircase in the order 0, 1, −1, 2, −2, …: f(n) = (−1)ⁿ⌈(n − 1)/2⌉.
 * Each arc lands on the next door of the list; a small footmark marks every landing, and Tingang is mid-hop.
 */
export function makeHopTrail(materials: BetangMaterials) {
  const { path, ribbonTeal, clothTeal } = materials;
  const group = new THREE.Group();
  const addIndex = (index: number) => group.add(hopArc(path, HOP[index], HOP[index + 1]));
  forEach(range(0, HOP.length - 1), addIndex);
  const placeLandingMark = (doorNumber: number) => {
    const mark = place(
      new THREE.CylinderGeometry(0.05, 0.05, 0.006, 16),
      ribbonTeal,
      doorNumber * GAP,
      RUN_Y - 0.01,
      RUN_Z
    );
    group.add(mark);
  };
  forEach(HOP, placeLandingMark);
  const tingang = figure(materials, clothTeal, 0x1b1b1b, false);
  tingang.position.set(0.5 * GAP, RUN_Y + 0.24, RUN_Z + 0.1);
  tingang.rotation.y = Math.PI / 2;
  group.add(tingang);
  return group;
}

const formatDoorTurn = (door: number) => String(turnOf(door));

/**
 * Step 5 · a lamp lit over every door, and under the lamps a plank with each door's turn in the hop order:
 * 9, 7, 5, 3, 1, 2, 4, 6, 8 for doors −4 … 4. Every family is reached at a finite turn: f is surjective.
 */
export function makeTurnLamps(materials: BetangMaterials) {
  const { iron, lamp, gold } = materials;
  const group = new THREE.Group();
  const placeDoorLamp = (door: number) => {
    const x = door * GAP;
    group.add(place(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), iron, x, LAMP_Y + 0.08, WALL_Z + 0.06));
    group.add(place(new THREE.SphereGeometry(0.035, 14, 10), lamp, x, LAMP_Y + 0.02, WALL_Z + 0.06));
    group.add(place(new THREE.TorusGeometry(0.03, 0.006, 6, 16), gold, x, LAMP_Y + 0.05, WALL_Z + 0.06));
  };
  forEach(DOORS, placeDoorLamp);
  const turns = numberStrip(map(DOORS, formatDoorTurn), "#3b2a1e", "#ebc163", GAP, 0.08);
  turns.position.set(0, LAMP_Y + 0.15, WALL_Z + 0.012);
  group.add(turns);
  return group;
}
