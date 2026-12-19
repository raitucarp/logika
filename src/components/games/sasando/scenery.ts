import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/**
 * The workshop around the frame (never framed by the camera): a plank floor
 * on the dry grass of Rote, the sea behind, lontar palms with their fan
 * crowns, a finished sasando on a stand, and the three people of the story:
 * Bapa Lodo in his ti'i langga hat beside the frame, Ita at the note board,
 * Om Dami at the front corner, waiting for his "exact" note.
 */

export interface Bounds {
  x0: number;
  x1: number;
  /** Depth of the front edge of the plaques. */
  z1: number;
}

const GRASS = "#c2b278";
const PLANK = "#a77a4c";
const TRUNK = "#6e5236";
const FROND = "#7f9a58";
const mat = (color: string, halftone = 0.45) => makeRisoMaterial({ color, halftone });

/** A lontar palm: a straight trunk and a crown of fan-shaped leaves. */
function lontar(height: number) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, height, 8), mat(TRUNK));
  trunk.position.y = height / 2;
  const fanGeo = new THREE.CircleGeometry(0.75, 9, -1.1, 2.2);
  const fanMat = makeRisoMaterial({ color: FROND, halftone: 0.5 });
  fanMat.side = THREE.DoubleSide;
  const fans = times(7, (i) => {
    const f = new THREE.Mesh(fanGeo, fanMat);
    f.position.y = height;
    f.rotation.set(-0.5 - (i % 2) * 0.35, (i / 7) * Math.PI * 2, 0, "YXZ");
    return f;
  });
  return shadowed(addAll(new THREE.Group(), trunk, ...fans));
}

/** A sasando on a stand: the bamboo tube with its strings inside a lontar-leaf shell. */
function sasando(palette: GamePalette) {
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 12), mat("#d9bd78", 0.3));
  tube.position.y = 0.75;
  const shellMat = makeRisoMaterial({ color: "#c7a565", halftone: 0.5 });
  shellMat.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 1.3, 0.25, 1.9), shellMat);
  shell.position.y = 0.75;
  shell.rotation.y = Math.PI * 0.85;
  const stand = makeBlock(0.5, 0.3, 0.5, { color: palette.soga, halftone: 0.35 }, 0.05);
  return shadowed(addAll(new THREE.Group(), stand, tube, shell));
}

/** Rote's ti'i langga: a lontar-leaf hat with a horn on top. */
function person(body: string, hat: string, horn: boolean) {
  const f = makeFigure(body, hat);
  if (horn) {
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), mat(hat, 0.3));
    h.position.y = 1.28;
    addAll(f, h);
  }
  return f;
}

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const w = b.x1 - b.x0;
  const cx = (b.x0 + b.x1) / 2;
  const ground = makeBlock(w + 16, 0.3, b.z1 + 14, { color: GRASS, halftone: 0.5 }, 0.2);
  ground.position.set(cx, -0.42, (b.z1 - 6) / 2);
  const floor = makeBlock(w + 1.6, 0.12, b.z1 + 2.2, { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#8a6038" }, 0.06);
  floor.position.set(cx, -0.16, (b.z1 - 1.6) / 2);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(w + 40, 16), makeWaterMaterial(palette.nila, palette.water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(cx, -0.2, -13.5);
  const palms = map([[b.x0 - 1.4, -2.2, 3.4], [b.x0 + 1, -4.6, 4.2], [b.x1 + 1.2, -2.8, 3.8], [b.x1 - 1.8, -5.2, 4.6], [cx + 0.4, -6.2, 4]], ([x, z, h]) => {
    const p = lontar(h);
    p.position.set(x, -0.27, z);
    return p;
  });
  const inst = sasando(palette);
  inst.position.set(b.x0 - 0.9, -0.1, 0.6);
  const lodo = person(palette.soga, "#d8b866", true);
  lodo.position.set(b.x0 - 0.7, -0.1, -0.5);
  const ita = person(palette.nila, palette.gold, false);
  ita.position.set(b.x1 + 0.6, -0.1, 0.4);
  const dami = person(palette.inkSoft, palette.clay, false);
  dami.position.set(b.x1 + 0.7, -0.1, b.z1 - 0.4);
  [lodo, ita, dami].forEach((f) => f.scale.setScalar(1.4));
  inst.scale.setScalar(1.3);
  addAll(group, ground, floor, sea, ...palms, inst, lodo, ita, dami);
  group.traverse((o) => (o.userData.noFrame = true));

  const tick = (elapsed: number) => {
    palms.forEach((p, i) => (p.rotation.z = Math.sin(elapsed * 0.6 + i) * 0.02));
    lodo.rotation.y = 0.5 + Math.sin(elapsed * 0.5) * 0.25;
    ita.rotation.y = -0.6 + Math.sin(elapsed * 0.6 + 1) * 0.3;
    dami.rotation.y = -0.9 + Math.sin(elapsed * 0.4 + 2) * 0.2;
  };
  return { group, tick };
}
