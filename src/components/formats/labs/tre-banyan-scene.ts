import * as THREE from "three";
import { compact, filter, flatMap, forEach, map, times } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import type { KonigKnot } from "./tre-konig-math";
import { banyanLayout, fitScale } from "./tre-banyan-layout";

export const BARK = new THREE.Color(0x7a5a3c);
/** Top of the old trunk, where the root knot of the tree sits. */
const CROWN_BASE = 0.55;

export interface KnotRig {
  id: string;
  mat: THREE.MeshStandardMaterial;
  body: THREE.Mesh;
}

export interface TwigRig {
  /** The child the twig leads up to. */
  id: string;
  mat: THREE.MeshStandardMaterial;
}

export interface BanyanRig {
  knots: KnotRig[];
  twigs: TwigRig[];
  /** Knots the player may click (children of the tip, or the fan's first knots). */
  targets: THREE.Object3D[];
  canopy: THREE.Group;
}

export function addBanyanLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1b2a1f, 1.0));
  const sun = new THREE.DirectionalLight(0xffe2b8, 1.7);
  sun.position.set(4, 8, 5);
  const rim = new THREE.DirectionalLight(0x8fd4c8, 0.5);
  rim.position.set(-5, 3, -5);
  scene.add(sun, rim);
}

/** The village square: a grassy mound, the old banyan trunk and a curtain of aerial roots. */
export function buildBanyanBase(root: THREE.Group) {
  const grass = new THREE.MeshStandardMaterial({ color: 0x3f5f36, roughness: 0.95 });
  const bark = new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.2, 48), grass);
  ground.position.y = -0.1;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, CROWN_BASE, 14), bark);
  trunk.position.y = CROWN_BASE / 2;
  const roots = times(9, (i) => {
    const a = (i / 9) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.6, 6), bark);
    r.position.set(Math.cos(a) * 0.42, 0.28, Math.sin(a) * 0.42);
    r.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
    return r;
  });
  root.add(ground, trunk, ...roots);
}

/** A twig: a tapered cylinder from the parent knot up to the child knot. */
function makeTwig(from: THREE.Vector3, to: THREE.Vector3, radius: number, mat: THREE.Material) {
  const len = from.distanceTo(to);
  const twig = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.7, radius, len, 8), mat);
  twig.position.copy(from).lerp(to, 0.5);
  twig.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  twig.castShadow = true;
  return twig;
}

/** Disposes everything inside the canopy (each rebuild makes fresh geometry, materials and labels). */
export function clearCanopy(canopy: THREE.Group) {
  const meshes = flatMap(canopy.children, (c) => [c, ...c.children]) as THREE.Mesh[];
  forEach(meshes, (m) => {
    if (!(m instanceof THREE.Sprite)) m.geometry?.dispose();
    const mat = m.material as THREE.MeshStandardMaterial | undefined;
    mat?.map?.dispose();
    mat?.dispose();
  });
  canopy.clear();
}

/** Builds the visible part of the banyan: one knot per member, one twig per parent → child, tags on choices. */
export function fillCanopy(canopy: THREE.Group, knots: KonigKnot[], tags: Record<string, string>): BanyanRig {
  const spots = banyanLayout(knots);
  const vec = (id: string) => new THREE.Vector3(spots[id].x, spots[id].y, spots[id].z);
  canopy.scale.setScalar(fitScale(spots, 2.4, 3.5));
  canopy.position.set(0, CROWN_BASE, 0);

  const twigs = compact(
    map(knots, (k) => {
      if (k.parent === null) return null;
      const mat = new THREE.MeshStandardMaterial({ color: BARK.clone(), roughness: 0.85 });
      canopy.add(makeTwig(vec(k.parent), vec(k.id), 0.07 * 0.82 ** k.depth, mat));
      return { id: k.id, mat };
    })
  );
  const knotRigs = map(knots, (k) => {
    const mat = new THREE.MeshStandardMaterial({ color: BARK.clone(), roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.1 * 0.86 ** k.depth + (k.choice ? 0.05 : 0), 18, 12), mat);
    body.position.copy(vec(k.id));
    body.userData.knotId = k.id;
    body.castShadow = true;
    canopy.add(body);
    const tag = tags[k.id];
    if (tag !== undefined) {
      const sprite = makeLabelSprite(tag, "#1d2a22", "#f6f0e4");
      sprite.scale.set(0.5, 0.25, 1);
      sprite.position.copy(vec(k.id)).add(new THREE.Vector3(0, 0.26, 0));
      canopy.add(sprite);
    }
    return { id: k.id, mat, body };
  });
  return { knots: knotRigs, twigs, targets: map(filter(knotRigs, (r) => tags[r.id] !== undefined), "body"), canopy };
}
