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

const mesh = (geo: THREE.BufferGeometry, color: string, y: number, halftone = 0.3, extra: Partial<Parameters<typeof makeRisoMaterial>[0]> = {}) => {
  const m = new THREE.Mesh(geo, makeRisoMaterial({ color, halftone, ...extra }));
  m.position.y = y;
  return m;
};

function diner(i: number, palette: GamePalette, she: boolean) {
  const g = new THREE.Group();
  const shirt = SHIRTS[i % SHIRTS.length];
  const legs = mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.14, 18), shirt, 0.07, 0.45);
  legs.scale.z = 0.8;
  const torso = mesh(new THREE.CapsuleGeometry(0.14, 0.2, 6, 12), shirt, 0.36, 0.35);
  const head = mesh(new THREE.SphereGeometry(0.115, 16, 12), SKIN, 0.64, 0.2);
  const man = !she;
  const wear = man
    ? mesh(new THREE.CylinderGeometry(0.125, 0.12, 0.07, 14), [palette.soga, palette.gold, palette.nila][i % 3], 0.72, 0.4)
    : mesh(new THREE.SphereGeometry(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), [palette.nila, palette.clay, palette.sage][i % 3], 0.65, 0.3);
  const peak = man ? mesh(new THREE.ConeGeometry(0.035, 0.08, 6), palette.soga, 0.77, 0.3) : null;
  if (peak) peak.position.z = 0.1;
  g.add(legs, torso, head, wear, ...(peak ? [peak] : []));
  return g;
}

function plate(i: number, palette: GamePalette) {
  const g = new THREE.Group();
  const dish = mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.05, 20), palette.paper, 0.025, 0.2);
  const rice = mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#f6f1e4", 0.05, 0.1);
  rice.position.x = -0.06;
  const side = mesh(new THREE.SphereGeometry(0.08, 10, 8), DISHES[i % DISHES.length], 0.07, 0.4);
  side.scale.y = 0.5;
  side.position.x = 0.11;
  g.add(dish, rice, side);
  return g;
}

function bowl(palette: GamePalette) {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.21, 0.14, 0.18, 18), CLAY, 0.09, 0.45);
  const lip = mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), CLAY, 0.18, 0.4);
  lip.rotation.x = Math.PI / 2;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), makeWaterMaterial(palette.nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.165;
  g.add(body, lip, water);
  return g;
}

function tray(i: number) {
  const g = new THREE.Group();
  const foot = mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.18, 14), BRASS, 0.09, 0.3, { metalness: 0.5, roughness: 0.4 });
  const top = mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.05, 22), BRASS, 0.2, 0.3, { metalness: 0.5, roughness: 0.4 });
  const food = mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), DISHES[i % DISHES.length], 0.22, 0.4);
  g.add(foot, top, food);
  return g;
}

function cover(i: number, palette: GamePalette) {
  const g = new THREE.Group();
  const cone = mesh(new THREE.ConeGeometry(0.28, 0.36, 20, 1, true), [palette.clay, "#b98a4e", palette.gold][i % 3], 0.22, 0.55);
  const rim = mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 22), palette.soga, 0.04, 0.3);
  rim.rotation.x = Math.PI / 2;
  const knob = mesh(new THREE.SphereGeometry(0.04, 8, 6), palette.soga, 0.41, 0.3);
  g.add(cone, rim, knob);
  return g;
}

function mat(palette: GamePalette) {
  const g = new THREE.Group();
  const base = mesh(new THREE.BoxGeometry(0.56, 0.04, 0.44), "#d8b878", 0.02, 0.45);
  const stripes = [-0.12, 0.12].map((z) => {
    const s = mesh(new THREE.BoxGeometry(0.56, 0.045, 0.05), palette.soga, 0.022, 0.3);
    s.position.z = z;
    return s;
  });
  g.add(base, ...stripes);
  return g;
}

function tag(palette: GamePalette) {
  const g = new THREE.Group();
  const foot = mesh(new THREE.BoxGeometry(0.34, 0.05, 0.2), "#6b3f24", 0.025, 0.35);
  const leaf = mesh(new THREE.BoxGeometry(0.3, 0.28, 0.04), "#e8cf8f", 0.19, 0.35);
  const band = mesh(new THREE.BoxGeometry(0.3, 0.04, 0.045), palette.soga, 0.27, 0.3);
  g.add(foot, leaf, band);
  return g;
}

/** A feast item of a kind; `i` varies colours along a row. */
export function makeItem(kind: ItemKind, i: number, palette: GamePalette, she = i % 2 === 1): THREE.Group {
  const g = match(kind)
    .with("tamu", () => diner(i, palette, she))
    .with("piring", () => plate(i, palette))
    .with("kobokan", () => bowl(palette))
    .with("dulang", () => tray(i))
    .with("tudung", () => cover(i, palette))
    .with("tikar", () => mat(palette))
    .with("giliran", () => tag(palette))
    .exhaustive();
  return shadowed(g);
}

/** Fades an item (the far end of an endless row). */
export function fade(obj: THREE.Object3D, opacity: number) {
  obj.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const mats: THREE.Material[] = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      Object.assign(m, { transparent: true, opacity, depthWrite: opacity > 0.6 });
      if (m instanceof THREE.ShaderMaterial && m.uniforms.uOpacity) m.uniforms.uOpacity = { value: opacity };
    });
    o.castShadow = false;
  });
}
