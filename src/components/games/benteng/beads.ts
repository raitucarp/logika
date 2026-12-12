import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine/types";

/**
 * Letter beads shared by words, looms and serpents. Each letter has its own
 * silhouette (0 = ring, 1 = bar, a = ball, b = cube, c = cone) so letters read
 * without colour.
 */
export interface BeadKit {
  geometry: (letter: string) => THREE.BufferGeometry;
  material: (letter: string) => THREE.Material;
  make: (letter: string, scale?: number) => THREE.Mesh;
  dispose: () => void;
}

const geometryOf = (letter: string): THREE.BufferGeometry =>
  match(letter)
    .with("0", () => new THREE.TorusGeometry(0.075, 0.032, 8, 18))
    .with("1", () => new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8))
    .with("a", () => new THREE.SphereGeometry(0.085, 14, 10))
    .with("b", () => new THREE.BoxGeometry(0.14, 0.14, 0.14))
    .with("c", () => new THREE.ConeGeometry(0.085, 0.18, 10))
    .otherwise(() => new THREE.OctahedronGeometry(0.09));

const colorOf = (letter: string, palette: GamePalette) =>
  match(letter)
    .with("0", () => palette.nila)
    .with("1", () => palette.gold)
    .with("a", () => palette.soga)
    .with("b", () => palette.sage)
    .with("c", () => palette.clay)
    .otherwise(() => palette.inkSoft);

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
    const known = materials.get(letter) ?? makeRisoMaterial({ color: colorOf(letter, palette), roughness: 0.5, halftone: 0.25 });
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
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
