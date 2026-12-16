import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/**
 * The beach of Majene around the pieces (never framed by the camera): sand,
 * a strip of wet sand, the animated sea of the Mandar bay behind with three
 * sandeq sailing in the distance, coconut palms, the race flags, and the
 * people of the story: Pua' Ramli by his boat, Indah by the law board,
 * Haruna by the planks.
 */

export interface Bounds {
  x0: number;
  x1: number;
  /** Behind the boat (the shoreline) and in front of the lowest plank. */
  zTop: number;
  zLow: number;
}

const SAND = "#ddc99d";
const WET = "#b9a57c";
const TRUNK = "#7d5a3a";

function palm(palette: GamePalette, lean: number) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 2, 7), makeRisoMaterial({ color: TRUNK, halftone: 0.4 }));
  trunk.position.set(lean * 0.15, 1, 0);
  trunk.rotation.z = -lean * 0.15;
  const leafMat = makeRisoMaterial({ color: palette.sage, halftone: 0.45 });
  const leafGeo = new THREE.ConeGeometry(0.13, 1.1, 4);
  leafGeo.scale(1, 1, 0.25);
  const leaves = map(range(6), (i) => {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    const a = (i / 6) * Math.PI * 2;
    leaf.position.set(lean * 0.3 + Math.cos(a) * 0.38, 1.95, Math.sin(a) * 0.38);
    leaf.rotation.set(Math.sin(a) * 1.2, -a, -Math.cos(a) * 1.2, "YXZ");
    return leaf;
  });
  addAll(group, trunk, ...leaves);
  return group;
}

function farBoat(palette: GamePalette, ink: string) {
  const group = new THREE.Group();
  const hull = makeBlock(1.1, 0.1, 0.16, { color: palette.paper, halftone: 0.3 }, 0.05);
  const floats = makeBlock(0.9, 0.04, 0.6, { color: ink, halftone: 0.3, transparent: true, opacity: 0.6 }, 0.02);
  const sailMat = makeRisoMaterial({ color: palette.paper, halftone: 0.2 });
  sailMat.side = THREE.DoubleSide;
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), sailMat);
  sail.position.set(0, 0.55, 0);
  sail.rotation.z = 0.25;
  addAll(group, hull, floats, sail);
  return group;
}

function flag(palette: GamePalette, ink: string) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.2, 6), makeRisoMaterial({ color: palette.inkSoft }));
  pole.position.y = 1.1;
  const cloth = makeRisoMaterial({ color: ink, halftone: 0.25 });
  cloth.side = THREE.DoubleSide;
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1), cloth);
  banner.position.set(0.12, 1.6, 0);
  addAll(group, pole, banner);
  return group;
}

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const w = b.x1 - b.x0;
  const cx = (b.x0 + b.x1) / 2;
  const sand = makeBlock(w + 14, 0.3, b.zLow - b.zTop + 10, { color: SAND, halftone: 0.3 }, 0.2);
  sand.position.set(cx, -0.31, (b.zTop + b.zLow) / 2 + 3);
  const wet = makeBlock(w + 14, 0.3, 0.9, { color: WET, halftone: 0.35 }, 0.1);
  wet.position.set(cx, -0.34, b.zTop - 2.4);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(w + 40, 30), makeWaterMaterial(palette.nila, palette.water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(cx, -0.1, b.zTop - 17);
  const boats = map([palette.soga, palette.gold, palette.sage], (ink, i) => {
    const fb = farBoat(palette, ink);
    fb.position.set(b.x0 + (w * (i + 0.5)) / 3, -0.05, b.zTop - 4 - i * 1.6);
    return fb;
  });
  const palms = map([b.x0 - 0.2, b.x0 - 1.4, b.x1 + 0.2, b.x1 + 1.4], (x, i) => {
    const p = palm(palette, i % 2 ? 1 : -1);
    p.position.set(x, 0, b.zTop - 0.6 + (i % 2) * (b.zLow - b.zTop) * 0.45);
    return p;
  });
  const flags = map([palette.soga, palette.gold, palette.nila], (ink, i) => {
    const f = flag(palette, ink);
    f.position.set(b.x1 + 0.9, 0, b.zTop + 0.8 + i * 0.9);
    return f;
  });
  const ramli = makeFigure(palette.soga, palette.paperDeep);
  ramli.position.set(b.x0 + 0.9, 0, b.zTop + 0.2);
  const indah = makeFigure(palette.nila, palette.gold);
  indah.position.set(b.x0 + 0.8, 0, (b.zTop + b.zLow) / 2 + 0.6);
  const haruna = makeFigure(palette.inkSoft, palette.ink);
  haruna.position.set(b.x1 + 0.3, 0, (b.zTop + b.zLow) / 2 + 1);
  [ramli, indah, haruna].forEach((f) => {
    f.scale.setScalar(0.9);
    f.traverse((o) => (o.castShadow = false));
  });
  addAll(group, sand, wet, sea, ...boats, ...palms, ...flags, ramli, indah, haruna);

  const tick = (elapsed: number) => {
    boats.forEach((fb, i) => {
      fb.position.x = b.x0 + (w * (i + 0.5)) / 3 + Math.sin(elapsed * 0.15 + i * 2) * 1.2;
      fb.rotation.z = Math.sin(elapsed * 1.3 + i) * 0.05;
    });
    ramli.rotation.y = 0.8 + Math.sin(elapsed * 0.5) * 0.3;
    indah.rotation.y = 1.8 + Math.sin(elapsed * 0.6 + 1) * 0.25;
    haruna.rotation.y = 2.4 + Math.sin(elapsed * 0.4 + 2) * 0.2;
  };
  return { group, tick };
}
