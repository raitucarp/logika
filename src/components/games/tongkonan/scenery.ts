import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import type { ScreenBox } from "./frame";
import { house } from "./scenery-helpers";

type Index = 0 | 1 | 2;

/**
 * The carpenters' yard around the pieces (never framed by the camera): red
 * earth, a finished tongkonan on stilts behind the floor with its boat-like
 * saddle roof and a post of buffalo horns, a rice barn (alang) across the
 * yard, bamboo clumps, trees and grey karst hills, and the three people of
 * the story: Ne' Lai the master carpenter on the left, Rante the apprentice
 * on the right, Ambe Tandi in front, still holding his measuring stick.
 */

const EARTH = "#b9875a";
const KARST = "#8d9188";

function bamboo(palette: GamePalette) {
  const group = new THREE.Group();
  const createStem = (index: number) => {
    const height = 2 + (index % 3) * 0.5;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, height, 6),
      makeRisoMaterial({ color: palette.sage, halftone: 0.4 })
    );
    mesh.position.set(Math.cos(index * 2.4) * 0.25, height / 2, Math.sin(index * 2.4) * 0.25);
    mesh.rotation.z = Math.cos(index * 1.7) * 0.12;
    return mesh;
  };
  const stems = map(range(5), createStem);
  return shadowed(addAll(group, ...stems));
}

export function buildScenery(box: ScreenBox, palette: GamePalette) {
  const { soga, clay, sage, ink, nila, paper } = palette;
  const { screenX1, screenX0 } = box;
  const group = new THREE.Group();
  const width = screenX1 - screenX0;
  const back = -4.2;
  const ground = makeBlock(width + 22, 0.3, 26, { color: EARTH, halftone: 0.35, hasGrid: false }, 0.2);
  ground.position.set(0, -0.48, 1);
  const home = house(1.1, soga, true, palette);
  home.position.set(screenX0 + 1.6, -0.02, back - 0.8);
  const barn = house(0.7, clay, false, palette);
  barn.position.set(screenX1 - 1.2, -0.02, back);
  const createHill = (widthShare: number, index: Index) => {
    const mesh = shadowed(
      new THREE.Mesh(
        new THREE.ConeGeometry(1.8 + index * 0.4, 3.2 + index * 0.6, 7),
        makeRisoMaterial({ color: KARST, halftone: 0.5 })
      )
    );
    mesh.position.set(widthShare * width, 1.4, back - 4.5 - index);
    return mesh;
  };
  const hills = map([-0.3, 0.15, 0.5], createHill);
  const createClump = (x: number) => {
    const group = bamboo(palette);
    group.position.set(x, -0.02, back + 1.2);
    return group;
  };
  const clumps = map([screenX0 - 1.2, screenX1 + 1.4], createClump);
  const createTree = (x: number, index: Index) => {
    const tree = makeTree(sage, "#5e3720", 1.3 + (index % 2) * 0.4);
    tree.position.set(x, -0.02, back - 1.6 - (index % 2) * 0.8);
    return tree;
  };
  const trees = map([screenX0 - 0.6, (screenX0 + screenX1) / 2 + 0.8, screenX1 + 0.3], createTree);
  const lai = makeFigure(ink, palette.gold);
  lai.position.set(screenX0 - 0.5, 0, -1.2);
  const rante = makeFigure(sage, clay);
  rante.position.set(screenX1 + 0.5, 0, -0.6);
  const tandi = makeFigure(nila, paper);
  tandi.position.set(screenX1 + 0.7, 0, 1.6);
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6),
    makeRisoMaterial({ color: "#c9a85a" })
  );
  stick.position.set(0.22, 0.6, 0.1);
  stick.rotation.z = 0.25;
  tandi.add(stick);
  addAll(group, ground, home, barn, ...hills, ...clumps, ...trees, lai, rante, tandi);

  const tick = (elapsed: number) => {
    lai.rotation.y = 0.8 + Math.sin(elapsed * 0.5) * 0.3;
    rante.rotation.y = -0.9 + Math.sin(elapsed * 0.7 + 1) * 0.3;
    tandi.rotation.y = -2.4 + Math.sin(elapsed * 0.4 + 2) * 0.25;
    const setRotationZ = ({ rotation }: THREE.Group, index: number) =>
      (rotation.z = Math.sin(elapsed * 0.8 + index) * 0.03);
    clumps.forEach(setRotationZ);
  };
  return { group, tick };
}
