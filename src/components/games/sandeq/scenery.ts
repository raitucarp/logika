import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

type BoatIndex = 0 | 1 | 2;

type PalmIndex = 0 | 1 | 2 | 3;

/**
 * The beach of Majene around the pieces (never framed by the camera): sand,
 * a strip of wet sand, the animated sea of the Mandar bay behind with three
 * sandeq sailing in the distance, coconut palms, the race flags, and the
 * people of the story: Pua' Ramli by his boat, Indah by the law board,
 * Haruna by the planks.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  /** Behind the boat (the shoreline) and in front of the lowest plank. */
  readonly zTop: number;
  readonly zLow: number;
}

const SAND = "#ddc99d";
const WET = "#b9a57c";
const TRUNK = "#7d5a3a";

function palm(palette: GamePalette, lean: number) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 2, 7),
    makeRisoMaterial({ color: TRUNK, halftone: 0.4 })
  );
  trunk.position.set(lean * 0.15, 1, 0);
  trunk.rotation.z = -lean * 0.15;
  const leafMaterial = makeRisoMaterial({ color: palette.sage, halftone: 0.45 });
  const leafGeometry = new THREE.ConeGeometry(0.13, 1.1, 4);
  leafGeometry.scale(1, 1, 0.25);
  const createLeave = (index: number) => {
    const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
    const angle = (index / 6) * Math.PI * 2;
    leaf.position.set(lean * 0.3 + Math.cos(angle) * 0.38, 1.95, Math.sin(angle) * 0.38);
    leaf.rotation.set(Math.sin(angle) * 1.2, -angle, -Math.cos(angle) * 1.2, "YXZ");
    return leaf;
  };
  const leaves = map(range(6), createLeave);
  addAll(group, trunk, ...leaves);
  return group;
}

function farBoat(palette: GamePalette, ink: string) {
  const { paper } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(1.1, 0.1, 0.16, { color: paper, halftone: 0.3 }, 0.05);
  const floats = makeBlock(0.9, 0.04, 0.6, { color: ink, halftone: 0.3, transparent: true, opacity: 0.6 }, 0.02);
  const sailMaterial = makeRisoMaterial({ color: paper, halftone: 0.2 });
  sailMaterial.side = THREE.DoubleSide;
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), sailMaterial);
  sail.position.set(0, 0.55, 0);
  sail.rotation.z = 0.25;
  addAll(group, hull, floats, sail);
  return group;
}

function flag(palette: GamePalette, ink: string) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 2.2, 6),
    makeRisoMaterial({ color: palette.inkSoft })
  );
  pole.position.y = 1.1;
  const cloth = makeRisoMaterial({ color: ink, halftone: 0.25 });
  cloth.side = THREE.DoubleSide;
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1), cloth);
  banner.position.set(0.12, 1.6, 0);
  addAll(group, pole, banner);
  return group;
}

const setNodeCastShadow = (node: THREE.Object3D) => (node.castShadow = false);
const shrinkFigure = (group: THREE.Group) => {
  group.scale.setScalar(0.9);
  group.traverse(setNodeCastShadow);
};

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { nila, water, soga, gold, sage, paperDeep, inkSoft } = palette;
  const { x1, x0, zLow, zTop } = bounds;
  const group = new THREE.Group();
  const width = x1 - x0;
  const centerX = (x0 + x1) / 2;
  const sand = makeBlock(width + 14, 0.3, zLow - zTop + 10, { color: SAND, halftone: 0.3 }, 0.2);
  sand.position.set(centerX, -0.31, (zTop + zLow) / 2 + 3);
  const wet = makeBlock(width + 14, 0.3, 0.9, { color: WET, halftone: 0.35 }, 0.1);
  wet.position.set(centerX, -0.34, zTop - 2.4);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(width + 40, 30), makeWaterMaterial(nila, water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(centerX, -0.1, zTop - 17);
  const createBoat = (ink: string, index: BoatIndex) => {
    const group = farBoat(palette, ink);
    group.position.set(x0 + (width * (index + 0.5)) / 3, -0.05, zTop - 4 - index * 1.6);
    return group;
  };
  const boats = map([soga, gold, sage], createBoat);
  const createPalm = (x: number, index: PalmIndex) => {
    const group = palm(palette, index % 2 ? 1 : -1);
    group.position.set(x, 0, zTop - 0.6 + (index % 2) * (zLow - zTop) * 0.45);
    return group;
  };
  const palms = map([x0 - 0.2, x0 - 1.4, x1 + 0.2, x1 + 1.4], createPalm);
  const createFlag = (ink: string, index: BoatIndex) => {
    const group = flag(palette, ink);
    group.position.set(x1 + 0.9, 0, zTop + 0.8 + index * 0.9);
    return group;
  };
  const flags = map([soga, gold, nila], createFlag);
  const ramli = makeFigure(soga, paperDeep);
  ramli.position.set(x0 + 0.9, 0, zTop + 0.2);
  const indah = makeFigure(nila, gold);
  indah.position.set(x0 + 0.8, 0, (zTop + zLow) / 2 + 0.6);
  const haruna = makeFigure(inkSoft, palette.ink);
  haruna.position.set(x1 + 0.3, 0, (zTop + zLow) / 2 + 1);
  [ramli, indah, haruna].forEach(shrinkFigure);
  addAll(group, sand, wet, sea, ...boats, ...palms, ...flags, ramli, indah, haruna);

  const tick = (elapsed: number) => {
    const rockBoat = ({ position, rotation }: THREE.Group, index: number) => {
      position.x = x0 + (width * (index + 0.5)) / 3 + Math.sin(elapsed * 0.15 + index * 2) * 1.2;
      rotation.z = Math.sin(elapsed * 1.3 + index) * 0.05;
    };
    boats.forEach(rockBoat);
    ramli.rotation.y = 0.8 + Math.sin(elapsed * 0.5) * 0.3;
    indah.rotation.y = 1.8 + Math.sin(elapsed * 0.6 + 1) * 0.25;
    haruna.rotation.y = 2.4 + Math.sin(elapsed * 0.4 + 2) * 0.2;
  };
  return { group, tick };
}
