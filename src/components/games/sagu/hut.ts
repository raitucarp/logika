import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { COLORS } from "./items";
import type { StationLook } from "./types";
import { otherMaterial, prop } from "./hut-helpers";

type Index = 0 | 1 | 2 | 3;
const POST = new THREE.CylinderGeometry(0.05, 0.06, 0.7, 6);

/** Stilts under a deck of size w × d (top at y = 0). */
export function stilts(width: number, depth: number) {
  const material = otherMaterial(COLORS.wood);
  const createMesh = (side: number, index: Index) => {
    const mesh = shadowed(new THREE.Mesh(POST, material));
    mesh.position.set((side * (width - 0.15)) / 2, -0.42, ((index < 2 ? -1 : 1) * (depth - 0.15)) / 2);
    return mesh;
  };
  return map([-1, 1, -1, 1], createMesh);
}

/** A gable roof of sago thatch, ridge along x. */
export function gableRoof(width: number, depth: number, height: number, color = COLORS.thatch) {
  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2 - 0.08, 0);
  shape.lineTo(0, height);
  shape.lineTo(depth / 2 + 0.08, 0);
  shape.lineTo(-depth / 2 - 0.08, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: width + 0.16, bevelEnabled: false });
  geometry.translate(0, 0, -(width + 0.16) / 2);
  geometry.rotateY(Math.PI / 2);
  return shadowed(new THREE.Mesh(geometry, otherMaterial(color, 0.55)));
}

interface Deck {
  readonly width: number;
  readonly depth: number;
}

/** The hut and its prop on a deck (top at y = 0), facing +z. */
export function buildHut(look: StationLook, palette: GamePalette, deck: Deck) {
  const { depth } = deck;
  const { clay, ink } = palette;
  const group = new THREE.Group();
  const floor = makeBlock(
    deck.width,
    0.1,
    depth,
    { color: COLORS.woodLight, halftone: 0.35, hasGrid: true, gridColor: COLORS.wood },
    0.05
  );
  floor.position.y = -0.1;
  const isSealed = look === "sealed";
  const walls = makeBlock(0.95, 0.55, 0.62, { color: isSealed ? clay : "#c9a26b", halftone: 0.4 }, 0.05);
  walls.position.z = -0.2;
  const roof = gableRoof(0.95, 0.62, 0.42);
  roof.position.set(0, 0.55, -0.2);
  const door = makeBlock(0.3, 0.42, 0.04, { color: isSealed ? ink : COLORS.wood, halftone: 0.3 }, 0.02);
  door.position.set(isSealed ? 0 : -0.25, 0, 0.12);
  const { base, work } = prop(isSealed ? "sealed" : look, palette);
  const propGroup = new THREE.Group();
  propGroup.add(...base, work);
  propGroup.position.set(0.22, 0, 0.3);
  group.add(floor, walls, roof, door, propGroup, ...stilts(deck.width, depth));
  return { group: shadowed(group), work };
}
