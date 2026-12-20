import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { HOUSE_TOP, TREE_HEIGHT, type Prop } from "./backdrop";

type Index = 0 | 1 | 2 | 3;

/**
 * The alaman of Huta Hariara (site frame): a grassy yard on a clay plinth,
 * Lake Toba glittering behind the banyan, rumah bolon with saddle roofs,
 * trees and stones. The yard may be cropped; houses and trees stand where
 * the plan found room for them whole (backdrop.ts).
 */

const GRASS = "#b5c38a";
const SHORE = "#d9c9a0";
const WOOD = "#6e4628";
const IJUK = "#4b3426";

/** A rumah bolon: a house on stilts under a tall saddle roof with upswept ends, painted gorga on the gable. */
function rumahBolon(palette: GamePalette) {
  const { soga, paper } = palette;
  const group = new THREE.Group();
  const stiltGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6);
  const stiltMaterial = makeRisoMaterial({ color: WOOD });
  const createStilt = ([x, z]: number[]) => {
    const mesh = shadowed(new THREE.Mesh(stiltGeometry, stiltMaterial));
    mesh.position.set(x, 0.25, z);
    return mesh;
  };
  const stilts = map(
    [
      [-0.45, -0.25],
      [0.45, -0.25],
      [-0.45, 0.25],
      [0.45, 0.25],
    ],
    createStilt
  );
  const body = makeBlock(1.1, 0.45, 0.7, { color: soga, halftone: 0.4 }, 0.04);
  body.position.y = 0.5;
  const gorga = makeBlock(1.14, 0.08, 0.74, { color: paper, halftone: 0.2 }, 0.02);
  gorga.position.y = 0.78;
  // A three-sided prism with its ridge up, running toward the viewer so the gable faces front: the saddle roof.
  const prism = new THREE.CylinderGeometry(0.62, 0.62, 0.86, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI);
  const roof = shadowed(new THREE.Mesh(prism, makeRisoMaterial({ color: IJUK, halftone: 0.65 })));
  roof.scale.set(1.05, 1.2, 1);
  roof.position.y = HOUSE_TOP - 0.62 * 1.2;
  group.add(body, gorga, roof, ...stilts);
  return group;
}

export function buildScenery(x0: number, x1: number, z1: number, palette: GamePalette, props: Prop[]) {
  const { clay, nila, water, sage } = palette;
  const group = new THREE.Group();
  const [z0, lakeZ] = [-4.4, -1.7];
  const plinth = makeBlock(x1 - x0 + 0.3, 0.5, z1 - z0 + 0.3, { color: clay, halftone: 0.45 }, 0.15);
  plinth.position.set((x0 + x1) / 2, -1.0, (z0 + z1) / 2);
  const grass = makeBlock(x1 - x0, 0.5, z1 - lakeZ, { color: GRASS, halftone: 0.4 }, 0.12);
  grass.position.set((x0 + x1) / 2, -0.5, (lakeZ + z1) / 2);
  const shore = makeBlock(x1 - x0, 0.42, 0.5, { color: SHORE, halftone: 0.3 }, 0.08);
  shore.position.set((x0 + x1) / 2, -0.5, lakeZ - 0.2);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, lakeZ - z0 - 0.4), makeWaterMaterial(nila, water, 0.95));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set((x0 + x1) / 2, -0.14, (z0 + lakeZ - 0.4) / 2);
  const createThing = (prop: Prop) => {
    const thing = prop.kind === "house" ? rumahBolon(palette) : makeTree(sage, clay, TREE_HEIGHT);
    thing.position.set(prop.x, 0, prop.z);
    return thing;
  };
  const standing = map(props, createThing);
  const stoneGeometry = new THREE.DodecahedronGeometry(0.16, 0);
  const stoneMaterial = makeRisoMaterial({ color: "#9a958c", halftone: 0.5 });
  const createStone = (x: number, index: Index) => {
    const mesh = shadowed(new THREE.Mesh(stoneGeometry, stoneMaterial));
    mesh.position.set(x, 0.05, 0.55 + (index % 2) * 0.2);
    mesh.scale.set(1, 0.6, 1);
    return mesh;
  };
  const stones = map([-0.9, -0.6, 0.7, 1.0], createStone);
  group.add(plinth, grass, shore, lake, ...standing, ...stones);
  return { group };
}
