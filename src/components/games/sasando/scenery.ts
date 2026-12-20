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
  readonly x0: number;
  readonly x1: number;
  /** Depth of the front edge of the plaques. */
  readonly z1: number;
}

const GRASS = "#c2b278";
const PLANK = "#a77a4c";
const TRUNK = "#6e5236";
const FROND = "#7f9a58";
const material = (color: string, halftone = 0.45) => makeRisoMaterial({ color, halftone });

/** A lontar palm: a straight trunk and a crown of fan-shaped leaves. */
function lontar(height: number) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, height, 8), material(TRUNK));
  trunk.position.y = height / 2;
  const fanGeometry = new THREE.CircleGeometry(0.75, 9, -1.1, 2.2);
  const fanMaterial = makeRisoMaterial({ color: FROND, halftone: 0.5 });
  fanMaterial.side = THREE.DoubleSide;
  const createFan = (index: number) => {
    const mesh = new THREE.Mesh(fanGeometry, fanMaterial);
    mesh.position.y = height;
    mesh.rotation.set(-0.5 - (index % 2) * 0.35, (index / 7) * Math.PI * 2, 0, "YXZ");
    return mesh;
  };
  const fans = times(7, createFan);
  return shadowed(addAll(new THREE.Group(), trunk, ...fans));
}

/** A sasando on a stand: the bamboo tube with its strings inside a lontar-leaf shell. */
function sasando(palette: GamePalette) {
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 12), material("#d9bd78", 0.3));
  tube.position.y = 0.75;
  const shellMaterial = makeRisoMaterial({ color: "#c7a565", halftone: 0.5 });
  shellMaterial.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 1.3, 0.25, 1.9), shellMaterial);
  shell.position.y = 0.75;
  shell.rotation.y = Math.PI * 0.85;
  const stand = makeBlock(0.5, 0.3, 0.5, { color: palette.soga, halftone: 0.35 }, 0.05);
  return shadowed(addAll(new THREE.Group(), stand, tube, shell));
}

/** Rote's ti'i langga: a lontar-leaf hat with a horn on top. */
function person(body: string, hat: string, hasHorn: boolean) {
  const figure = makeFigure(body, hat);
  if (hasHorn) {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), material(hat, 0.3));
    mesh.position.y = 1.28;
    addAll(figure, mesh);
  }
  return figure;
}

const createPalm = ([x, z, height]: number[]) => {
  const group = lontar(height);
  group.position.set(x, -0.27, z);
  return group;
};
const setScalarForBuildScenery = ({ scale }: THREE.Group) => scale.setScalar(1.4);
const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { nila, water, soga, gold, inkSoft, clay } = palette;
  const { x1, x0, z1 } = bounds;
  const group = new THREE.Group();
  const width = x1 - x0;
  const centerX = (x0 + x1) / 2;
  const ground = makeBlock(width + 16, 0.3, z1 + 14, { color: GRASS, halftone: 0.5 }, 0.2);
  ground.position.set(centerX, -0.42, (z1 - 6) / 2);
  const floor = makeBlock(
    width + 1.6,
    0.12,
    z1 + 2.2,
    { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#8a6038" },
    0.06
  );
  floor.position.set(centerX, -0.16, (z1 - 1.6) / 2);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(width + 40, 16), makeWaterMaterial(nila, water, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(centerX, -0.2, -13.5);
  const palms = map(
    [
      [x0 - 1.4, -2.2, 3.4],
      [x0 + 1, -4.6, 4.2],
      [x1 + 1.2, -2.8, 3.8],
      [x1 - 1.8, -5.2, 4.6],
      [centerX + 0.4, -6.2, 4],
    ],
    createPalm
  );
  const instance = sasando(palette);
  instance.position.set(x0 - 0.9, -0.1, 0.6);
  const lodo = person(soga, "#d8b866", true);
  lodo.position.set(x0 - 0.7, -0.1, -0.5);
  const ita = person(nila, gold, false);
  ita.position.set(x1 + 0.6, -0.1, 0.4);
  const dami = person(inkSoft, clay, false);
  dami.position.set(x1 + 0.7, -0.1, z1 - 0.4);
  [lodo, ita, dami].forEach(setScalarForBuildScenery);
  instance.scale.setScalar(1.3);
  addAll(group, ground, floor, sea, ...palms, instance, lodo, ita, dami);
  group.traverse(setNoFrame);

  const tick = (elapsed: number) => {
    const setRotationZ = ({ rotation }: THREE.Group, index: number) =>
      (rotation.z = Math.sin(elapsed * 0.6 + index) * 0.02);
    palms.forEach(setRotationZ);
    lodo.rotation.y = 0.5 + Math.sin(elapsed * 0.5) * 0.25;
    ita.rotation.y = -0.6 + Math.sin(elapsed * 0.6 + 1) * 0.3;
    dami.rotation.y = -0.9 + Math.sin(elapsed * 0.4 + 2) * 0.2;
  };
  return { group, tick };
}
