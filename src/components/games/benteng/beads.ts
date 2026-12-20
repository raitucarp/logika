import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine/types";
import { constant } from "lodash-es";

/**
 * Letter beads shared by words, looms and serpents. Each letter has its own
 * silhouette (0 = ring, 1 = bar, a = ball, b = cube, c = cone) so letters read
 * without colour.
 */
export interface BeadKit {
  readonly geometry: (letter: string) => THREE.BufferGeometry;
  readonly material: (letter: string) => THREE.Material;
  readonly make: (letter: string, scale?: number) => THREE.Mesh;
  readonly dispose: () => void;
}

const createRingBead = () => new THREE.TorusGeometry(0.075, 0.032, 8, 18);
const createBarBead = () => new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8);
const createBallBead = () => new THREE.SphereGeometry(0.085, 14, 10);
const createCubeBead = () => new THREE.BoxGeometry(0.14, 0.14, 0.14);
const createConeBead = () => new THREE.ConeGeometry(0.085, 0.18, 10);
const otherwiseOctahedronBead = () => new THREE.OctahedronGeometry(0.09);

const geometryOf = (letter: string): THREE.BufferGeometry =>
  match(letter)
    .with("0", createRingBead)
    .with("1", createBarBead)
    .with("a", createBallBead)
    .with("b", createCubeBead)
    .with("c", createConeBead)
    .otherwise(otherwiseOctahedronBead);

const colorOf = (letter: string, { nila, gold, soga, sage, clay, inkSoft }: GamePalette) =>
  match(letter)
    .with("0", constant(nila))
    .with("1", constant(gold))
    .with("a", constant(soga))
    .with("b", constant(sage))
    .with("c", constant(clay))
    .otherwise(constant(inkSoft));

const disposeGeometry = (geometry: THREE.BufferGeometry) => geometry.dispose();
const disposeMaterial = (material: THREE.Material) => material.dispose();

export function createBeadKit(palette: GamePalette): BeadKit {
  const geometries = new Map<string, THREE.BufferGeometry>();
  const materials = new Map<string, THREE.Material>();
  const geometry = (letter: string) => {
    const known = geometries.get(letter) ?? geometryOf(letter);
    known.userData.shared = true;
    geometries.set(letter, known);
    return known;
  };
  const material = (letter: string) => {
    const known =
      materials.get(letter) ?? makeRisoMaterial({ color: colorOf(letter, palette), roughness: 0.5, halftone: 0.25 });
    known.userData.shared = true;
    materials.set(letter, known);
    return known;
  };
  const make = (letter: string, scale = 1) => {
    const mesh = new THREE.Mesh(geometry(letter), material(letter));
    mesh.scale.setScalar(scale);
    mesh.castShadow = true;
    return mesh;
  };
  return {
    geometry,
    material,
    make,
    dispose: () => {
      geometries.forEach(disposeGeometry);
      materials.forEach(disposeMaterial);
    },
  };
}
