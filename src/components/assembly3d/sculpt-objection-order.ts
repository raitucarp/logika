import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { placeObject, type ObjectionMaterials } from "./sculpt-objection-materials";

const STEP_X = [-0.45, -0.15, 0.15, 0.45];
const STEP_HEIGHT = [0.12, 0.24, 0.36, 0.48];

const createBead = (x: number, index: number) => new THREE.Vector3(x, 0.04 + STEP_HEIGHT[index] + 0.065, 0);

/** Part 1: a four-step teak stair 0 < 1 < 2 < 3; a gold arc joins every lower step to every higher one. */
export function makeOrderStair(materials: ObjectionMaterials) {
  const { darkTeak, teak, clay, teal, gold } = materials;
  const group = new THREE.Group();
  group.add(placeObject(new THREE.BoxGeometry(1.24, 0.04, 0.52), darkTeak, 0, 0.02, 0));
  const beads = map(STEP_X, createBead);
  const placeStairStep = (x: number, index: number) =>
    placeObject(
      new THREE.BoxGeometry(0.27, STEP_HEIGHT[index], 0.38),
      index % 2 === 0 ? teak : clay,
      x,
      0.04 + STEP_HEIGHT[index] / 2,
      0
    );
  const placeStepBead = ({ x, y, z }: THREE.Vector3) =>
    placeObject(new THREE.SphereGeometry(0.065, 20, 16), teal, x, y, z);
  group.add(...map(STEP_X, placeStairStep), ...map(beads, placeStepBead));
  const createArc = (index: number) => {
    const createOrderArc = (otherIndex: number) => {
      const firstVector = beads[index];
      const secondVector = beads[otherIndex];
      const lift = 0.14 + (otherIndex - index) * 0.09;
      const curve = new THREE.QuadraticBezierCurve3(
        firstVector,
        new THREE.Vector3(
          (firstVector.x + secondVector.x) / 2,
          Math.max(firstVector.y, secondVector.y) + lift,
          -0.04 * (otherIndex - index)
        ),
        secondVector
      );
      return [new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.011, 6, false), gold)];
    };
    return flatMap(range(index + 1, 4), createOrderArc);
  };
  const arcs = flatMap(range(4), createArc);
  group.add(...arcs);
  return group;
}

/** One open chest: the small cup holds the lone entry, the long tray holds both entries. */
function makeChest(materials: ObjectionMaterials, trim: THREE.Material, loneMaterial: THREE.Material) {
  const { darkTeak, teak, clay, cream, gold } = materials;
  const group = new THREE.Group();
  group.add(
    placeObject(new THREE.BoxGeometry(0.62, 0.22, 0.44), darkTeak, 0, 0.11, 0),
    placeObject(new THREE.BoxGeometry(0.64, 0.035, 0.46), trim, 0, 0.225, 0)
  );
  const lid = placeObject(new THREE.BoxGeometry(0.62, 0.04, 0.44), teak, 0, 0.36, -0.3);
  lid.rotation.x = -1.15;
  group.add(lid);

  const beadGeometry = new THREE.SphereGeometry(0.05, 18, 14);
  const cup = placeObject(new THREE.CylinderGeometry(0.075, 0.065, 0.07, 20), clay, -0.17, 0.278, 0.03);
  const tray = placeObject(new THREE.BoxGeometry(0.28, 0.05, 0.13), clay, 0.1, 0.268, 0.03);
  group.add(
    cup,
    tray,
    placeObject(beadGeometry, loneMaterial, -0.17, 0.34, 0.03),
    placeObject(beadGeometry, cream, 0.04, 0.33, 0.03),
    placeObject(beadGeometry, gold, 0.16, 0.33, 0.03)
  );
  return group;
}

/**
 * Part 2: twin chests R and S. Both store "first = cream bead, second = gold bead"; R puts the
 * first entry alone in the cup, S puts the second there. Same reading, different contents.
 */
export function makeTwinChests(materials: ObjectionMaterials) {
  const { coral, cream, teal, gold } = materials;
  const group = new THREE.Group();
  const firstChest = makeChest(materials, coral, cream);
  firstChest.position.x = -0.38;
  firstChest.rotation.y = 0.12;
  const secondChest = makeChest(materials, teal, gold);
  secondChest.position.x = 0.38;
  secondChest.rotation.y = -0.12;
  group.add(firstChest, secondChest);
  return group;
}
