import * as THREE from "three";
import { get, times } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createKinMaterials, type KinMaterials } from "./sculpt-kin-house";
import { makeLoopHouses, makeShortcutTrio, makeTwoWayTitian } from "./sculpt-kin-links";
import { makeKinMaterials, makeNgadhuRow, makeWaterTurnJars } from "./sculpt-kin-groups";
import { place } from "./sculpt-mirror-shelf";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "kin-village";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["kin-village"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The plaza on the slope of Inerie: a stone-paved disc over two stepped stone terraces, a gold rim and stones. */
function buildPlaza(root: THREE.Group, materials: KinMaterials) {
  const { stone, clay, grass, gold } = materials;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.34, 48), [stone, clay, stone]);
  plinth.position.y = -0.78;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);
  const placeTerraceTier = (index: number) =>
    place(
      new THREE.CylinderGeometry(2.85 + index * 0.15, 2.9 + index * 0.15, 0.14, 48),
      index === 0 ? stone : grass,
      0,
      -0.86 - index * 0.1,
      0
    );
  root.add(...times(2, placeTerraceTier));

  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.045, 10, 72), gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = DECK_TOP + 0.02;
  root.add(trim);

  const stoneGeometry = new THREE.CylinderGeometry(0.11, 0.12, 0.03, 10);
  const placeRimStone = (index: number) => {
    const angle = (index / 10) * Math.PI * 2 + Math.PI / 10;
    return place(stoneGeometry, clay, Math.cos(angle) * 2.3, DECK_TOP + 0.02, Math.sin(angle) * 2.3);
  };
  root.add(...times(10, placeRimStone));
}

/**
 * "Kampung Sekerabat", a Ngada village on Gunung Inerie where kinship is an equivalence relation. Steps:
 * houses with a rope to themselves (reflexive) → two-way footbridge (symmetric) → three Nila houses and a
 * shortcut (transitive) → three ikat spreads holding 4, 3 and 2 houses (the classes [x]) → three ngadhu, one
 * per woe (A/R) → three water jars for the turns at the spring (≡₃).
 */
export function buildKinVillageDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createKinMaterials(surface);
  buildPlaza(root, materials);

  const loops = makeLoopHouses(materials);
  loops.rotation.y = 0.55;
  registerPart(1, labelFor(1), loops, at(-1.7, -0.75), at(-2.5, -1.4, 1.0), 0.6);

  const bridge = makeTwoWayTitian(materials);
  bridge.rotation.y = -0.55;
  registerPart(2, labelFor(2), bridge, at(1.7, -0.75), at(2.5, -1.4, 1.0), 0.7);

  const trio = makeShortcutTrio(materials);
  trio.rotation.y = -0.45;
  registerPart(3, labelFor(3), trio, at(-1.5, 1.2), at(-2.4, 1.9, 0.9), 0.65);

  registerPart(4, labelFor(4), makeKinMaterials(materials), at(0, 0.3), at(0, 0.3, 1.5), 0.75);

  registerPart(5, labelFor(5), makeNgadhuRow(materials), at(0, -1.75), at(0, -2.6, 1.0), 0.65);

  const jars = makeWaterTurnJars(materials);
  jars.rotation.y = 0.45;
  registerPart(6, labelFor(6), jars, at(1.5, 1.2), at(2.4, 1.9, 0.9), 0.62);
}
