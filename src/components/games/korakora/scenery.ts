import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

type Index = 0 | 1 | 2 | 3;

/**
 * The strait around the pieces (never framed by the camera): animated water,
 * the green shore of Ternate behind its quay with the cone of Gamalama and a
 * thin plume, the shore of Tidore in front with the taller cone of
 * Kiematubu at its side, little Maitara between them, clove trees and
 * stilt-roofed houses, and the three people of the story: Kapita Hamid on
 * Ternate's quay, Nona Ade on Tidore's quay, Om Yusuf on Tidore's beach.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  /** Ternate's quay edge and Tidore's quay edge. */
  readonly firstQuayZ: number;
  readonly secondQuayZ: number;
}

const SAND = "#d8c49a";
const GRASS = "#8fa86b";
const ROCK = "#6d6a63";

function volcano(height: number, radius: number, palette: GamePalette) {
  const group = new THREE.Group();
  const cone = shadowed(
    new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 20, 1, true),
      makeRisoMaterial({ color: ROCK, halftone: 0.5 })
    )
  );
  cone.position.y = height / 2;
  const green = shadowed(
    new THREE.Mesh(
      new THREE.ConeGeometry(radius * 1.02, height * 0.45, 20, 1, true),
      makeRisoMaterial({ color: palette.sage, halftone: 0.5 })
    )
  );
  green.position.y = height * 0.22;
  group.add(cone, green);
  return group;
}

function house(palette: GamePalette) {
  const group = new THREE.Group();
  const walls = makeBlock(0.6, 0.4, 0.5, { color: palette.paperDeep, halftone: 0.3 }, 0.03);
  walls.position.y = 0.25;
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 4), makeRisoMaterial({ color: "#7b4a2c", halftone: 0.4 }))
  );
  roof.position.y = 0.85;
  roof.rotation.y = Math.PI / 4;
  group.add(walls, roof);
  return group;
}

const setScalarForBuildScenery = ({ scale }: THREE.Group) => scale.setScalar(0.85);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { nila, paper, sage, soga, gold, inkSoft, clay } = palette;
  const { x1, x0, secondQuayZ, firstQuayZ } = bounds;
  const group = new THREE.Group();
  const width = x1 - x0;
  const centerX = (x0 + x1) / 2;
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 30, secondQuayZ - firstQuayZ + 30),
    makeWaterMaterial(nila, palette.water, 1)
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(centerX, -0.06, (firstQuayZ + secondQuayZ) / 2);
  water.receiveShadow = true;
  const firstShore = makeBlock(width + 4, 0.3, 4, { color: GRASS, halftone: 0.4 }, 0.2);
  firstShore.position.set(centerX, -0.2, firstQuayZ - 2.5);
  const secondShore = makeBlock(
    width + 4,
    0.25,
    6,
    { color: SAND, halftone: 0.35, hasGrid: true, gridColor: "#bca57a" },
    0.2
  );
  secondShore.position.set(centerX, -0.2, secondQuayZ + 3.5);
  const gamalama = volcano(3.2, 2.2, palette);
  gamalama.position.set(centerX + width * 0.18, -0.1, firstQuayZ - 3.6);
  const plume = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 12, 10),
    makeRisoMaterial({ color: paper, halftone: 0.2, transparent: true, opacity: 0.6 })
  );
  plume.position.set(gamalama.position.x, 3.5, gamalama.position.z);
  const kiematubu = volcano(3.6, 2, palette);
  kiematubu.position.set(x1 + 2.4, -0.1, secondQuayZ + 2.5);
  const maitara = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(1, 0.8, 14), makeRisoMaterial({ color: sage, halftone: 0.45 }))
  );
  maitara.position.set(x0 - 1.6, 0.25, (firstQuayZ + secondQuayZ) / 2);
  const createTree = (x: number, index: Index) => {
    const tree = makeTree(sage, "#5e3720", 1.3 + (index % 2) * 0.3);
    tree.position.set(x, -0.05, firstQuayZ - 1.9 - (index % 2) * 0.5);
    return tree;
  };
  const trees = map([x0 + 0.6, x0 + 2.2, x1 - 0.8, centerX - 1.4], createTree);
  const createHouse = (x: number) => {
    const group = house(palette);
    group.position.set(x, -0.05, firstQuayZ - 2.4);
    return group;
  };
  const houses = map([x0 + 1.4, x1 - 1.8], createHouse);
  const hamid = makeFigure(soga, gold);
  hamid.position.set(x0 + 0.9, 0.05, firstQuayZ - 0.7);
  const ade = makeFigure(nila, paper);
  ade.position.set(x1 - 0.9, 0.05, secondQuayZ + 0.8);
  const yusuf = makeFigure(inkSoft, clay);
  yusuf.position.set(x0 + 0.8, 0.05, secondQuayZ + 1.6);
  [hamid, ade, yusuf].forEach(setScalarForBuildScenery);
  group.add(
    water,
    firstShore,
    secondShore,
    gamalama,
    plume,
    kiematubu,
    maitara,
    ...trees,
    ...houses,
    hamid,
    ade,
    yusuf
  );

  const tick = (elapsed: number) => {
    plume.position.y = 3.5 + Math.sin(elapsed * 0.4) * 0.15;
    plume.scale.setScalar(1 + Math.sin(elapsed * 0.7) * 0.1);
    hamid.rotation.y = 0.6 + Math.sin(elapsed * 0.5) * 0.3;
    ade.rotation.y = 2.6 + Math.sin(elapsed * 0.6 + 1) * 0.3;
    yusuf.rotation.y = 2.2 + Math.sin(elapsed * 0.4 + 2) * 0.2;
  };
  return { group, tick };
}
