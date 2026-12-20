import * as THREE from "three";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/** Landmarks of the riverbank: the Ampera bridge, the kedai, a ketek boat and a house on stilts. */

const AMPERA = "#b23a30";

const createTower = (z: number) => {
  const createLeg = (x: number) => {
    const leg = makeBlock(0.16, 2.8, 0.22, { color: AMPERA, halftone: 0.35 }, 0.04);
    leg.position.set(x, -0.1, z);
    return leg;
  };
  const legs = [-0.48, 0.48].map(createLeg);
  const beam = makeBlock(1.2, 0.18, 0.22, { color: AMPERA, halftone: 0.35 }, 0.04);
  beam.position.set(0, 2.55, z);
  return [...legs, beam];
};

/** The bridge across the river (along z, from `z0` to `z1`): two red towers with a crossbeam each and the deck. */
export function makeBridge(z0: number, z1: number, palette: GamePalette) {
  const group = new THREE.Group();
  const deck = makeBlock(1.0, 0.16, z1 - z0, { color: palette.inkSoft, halftone: 0.35 }, 0.05);
  deck.position.set(0, 1.0, (z0 + z1) / 2);
  const towers = [z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.7].flatMap(createTower);
  return addAll(group, deck, ...towers);
}

/** The kedai kopi: a small plank house with a roof and a table with a coffee glass. */
export function makeKedai(palette: GamePalette) {
  const group = new THREE.Group();
  const walls = makeBlock(1.1, 0.6, 0.8, { color: palette.paperDeep, halftone: 0.3 }, 0.03);
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.45, 4), makeRisoMaterial({ color: "#7b4a2c", halftone: 0.4 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.85;
  const table = makeBlock(0.5, 0.06, 0.4, { color: "#9a6b43", halftone: 0.3 }, 0.02);
  table.position.set(-0.85, 0.32, 0.4);
  const glass = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.04, 0.12, 10),
      makeRisoMaterial({ color: "#5b3a22", halftone: 0.2 })
    )
  );
  glass.position.set(-0.85, 0.45, 0.4);
  return addAll(group, walls, roof, table, glass);
}

/** A ketek: a long narrow boat with a small canopy and an outboard pole. */
export function makeKetek(color: string, palette: GamePalette) {
  const { paper, ink } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(1.1, 0.16, 0.32, { color, halftone: 0.35 }, 0.08);
  const canopy = makeBlock(0.45, 0.06, 0.36, { color: paper, halftone: 0.3 }, 0.02);
  canopy.position.set(0.05, 0.42, 0);
  const pole = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), makeRisoMaterial({ color: ink }))
  );
  pole.rotation.z = 1.1;
  pole.position.set(-0.7, 0.12, 0);
  return addAll(group, hull, canopy, pole);
}

/** A house on stilts at the water's edge. */
export function makeStiltHouse(roofColor: string, palette: GamePalette) {
  const group = new THREE.Group();
  const walls = makeBlock(0.9, 0.5, 0.7, { color: palette.paperDeep, halftone: 0.3 }, 0.03);
  walls.position.y = 0.35;
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.5, 4), makeRisoMaterial({ color: roofColor, halftone: 0.4 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.12;
  return addAll(group, walls, roof);
}
