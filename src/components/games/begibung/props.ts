import * as THREE from "three";
import { match } from "ts-pattern";
import { shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { ItemKind } from "./types";
import { bowl, cover, mesh, plate, tray } from "./props-dishes";

/**
 * The things of a begibung feast, origin at the base, about 0.3 in radius:
 * a diner sitting cross-legged (men in a sapuk head cloth, women in a
 * kerudung), a plate of rice with a side dish, a clay finger bowl (kobokan)
 * of rippling water, a brass dulang tray on its foot, a woven tudung saji
 * cover, a striped seat mat (tikar) and a wooden turn tag of a list.
 */

const SKIN = "#b98563";
const SHIRTS = ["#2b2a30", "#1f5c6e", "#7d2f25", "#4f6b4a", "#5b3b5e", "#2b2a30"];

function diner(index: number, palette: GamePalette, isShe: boolean) {
  const { soga, gold, nila, clay, sage } = palette;
  const group = new THREE.Group();
  const shirt = SHIRTS[index % SHIRTS.length];
  const legs = mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.14, 18), shirt, 0.07, 0.45);
  legs.scale.z = 0.8;
  const torso = mesh(new THREE.CapsuleGeometry(0.14, 0.2, 6, 12), shirt, 0.36, 0.35);
  const head = mesh(new THREE.SphereGeometry(0.115, 16, 12), SKIN, 0.64, 0.2);
  const isMan = !isShe;
  const wear = isMan
    ? mesh(new THREE.CylinderGeometry(0.125, 0.12, 0.07, 14), [soga, gold, nila][index % 3], 0.72, 0.4)
    : mesh(
        new THREE.SphereGeometry(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
        [nila, clay, sage][index % 3],
        0.65,
        0.3
      );
  const peak = isMan ? mesh(new THREE.ConeGeometry(0.035, 0.08, 6), soga, 0.77, 0.3) : null;
  if (peak) peak.position.z = 0.1;
  group.add(legs, torso, head, wear, ...(peak ? [peak] : []));
  return group;
}

function material(palette: GamePalette) {
  const group = new THREE.Group();
  const base = mesh(new THREE.BoxGeometry(0.56, 0.04, 0.44), "#d8b878", 0.02, 0.45);
  const createStripe = (z: number) => {
    const otherMesh = mesh(new THREE.BoxGeometry(0.56, 0.045, 0.05), palette.soga, 0.022, 0.3);
    otherMesh.position.z = z;
    return otherMesh;
  };
  const stripes = [-0.12, 0.12].map(createStripe);
  group.add(base, ...stripes);
  return group;
}

function tag(palette: GamePalette) {
  const group = new THREE.Group();
  const foot = mesh(new THREE.BoxGeometry(0.34, 0.05, 0.2), "#6b3f24", 0.025, 0.35);
  const leaf = mesh(new THREE.BoxGeometry(0.3, 0.28, 0.04), "#e8cf8f", 0.19, 0.35);
  const band = mesh(new THREE.BoxGeometry(0.3, 0.04, 0.045), palette.soga, 0.27, 0.3);
  group.add(foot, leaf, band);
  return group;
}

/** A feast item of a kind; `i` varies colours along a row. */
export function makeItem(kind: ItemKind, index: number, palette: GamePalette, isShe = index % 2 === 1): THREE.Group {
  const whenTamu = () => diner(index, palette, isShe);
  const whenPiring = () => plate(index, palette);
  const whenKobokan = () => bowl(palette);
  const whenDulang = () => tray(index);
  const whenTudung = () => cover(index, palette);
  const whenTikar = () => material(palette);
  const whenGiliran = () => tag(palette);
  const group = match(kind)
    .with("tamu", whenTamu)
    .with("piring", whenPiring)
    .with("kobokan", whenKobokan)
    .with("dulang", whenDulang)
    .with("tudung", whenTudung)
    .with("tikar", whenTikar)
    .with("giliran", whenGiliran)
    .exhaustive();
  return shadowed(group);
}

/** Fades an item (the far end of an endless row). */
export function fade(node: THREE.Object3D, opacity: number) {
  const fadeMesh = (otherNode: THREE.Object3D) => {
    if (!(otherNode instanceof THREE.Mesh)) return;
    const materials: THREE.Material[] = Array.isArray(otherNode.material) ? otherNode.material : [otherNode.material];
    const fadeMaterial = (material: THREE.Material) => {
      Object.assign(material, { transparent: true, opacity, depthWrite: opacity > 0.6 });
      if (material instanceof THREE.ShaderMaterial && material.uniforms.uOpacity)
        material.uniforms.uOpacity = { value: opacity };
    };
    materials.forEach(fadeMaterial);
    otherNode.castShadow = false;
  };
  node.traverse(fadeMesh);
}
