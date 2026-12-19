import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The batik tulis workshop in Pekalongan (site frame, flagged `noFrame`, so
 * the camera may crop it): a tiled floor, the wax pan on its clay stove with
 * steam, Mbok Darsih on her stool, Laras, Babah Liong by the papan, a drying
 * line of finished cloths and the dye-tinted river behind.
 */

const TILE = "#d8c3a0";
const CLAY = "#a4583a";
const IRON = "#2e2a28";

export interface SceneryRoom {
  x0: number;
  x1: number;
  /** Where Mbok Darsih sits with her wax pan, where Laras stands, where Babah Liong waits. */
  darsih: THREE.Vector3;
  laras: THREE.Vector3;
  liong: THREE.Vector3;
}

function waxPan(palette: GamePalette) {
  const group = new THREE.Group();
  const stove = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.36, 12), makeRisoMaterial({ color: CLAY, halftone: 0.4 })));
  stove.position.y = 0.18;
  const pan = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), makeRisoMaterial({ color: IRON, halftone: 0.2 })));
  pan.position.y = 0.66;
  const wax = new THREE.Mesh(new THREE.CircleGeometry(0.3, 18), makeRisoMaterial({ color: "#e3b448", emissive: "#8a5a12", emissiveIntensity: 0.4 }));
  wax.rotation.x = -Math.PI / 2;
  wax.position.y = 0.6;
  const steamMat = new THREE.MeshBasicMaterial({ color: palette.paper, transparent: true, opacity: 0.5, depthWrite: false });
  const steam = times(4, (i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.07 + i * 0.015, 8, 6), steamMat);
    s.userData.phase = i / 4;
    return s;
  });
  group.add(stove, pan, wax, ...steam);
  const tick = (elapsed: number) =>
    steam.forEach((s) => {
      const t = (elapsed * 0.45 + (s.userData.phase as number)) % 1;
      s.position.set(Math.sin(t * 7 + (s.userData.phase as number) * 9) * 0.08, 0.7 + t * 1.1, 0);
      s.scale.setScalar(0.6 + t);
    });
  return { group, tick };
}

function dryingLine(palette: GamePalette, x0: number, x1: number, z: number) {
  const group = new THREE.Group();
  const poleMat = makeRisoMaterial({ color: "#b89a5a" });
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.3, 7);
  const poles = map([x0, x1], (x) => {
    const p = shadowed(new THREE.Mesh(poleGeo, poleMat));
    p.position.set(x, 1.15, z);
    return p;
  });
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, x1 - x0, 4), poleMat);
  line.rotation.z = Math.PI / 2;
  line.position.set((x0 + x1) / 2, 2.2, z);
  const inks = [palette.soga, palette.nila, palette.gold, palette.sage, "#7d4f9a"];
  const n = Math.max(2, Math.floor((x1 - x0) / 1.6));
  const cloths = times(n, (i) => {
    const c = makeBlock(1.1, 1.3, 0.03, { color: inks[i % inks.length], halftone: 0.55, ink: palette.paper }, 0.02);
    c.position.set(x0 + ((i + 0.5) * (x1 - x0)) / n, 0.88, z);
    return c;
  });
  group.add(...poles, line, ...cloths);
  return group;
}

export function buildScenery(palette: GamePalette, room: SceneryRoom) {
  const group = new THREE.Group();
  const { x0, x1 } = room;
  const [z0, z1] = [-5.2, 3.6];
  const floor = makeBlock(x1 - x0, 0.3, z1 - z0, { color: TILE, halftone: 0.3, hasGrid: true, gridColor: "#b9a27c" }, 0.1);
  floor.position.set((x0 + x1) / 2, -0.3, (z0 + z1) / 2);
  const plinth = makeBlock(x1 - x0 + 0.3, 0.4, z1 - z0 + 0.3, { color: palette.clay, halftone: 0.45 }, 0.12);
  plinth.position.set((x0 + x1) / 2, -0.66, (z0 + z1) / 2);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1.6), makeWaterMaterial("#5b3f7a", palette.water, 0.9));
  river.rotation.x = -Math.PI / 2;
  river.position.set((x0 + x1) / 2, 0.02, z0 + 0.9);
  const pan = waxPan(palette);
  pan.group.position.copy(room.darsih).add(new THREE.Vector3(0.65, 0, 0.1));
  const stool = makeBlock(0.5, 0.26, 0.4, { color: "#6e4628", halftone: 0.4 });
  stool.position.copy(room.darsih);
  const darsih = makeFigure(palette.soga, palette.ink);
  darsih.position.copy(room.darsih).setY(0.1);
  const laras = makeFigure(palette.nila, palette.gold);
  laras.position.copy(room.laras);
  const liong = makeFigure(palette.paper, palette.ink, "#d8b48c");
  liong.position.copy(room.liong);
  const line = dryingLine(palette, x0 + 1, x1 - 1, -3.3);
  const trees = map([x0 + 0.8, x1 - 0.8], (x) => {
    const t = makeTree(palette.sage, palette.clay, 1.8);
    t.position.set(x, 0, -2.4);
    return t;
  });
  group.add(floor, plinth, river, pan.group, stool, darsih, laras, liong, line, ...trees);
  group.traverse((o) => void (o.userData.noFrame = true));
  const people = [darsih, laras, liong];
  const tick = (elapsed: number) => {
    pan.tick(elapsed);
    people.forEach((p, i) => void (p.rotation.y = Math.sin(elapsed * 0.7 + i * 2) * 0.25));
  };
  return { group, tick };
}
