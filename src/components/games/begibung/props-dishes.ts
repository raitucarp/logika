import * as THREE from "three";
import { makeRisoMaterial, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";

const CLAY = "#a4552f";

const BRASS = "#c9952f";

const DISHES = ["#d9862f", "#6d8f3a", "#b8452c", "#e0b84a", "#7a4a2a"];

export const mesh = (
  geometry: THREE.BufferGeometry,
  color: string,
  y: number,
  halftone = 0.3,
  extra: Partial<Parameters<typeof makeRisoMaterial>[0]> = {}
) => {
  const mesh = new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone, ...extra }));
  mesh.position.y = y;
  return mesh;
};

export function plate(index: number, palette: GamePalette) {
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

export function bowl(palette: GamePalette) {
  const group = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.21, 0.14, 0.18, 18), CLAY, 0.09, 0.45);
  const lip = mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), CLAY, 0.18, 0.4);
  lip.rotation.x = Math.PI / 2;
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 20),
    makeWaterMaterial(palette.nila, palette.water, 0.95)
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.165;
  group.add(body, lip, water);
  return group;
}

export function tray(index: number) {
  const group = new THREE.Group();
  const foot = mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.18, 14), BRASS, 0.09, 0.3, {
    metalness: 0.5,
    roughness: 0.4,
  });
  const top = mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.05, 22), BRASS, 0.2, 0.3, {
    metalness: 0.5,
    roughness: 0.4,
  });
  const food = mesh(
    new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    DISHES[index % DISHES.length],
    0.22,
    0.4
  );
  group.add(foot, top, food);
  return group;
}

export function cover(index: number, palette: GamePalette) {
  const { clay, gold, soga } = palette;
  const group = new THREE.Group();
  const cone = mesh(new THREE.ConeGeometry(0.28, 0.36, 20, 1, true), [clay, "#b98a4e", gold][index % 3], 0.22, 0.55);
  const rim = mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 22), soga, 0.04, 0.3);
  rim.rotation.x = Math.PI / 2;
  const knob = mesh(new THREE.SphereGeometry(0.04, 8, 6), soga, 0.41, 0.3);
  group.add(cone, rim, knob);
  return group;
}
