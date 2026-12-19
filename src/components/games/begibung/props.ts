import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { ItemKind } from "./types";

/**
 * The things of a begibung feast, origin at the base, about 0.3 in radius:
 * a diner sitting cross-legged (men in a sapuk head cloth, women in a
 * kerudung), a plate of rice with a side dish, a clay finger bowl (kobokan)
 * of rippling water, a brass dulang tray on its foot, a woven tudung saji
 * cover, a striped seat mat (tikar) and a wooden turn tag of a list.
 */

const SKIN = "#b98563";
const CLAY = "#a4552f";
const BRASS = "#c9952f";
const SHIRTS = ["#2b2a30", "#1f5c6e", "#7d2f25", "#4f6b4a", "#5b3b5e", "#2b2a30"];
const DISHES = ["#d9862f", "#6d8f3a", "#b8452c", "#e0b84a", "#7a4a2a"];

const mesh = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3, extra: Partial<Parameters<typeof makeRisoMaterial>[0]> = {}) => {
  const mesh = new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone, ...extra }));
  mesh.position.y = y;
  return mesh;
};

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
    : mesh(new THREE.SphereGeometry(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), [nila, clay, sage][index % 3], 0.65, 0.3);
  const peak = isMan ? mesh(new THREE.ConeGeometry(0.035, 0.08, 6), soga, 0.77, 0.3) : null;
  if (peak) peak.position.z = 0.1;
  group.add(legs, torso, head, wear, ...(peak ? [peak] : []));
  return group;
}

function plate(index: number, palette: GamePalette) {
  const group = new THREE.Group();
  const dish = mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.05, 20), palette.paper, 0.025, 0.2);
  const rice = mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#f6f1e4", 0.05, 0.1);
  rice.position.x = -0.06;
  const side = mesh(new THREE.SphereGeometry(0.08, 10, 8), DISHES[index % DISHES.length], 0.07, 0.4);
  side.scale.y = 0.5;
  side.position.x = 0.11;
  group.add(dish, rice, side);
  return group;
}

function bowl(palette: GamePalette) {
  const group = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.21, 0.14, 0.18, 18), CLAY, 0.09, 0.45);
  const lip = mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), CLAY, 0.18, 0.4);
  lip.rotation.x = Math.PI / 2;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), makeWaterMaterial(palette.nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.165;
  group.add(body, lip, water);
  return group;
}

function tray(index: number) {
  const group = new THREE.Group();
  const foot = mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.18, 14), BRASS, 0.09, 0.3, { metalness: 0.5, roughness: 0.4 });
  const top = mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.05, 22), BRASS, 0.2, 0.3, { metalness: 0.5, roughness: 0.4 });
  const food = mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), DISHES[index % DISHES.length], 0.22, 0.4);
  group.add(foot, top, food);
  return group;
}

function cover(index: number, palette: GamePalette) {
  const { clay, gold, soga } = palette;
  const group = new THREE.Group();
  const cone = mesh(new THREE.ConeGeometry(0.28, 0.36, 20, 1, true), [clay, "#b98a4e", gold][index % 3], 0.22, 0.55);
  const rim = mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 22), soga, 0.04, 0.3);
  rim.rotation.x = Math.PI / 2;
  const knob = mesh(new THREE.SphereGeometry(0.04, 8, 6), soga, 0.41, 0.3);
  group.add(cone, rim, knob);
  return group;
}

function mat(palette: GamePalette) {
  const group = new THREE.Group();
  const base = mesh(new THREE.BoxGeometry(0.56, 0.04, 0.44), "#d8b878", 0.02, 0.45);
  const stripes = [-0.12, 0.12].map((z) => {
    const otherMesh = mesh(new THREE.BoxGeometry(0.56, 0.045, 0.05), palette.soga, 0.022, 0.3);
    otherMesh.position.z = z;
    return otherMesh;
  });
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
  const group = match(kind)
    .with("tamu", () => diner(index, palette, isShe))
    .with("piring", () => plate(index, palette))
    .with("kobokan", () => bowl(palette))
    .with("dulang", () => tray(index))
    .with("tudung", () => cover(index, palette))
    .with("tikar", () => mat(palette))
    .with("giliran", () => tag(palette))
    .exhaustive();
  return shadowed(group);
}

/** Fades an item (the far end of an endless row). */
export function fade(node: THREE.Object3D, opacity: number) {
  node.traverse((otherNode) => {
    if (!(otherNode instanceof THREE.Mesh)) return;
    const mats: THREE.Material[] = Array.isArray(otherNode.material) ? otherNode.material : [otherNode.material];
    mats.forEach((material) => {
      Object.assign(material, { transparent: true, opacity, depthWrite: opacity > 0.6 });
      if (material instanceof THREE.ShaderMaterial && material.uniforms.uOpacity) material.uniforms.uOpacity = { value: opacity };
    });
    otherNode.castShadow = false;
  });
}
