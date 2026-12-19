import * as THREE from "three";
import { castArray, compact, filter, flatMap, forEach, map, times } from "lodash-es";
import type { KonigKnot } from "./tre-konig-math";
import { GROUND, TRUNK, banyanLayout, frameOf, type BanyanFrame } from "./tre-banyan-layout";
import { makeMarkSprite } from "./tre-banyan-label";
import { addAll } from "@/lib/three-add";

export const BARK = new THREE.Color(0x7a5a3c);

export interface KnotRig {
  readonly id: string;
  readonly mat: THREE.MeshStandardMaterial;
  readonly body: THREE.Mesh;
}

export interface TwigRig {
  /** The child the twig leads up to. */
  readonly id: string;
  readonly mat: THREE.MeshStandardMaterial;
}

export interface BanyanRig {
  readonly knots: KnotRig[];
  readonly twigs: TwigRig[];
  /** Knots the player may click (children of the tip, or the fan's first knots). */
  readonly targets: THREE.Object3D[];
  /** What the camera should keep in view, in canopy coordinates. */
  readonly frame: BanyanFrame;
}

export function addBanyanLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1b2a1f, 1.0));
  const sun = new THREE.DirectionalLight(0xffe2b8, 1.7);
  sun.position.set(4, 8, 5);
  const rim = new THREE.DirectionalLight(0x8fd4c8, 0.5);
  rim.position.set(-5, 3, -5);
  scene.add(sun, rim);
}

/** A tapered cylinder from one point to another. */
function makeTwig(from: THREE.Vector3, to: THREE.Vector3, radius: number, mat: THREE.Material) {
  const twig = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.75, radius, from.distanceTo(to), 8), mat);
  twig.position.copy(from).lerp(to, 0.5);
  twig.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  twig.castShadow = true;
  return twig;
}

/** The old trunk under the root knot, a few aerial roots and a small patch of grass. */
function makeFoot() {
  const grass = new THREE.MeshStandardMaterial({ color: 0x3f5f36, roughness: 0.95 });
  const bark = new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(GROUND, GROUND + 0.05, 0.1, 40), grass);
  ground.position.y = -TRUNK - 0.05;
  const trunk = makeTwig(new THREE.Vector3(0, -TRUNK, 0), new THREE.Vector3(0, 0, 0), 0.2, bark);
  const roots = times(7, (i) => {
    const a = (i / 7) * Math.PI * 2;
    return makeTwig(new THREE.Vector3(Math.cos(a) * 0.12, -TRUNK * 0.45, Math.sin(a) * 0.12), new THREE.Vector3(Math.cos(a) * 0.42, -TRUNK, Math.sin(a) * 0.42), 0.035, bark);
  });
  return [ground, trunk, ...roots];
}

const disposeMaterial = (material: THREE.Material) => {
  if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
  material.dispose();
};

/** Disposes everything inside the canopy (each rebuild makes fresh geometry, materials and labels). */
export function clearCanopy(canopy: THREE.Group) {
  const parts = flatMap(canopy.children, (part) => [part, ...part.children]);
  forEach(parts, (part) => {
    if (part instanceof THREE.Mesh) part.geometry.dispose();
    if (part instanceof THREE.Mesh || part instanceof THREE.Sprite) forEach(castArray(part.material), disposeMaterial);
  });
  canopy.clear();
}

/** Builds the visible part of the banyan: one knot per member, one twig per parent → child, marks on choices. */
export function fillCanopy(canopy: THREE.Group, knots: KonigKnot[], marks: Record<string, string>): BanyanRig {
  const spots = banyanLayout(knots);
  const vec = (id: string) => new THREE.Vector3(spots[id].x, spots[id].y, spots[id].z);
  addAll(canopy, ...makeFoot());

  const twigs = compact(
    map(knots, ({ parent, id, depth }) => {
      if (parent === null) return null;
      const mat = new THREE.MeshStandardMaterial({ color: BARK.clone(), roughness: 0.85 });
      canopy.add(makeTwig(vec(parent), vec(id), Math.max(0.035, 0.11 * 0.9 ** depth), mat));
      return { id, mat };
    })
  );
  const knotRigs = map(knots, ({ isChoice, id }) => {
    const mat = new THREE.MeshStandardMaterial({ color: BARK.clone(), roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(isChoice ? 0.2 : 0.14, 20, 14), mat);
    body.position.copy(vec(id));
    body.userData.knotId = id;
    body.castShadow = true;
    canopy.add(body);
    const mark = marks[id];
    if (mark !== undefined) {
      const sprite = makeMarkSprite(mark);
      sprite.position.copy(vec(id));
      canopy.add(sprite);
    }
    return { id, mat, body };
  });
  return {
    knots: knotRigs,
    twigs,
    targets: map(filter(knotRigs, ({ id }) => marks[id] !== undefined), "body"),
    frame: frameOf(knots, spots),
  };
}
