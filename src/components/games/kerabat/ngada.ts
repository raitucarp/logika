import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * Ngada pieces: the sa'o (a small wooden house on a stone footing under a
 * very steep thatched roof, with a little figure on the ridge and an ikat
 * band in its kin group's colour), the ngadhu (a carved post under a
 * thatched parasol) and the bhaga (a toy-sized shrine house) that every kin
 * group (woe) keeps in the plaza.
 */

export const THATCH = "#9a7442";
const WOOD = "#8a5a36";
const STONE = "#a79c88";

/** Ikat colours of the kin groups: indigo, noni red, turmeric, then two more. */
export const woeInk = ({ sage, clay }: GamePalette, index: number) =>
  ["#24477a", "#9e2b25", "#d39a1c", sage, clay][index % 5];

export interface NgadaParts {
  readonly roof: THREE.ConeGeometry;
  readonly thatch: THREE.Material;
  readonly wood: THREE.Material;
}

export const makeParts = (): NgadaParts => ({
  roof: new THREE.ConeGeometry(1, 1, 4, 1),
  thatch: makeRisoMaterial({ color: THATCH, halftone: 0.5, roughness: 0.95 }),
  wood: makeRisoMaterial({ color: WOOD, halftone: 0.35 }),
});

/** A hipped thatch roof: a four-sided cone stretched along x. */
function roofOf(parts: NgadaParts, width: number, depth: number, height: number) {
  const roof = shadowed(new THREE.Mesh(parts.roof, parts.thatch));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.5;
  // Rotate the square base edge-on first, then stretch it into a rectangle.
  const holder = new THREE.Group();
  holder.scale.set(width / Math.SQRT2, height, depth / Math.SQRT2);
  holder.add(roof);
  return holder;
}

/** The sa'o: stone footing, plank walls with the woe's ikat band, a steep roof and the ridge figure. */
export function makeSao(palette: GamePalette, ink: string, parts: NgadaParts) {
  const body = new THREE.Group();
  const footing = makeBlock(1.9, 0.3, 1.25, { color: STONE, halftone: 0.45, hasGrid: true }, 0.06);
  const walls = makeBlock(1.45, 0.5, 0.9, { color: "#c99a64", halftone: 0.35 }, 0.03);
  walls.position.y = 0.3;
  const band = makeBlock(1.5, 0.12, 0.95, { color: ink, halftone: 0.2 }, 0.02);
  band.position.y = 0.62;
  const door = makeBlock(0.3, 0.36, 0.03, { color: palette.ink, halftone: 0.2 }, 0.01);
  door.position.set(0.15, 0.32, 0.46);
  const roof = roofOf(parts, 2.3, 1.5, 1.75);
  roof.position.y = 0.72;
  const figure = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 8), parts.wood));
  figure.position.y = 2.55;
  body.add(footing, walls, band, door, roof, figure);
  return body;
}

/** The ngadhu: a carved post wearing a thatched parasol. */
export function makeNgadhu(ink: string, parts: NgadaParts) {
  const group = new THREE.Group();
  const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.9, 7), parts.wood));
  post.position.y = 0.45;
  const ring = makeBlock(0.16, 0.08, 0.16, { color: ink, halftone: 0.2 }, 0.03);
  ring.position.y = 0.62;
  const hat = roofOf(parts, 0.75, 0.75, 0.55);
  hat.position.y = 0.85;
  group.add(post, ring, hat);
  return group;
}

/** The bhaga: a toy-sized shrine house on four little legs. */
export function makeBhaga(ink: string, parts: NgadaParts) {
  const group = new THREE.Group();
  const createLegPair = (x: number) => {
    const createLeg = (z: number) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.04), parts.wood);
      leg.position.set(x, 0.11, z);
      return leg;
    };
    return map([-0.1, 0.1], createLeg);
  };
  const legs = flatMap([-0.12, 0.12], createLegPair);
  const box = makeBlock(0.34, 0.2, 0.28, { color: ink, halftone: 0.3 }, 0.02);
  box.position.y = 0.22;
  const roof = roofOf(parts, 0.55, 0.45, 0.36);
  roof.position.y = 0.42;
  group.add(box, roof, ...legs);
  return shadowed(group);
}

/** A standing stone (ture) of the plaza. */
export function makeTure(height: number) {
  const stone = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, height, 6), makeRisoMaterial({ color: STONE, halftone: 0.5 }))
  );
  stone.position.y = height / 2;
  stone.rotation.z = 0.06;
  return stone;
}
