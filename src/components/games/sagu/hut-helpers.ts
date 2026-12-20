import * as THREE from "three";
import { times } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { COLORS, makeBowl, makeItem } from "./items";
import type { StationLook } from "./types";

type PotStationLook = "broth" | "pot";

type JoiningStationLook = "double" | "plus";

/**
 * A station's stilt deck, hut and work prop: a sago log and pangkur for
 * tokok, a trough for peras, a pot over three stones for masak, a forna
 * mould for bakar, a pot of yellow broth for kuah, sempe stacks for the
 * counting stations, a moored canoe or a noken for the carriers, and a
 * shut door for a sealed hut. The prop's `work` part moves while it works.
 */
export const otherMaterial = (color: string, halftone = 0.35) => makeRisoMaterial({ color, halftone });

const whenNoken = () => [makeItem("noken")];

const whenSealed = () => [];

export function prop(look: StationLook, palette: GamePalette): { base: THREE.Object3D[]; work: THREE.Object3D } {
  const work = new THREE.Group();
  const whenRasp = () => {
    const log = makeItem("log");
    log.scale.setScalar(1.2);
    const handle = makeBlock(0.05, 0.4, 0.05, { color: COLORS.wood }, 0.02);
    const head = makeBlock(0.16, 0.08, 0.1, { color: COLORS.woodLight }, 0.02);
    head.position.y = 0.4;
    work.add(handle, head);
    work.position.set(0.1, 0.18, 0.12);
    return [log];
  };
  const whenTrough = () => {
    const trough = makeBlock(0.62, 0.16, 0.26, { color: COLORS.bark, halftone: 0.4 }, 0.06);
    const water = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.18), otherMaterial(palette.water, 0.2));
    water.position.y = 0.15;
    work.add(water);
    return [trough];
  };
  const whenPotOrBroth = (stationLook: PotStationLook) => {
    const createStone = (index: number) => {
      const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07), otherMaterial(palette.inkSoft));
      mesh.position.set(Math.cos(index * 2.1) * 0.16, 0.04, Math.sin(index * 2.1) * 0.16);
      return mesh;
    };
    const stones = times(3, createStone);
    const pot = makeBowl(0.22, stationLook === "broth" ? COLORS.broth : COLORS.papeda);
    pot.position.y = 0.08;
    const fire = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.16, 6),
      makeRisoMaterial({ color: "#e07a2a", emissive: "#e0561a", emissiveIntensity: 0.8 })
    );
    fire.position.y = 0.06;
    work.add(fire);
    return [...stones, pot];
  };
  const whenOven = () => {
    const forna = makeBlock(0.5, 0.22, 0.3, { color: COLORS.clay, halftone: 0.45 }, 0.05);
    const ember = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.04, 0.2),
      makeRisoMaterial({ color: "#c8461f", emissive: "#e0561a", emissiveIntensity: 0.7 })
    );
    ember.position.y = 0.24;
    work.add(ember);
    return [forna];
  };
  const whenPlusOrDouble = (stationLook: JoiningStationLook) => {
    const createStack = (index: number) => {
      const item = makeItem("stack");
      item.position.x = stationLook === "double" ? (index - 0.5) * 0.36 : -0.15;
      return item;
    };
    const stacks = times(stationLook === "double" ? 2 : 1, createStack);
    const extra = makeBowl(0.16, COLORS.papeda);
    work.add(extra);
    work.position.set(0.2, 0.05, 0.05);
    return stacks;
  };
  const whenCanoe = () => {
    const hull = makeBlock(0.9, 0.14, 0.26, { color: "#5b3a22", halftone: 0.35 }, 0.12);
    hull.position.set(0, -0.32, 0.45);
    const paddle = makeBlock(0.04, 0.5, 0.04, { color: COLORS.woodLight }, 0.015);
    work.add(paddle);
    work.position.set(0.25, -0.2, 0.45);
    return [hull];
  };
  const base = match(look)
    .with("rasp", whenRasp)
    .with("trough", whenTrough)
    .with("pot", "broth", whenPotOrBroth)
    .with("oven", whenOven)
    .with("plus", "double", whenPlusOrDouble)
    .with("canoe", whenCanoe)
    .with("noken", whenNoken)
    .with("sealed", whenSealed)
    .exhaustive();
  return { base, work };
}
