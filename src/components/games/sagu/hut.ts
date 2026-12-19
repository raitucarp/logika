import * as THREE from "three";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { COLORS, makeBowl, makeItem } from "./items";
import type { StationLook } from "./types";

/**
 * A station's stilt deck, hut and work prop: a sago log and pangkur for
 * tokok, a trough for peras, a pot over three stones for masak, a forna
 * mould for bakar, a pot of yellow broth for kuah, sempe stacks for the
 * counting stations, a moored canoe or a noken for the carriers, and a
 * shut door for a sealed hut. The prop's `work` part moves while it works.
 */

const mat = (color: string, halftone = 0.35) => makeRisoMaterial({ color, halftone });
const POST = new THREE.CylinderGeometry(0.05, 0.06, 0.7, 6);

/** Stilts under a deck of size w × d (top at y = 0). */
export function stilts(width: number, depth: number) {
  const material = mat(COLORS.wood);
  return map([-1, 1, -1, 1], (sx, index) => {
    const mesh = shadowed(new THREE.Mesh(POST, material));
    mesh.position.set((sx * (width - 0.15)) / 2, -0.42, ((index < 2 ? -1 : 1) * (depth - 0.15)) / 2);
    return mesh;
  });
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
  return shadowed(new THREE.Mesh(geometry, mat(color, 0.55)));
}

function prop(look: StationLook, palette: GamePalette): { base: THREE.Object3D[]; work: THREE.Object3D } {
  const work = new THREE.Group();
  const base = match(look)
    .with("rasp", () => {
      const log = makeItem("log");
      log.scale.setScalar(1.2);
      const handle = makeBlock(0.05, 0.4, 0.05, { color: COLORS.wood }, 0.02);
      const head = makeBlock(0.16, 0.08, 0.1, { color: COLORS.woodLight }, 0.02);
      head.position.y = 0.4;
      work.add(handle, head);
      work.position.set(0.1, 0.18, 0.12);
      return [log];
    })
    .with("trough", () => {
      const trough = makeBlock(0.62, 0.16, 0.26, { color: COLORS.bark, halftone: 0.4 }, 0.06);
      const water = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.18), mat(palette.water, 0.2));
      water.position.y = 0.15;
      work.add(water);
      return [trough];
    })
    .with("pot", "broth", (l) => {
      const stones = times(3, (index) => {
        const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07), mat(palette.inkSoft));
        mesh.position.set(Math.cos(index * 2.1) * 0.16, 0.04, Math.sin(index * 2.1) * 0.16);
        return mesh;
      });
      const pot = makeBowl(0.22, l === "broth" ? COLORS.broth : COLORS.papeda);
      pot.position.y = 0.08;
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), makeRisoMaterial({ color: "#e07a2a", emissive: "#e0561a", emissiveIntensity: 0.8 }));
      fire.position.y = 0.06;
      work.add(fire);
      return [...stones, pot];
    })
    .with("oven", () => {
      const forna = makeBlock(0.5, 0.22, 0.3, { color: COLORS.clay, halftone: 0.45 }, 0.05);
      const ember = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.2), makeRisoMaterial({ color: "#c8461f", emissive: "#e0561a", emissiveIntensity: 0.7 }));
      ember.position.y = 0.24;
      work.add(ember);
      return [forna];
    })
    .with("plus", "double", (l) => {
      const stacks = times(l === "double" ? 2 : 1, (index) => {
        const item = makeItem("stack");
        item.position.x = l === "double" ? (index - 0.5) * 0.36 : -0.15;
        return item;
      });
      const extra = makeBowl(0.16, COLORS.papeda);
      work.add(extra);
      work.position.set(0.2, 0.05, 0.05);
      return stacks;
    })
    .with("canoe", () => {
      const hull = makeBlock(0.9, 0.14, 0.26, { color: "#5b3a22", halftone: 0.35 }, 0.12);
      hull.position.set(0, -0.32, 0.45);
      const paddle = makeBlock(0.04, 0.5, 0.04, { color: COLORS.woodLight }, 0.015);
      work.add(paddle);
      work.position.set(0.25, -0.2, 0.45);
      return [hull];
    })
    .with("noken", () => [makeItem("noken")])
    .with("sealed", () => [])
    .exhaustive();
  return { base, work };
}

/** The hut and its prop on a deck (top at y = 0), facing +z. */
export function buildHut(look: StationLook, palette: GamePalette, deck: { readonly w: number; readonly d: number }) {
  const { d } = deck;
  const { clay, ink } = palette;
  const group = new THREE.Group();
  const floor = makeBlock(deck.w, 0.1, d, { color: COLORS.woodLight, halftone: 0.35, hasGrid: true, gridColor: COLORS.wood }, 0.05);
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
  group.add(floor, walls, roof, door, propGroup, ...stilts(deck.w, d));
  return { group: shadowed(group), work };
}
