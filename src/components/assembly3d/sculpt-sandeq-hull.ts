import * as THREE from "three";
import { clamp, forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { paintedSides, rodMesh } from "./sculpt-sandeq-hull-helpers";

/** Materials a sandeq needs besides its painted sides: bamboo for the outriggers, wood, and sailcloth. */
export interface SandeqHullMaterials {
  readonly bamboo: THREE.Material;
  readonly wood: THREE.Material;
  readonly cloth: THREE.Material;
}

/** A sandeq's proportions: long, very narrow, and shallow (half-length, beam, depth amidships). */
export interface HullSize {
  readonly half: number;
  readonly beam: number;
}

/** A round rod (bamboo, a boom, a mast) from one point to another. */
export const rod = rodMesh;

/**
 * The hull: a side profile with a rising bow (+x) and stern, extruded across the beam, then pinched towards both
 * ends and towards the keel, so it reads as the slender V-hull of a Mandar sandeq. Keel at y = 0, centred on x and z.
 */
export function sandeqHullGeometry({ half, beam }: HullSize) {
  const shape = new THREE.Shape();
  shape.moveTo(-half - 0.1, 0.46);
  shape.quadraticCurveTo(-half * 0.55, -0.02, 0, 0);
  shape.quadraticCurveTo(half * 0.55, -0.02, half + 0.2, 0.54);
  shape.lineTo(half + 0.12, 0.58);
  shape.quadraticCurveTo(0, 0.26, -half - 0.16, 0.5);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: beam, bevelEnabled: false, curveSegments: 24 });
  geometry.translate(0, 0, -beam / 2);
  const position = geometry.attributes.position;
  const pinchHullVertex = (index: number) => {
    const x = position.getX(index);
    const y = position.getY(index);
    const ends = Math.sqrt(Math.max(0.03, 1 - (x / (half + 0.2)) ** 4));
    const keel = 0.3 + 0.7 * clamp(y / 0.32, 0, 1);
    position.setZ(index, position.getZ(index) * ends * keel);
  };
  forEach(range(position.count), pinchHullVertex);
  geometry.computeVertexNormals();
  return geometry;
}

/** The hull: painted sides, a wooden deck and keel (the extrusion's walls). Keel at y = 0. */
export function makeHull(materials: SandeqHullMaterials, size: HullSize) {
  const body = new THREE.Mesh(sandeqHullGeometry(size), [paintedSides(), materials.wood]);
  body.castShadow = true;
  body.receiveShadow = true;
  return addAll(new THREE.Group(), body);
}

/**
 * The two outriggers (palatto) of bamboo floats, each tied to the hull by two curved booms (baratang) running
 * from the deck down to the floats. `deck` is the boom's height at the hull; the floats ride at `floatY`.
 */
export function makeOutriggers(
  materials: SandeqHullMaterials,
  half: number,
  side: number,
  deck: number,
  floatY: number
) {
  const { bamboo, wood } = materials;
  const group = new THREE.Group();
  const addOutriggerFloat = (otherSide: number) => {
    group.add(
      rod(
        new THREE.Vector3(-half * 0.72, floatY, otherSide * side),
        new THREE.Vector3(half * 0.72, floatY, otherSide * side),
        0.055,
        bamboo
      )
    );
    const addCurvedBoom = (boomRatio: number) => {
      const x = boomRatio * half;
      const knee = new THREE.Vector3(x, deck + 0.05, otherSide * side * 0.55);
      addAll(
        group,
        rod(new THREE.Vector3(x, deck, 0), knee, 0.035, wood),
        rod(knee, new THREE.Vector3(x, floatY + 0.04, otherSide * side), 0.035, wood)
      );
    };
    forEach([-0.36, 0.36], addCurvedBoom);
  };
  forEach([-1, 1], addOutriggerFloat);
  return group;
}

/** The mast stepped at `mastX`, with the sail furled along a boom slanting aft, as it waits for the inspection. */
export function makeMast(materials: SandeqHullMaterials, mastX: number, deck: number, top: number) {
  const { cloth, wood } = materials;
  const group = new THREE.Group();
  const foot = new THREE.Vector3(mastX, deck, 0);
  const boomFrom = new THREE.Vector3(mastX, deck + 0.28, 0);
  const boomTo = new THREE.Vector3(mastX - 2.1, deck + 0.55, 0);
  const furl = rod(boomFrom.clone().lerp(boomTo, 0.06), boomFrom.clone().lerp(boomTo, 0.94), 0.07, cloth);
  const stretchMastStay = (side: number) =>
    rod(new THREE.Vector3(mastX, top - 0.05, 0), new THREE.Vector3(mastX + 0.25, deck, side * 0.22), 0.006, wood);
  return addAll(
    group,
    rod(foot, new THREE.Vector3(mastX, top, 0), 0.035, wood),
    rod(boomFrom, boomTo, 0.025, wood),
    furl,
    ...map([-1, 1], stretchMastStay)
  );
}

/** A sawhorse trestle across the beam: a top bar along z on two splayed pairs of legs. Origin on the sand. */
export function makeTrestle(material: THREE.Material, height: number, width: number) {
  const group = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, width), material);
  bar.position.y = height - 0.035;
  group.add(bar);
  const addTrestleLegPair = (side: number) => {
    const addOtherSide = (otherSide: number) =>
      group.add(
        rod(
          new THREE.Vector3(0, height - 0.06, side * width * 0.38),
          new THREE.Vector3(otherSide * 0.16, 0, side * width * 0.45),
          0.025,
          material
        )
      );
    return forEach([-1, 1], addOtherSide);
  };
  forEach([-1, 1], addTrestleLegPair);
  return group;
}
