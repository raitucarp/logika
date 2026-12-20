import * as THREE from "three";
import { times } from "lodash-es";
import { makePulseMaterial } from "./shaders/effect-materials";
import { makeRisoMaterial, type RisoOptions } from "./shaders/riso-material";

const BEVEL_SHARE = 0.6;
const QUARTER_TURN = Math.PI / 2;

/** Mark an object as pickable and attach game data to it. */
export function pickable<Value extends THREE.Object3D>(
  target: Value,
  pickData: Readonly<Record<string, unknown>>
): Value {
  Object.assign(target.userData, { pick: true, ...pickData });
  return target;
}

export function shadowed<Value extends THREE.Object3D>(target: Value, castShadow = true, receiveShadow = true): Value {
  const assignChild = (child: THREE.Object3D) => Object.assign(child, { castShadow, receiveShadow });
  target.traverse(assignChild);
  return target;
}

/** Rectangle with rounded corners, centred on the origin. */
const roundedRectangle = (width: number, depth: number, radius: number) => {
  const right = width / 2;
  const top = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-right + radius, -top);
  shape.lineTo(right - radius, -top);
  shape.quadraticCurveTo(right, -top, right, -top + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(-right + radius, top);
  shape.quadraticCurveTo(-right, top, -right, top - radius);
  shape.lineTo(-right, -top + radius);
  shape.quadraticCurveTo(-right, -top, -right + radius, -top);
  return shape;
};

/** Rounded-edge block, the basic building piece of every board. */
export function makeBlock(width: number, height: number, depth: number, risoOptions: RisoOptions, bevel = 0.06) {
  const radius = Math.min(bevel, width / 2, depth / 2);
  const outline = roundedRectangle(width, depth, radius);
  const bevelSize = radius * BEVEL_SHARE;
  const extrusion = { depth: height, bevelEnabled: true, bevelSize, bevelThickness: bevelSize, bevelSegments: 2 };
  const geometry = new THREE.ExtrudeGeometry(outline, extrusion);
  geometry.rotateX(-QUARTER_TURN);
  const material = makeRisoMaterial(risoOptions);
  return shadowed(new THREE.Mesh(geometry, material));
}

/** A board of `cols × rows` tiles centred on integer coordinates, with a plinth. */
export function makeBoard(columns: number, rows: number, topColor: string, sideColor: string) {
  const centerX = (columns - 1) / 2;
  const centerZ = (rows - 1) / 2;
  const plinth = makeBlock(columns + 0.6, 0.5, rows + 0.6, { color: sideColor, halftone: 0.4 }, 0.18);
  plinth.position.set(centerX, -0.62, centerZ);
  const surfaceGeometry = new THREE.BoxGeometry(columns, 0.12, rows);
  const surfaceMaterial = makeRisoMaterial({ color: topColor, hasGrid: true, halftone: 0.22 });
  const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
  surface.position.set(centerX, -0.06, centerZ);
  surface.receiveShadow = true;
  const group = new THREE.Group();
  group.add(plinth, surface);
  return group;
}

/** Flat pulsing ring that marks a tile or object. */
export function makeMarker(color: string, radius = 0.42) {
  const ringGeometry = new THREE.RingGeometry(radius * 0.72, radius, 40);
  const pulseMaterial = makePulseMaterial(color);
  const ring = new THREE.Mesh(ringGeometry, pulseMaterial);
  ring.rotation.x = -QUARTER_TURN;
  ring.position.y = 0.02;
  ring.renderOrder = 2;
  return ring;
}

/** Low tropical tree for scenery: trunk plus stacked leaf cones. */
export function makeTree(leafColor: string, trunkColor: string, height = 1.4) {
  const stemGeometry = new THREE.CylinderGeometry(0.06, 0.09, height * 0.5, 8);
  const stemMaterial = makeRisoMaterial({ color: trunkColor });
  const stem = new THREE.Mesh(stemGeometry, stemMaterial);
  stem.position.y = height * 0.25;
  const createLeafCone = (tier: number) => {
    const coneGeometry = new THREE.ConeGeometry(0.42 - tier * 0.1, height * 0.38, 9);
    const coneMaterial = makeRisoMaterial({ color: leafColor, halftone: 0.45 });
    const cone = new THREE.Mesh(coneGeometry, coneMaterial);
    cone.position.y = height * (0.45 + tier * 0.18);
    return cone;
  };
  const leafCones = times(3, createLeafCone);
  const group = new THREE.Group();
  group.add(stem, ...leafCones);
  return shadowed(group);
}
