import * as THREE from "three";
import { get, times } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { createKinMats, type KinMats } from "./sculpt-kin-house";
import { makeLoopHouses, makeShortcutTrio, makeTwoWayTitian } from "./sculpt-kin-links";
import { makeKinMats, makeNgadhuRow, makeWaterTurnJars } from "./sculpt-kin-groups";
import { place } from "./sculpt-mirror-shelf";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "kin-village";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["kin-village"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The plaza on the slope of Inerie: a stone-paved disc over two stepped stone terraces, a gold rim and stones. */
function buildPlaza(root: THREE.Group, mats: KinMats) {
  const { stone, clay, grass, gold } = mats;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.34, 48), [stone, clay, stone]);
  plinth.position.y = -0.78;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);
  root.add(...times(2, (i) => place(new THREE.CylinderGeometry(2.85 + i * 0.15, 2.9 + i * 0.15, 0.14, 48), i === 0 ? stone : grass, 0, -0.86 - i * 0.1, 0)));

  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.045, 10, 72), gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = DECK_TOP + 0.02;
  root.add(trim);

  const stoneGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.03, 10);
  root.add(
    ...times(10, (i) => {
      const angle = (i / 10) * Math.PI * 2 + Math.PI / 10;
      return place(stoneGeo, clay, Math.cos(angle) * 2.3, DECK_TOP + 0.02, Math.sin(angle) * 2.3);
    })
  );
}

/**
 * "Kampung Sekerabat", a Ngada village on Gunung Inerie where kinship is an equivalence relation. Steps:
 * houses with a rope to themselves (reflexive) → two-way footbridge (symmetric) → three Nila houses and a
 * shortcut (transitive) → three ikat spreads holding 4, 3 and 2 houses (the classes [x]) → three ngadhu, one
 * per woe (A/R) → three water jars for the turns at the spring (≡₃).
 */
export function buildKinVillageDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createKinMats(pbr);
  buildPlaza(root, mats);

  const loops = makeLoopHouses(mats);
  loops.rotation.y = 0.55;
  registerPart(1, labelFor(1), loops, at(-1.7, -0.75), at(-2.5, -1.4, 1.0), 0.6);

  const bridge = makeTwoWayTitian(mats);
  bridge.rotation.y = -0.55;
  registerPart(2, labelFor(2), bridge, at(1.7, -0.75), at(2.5, -1.4, 1.0), 0.7);

  const trio = makeShortcutTrio(mats);
  trio.rotation.y = -0.45;
  registerPart(3, labelFor(3), trio, at(-1.5, 1.2), at(-2.4, 1.9, 0.9), 0.65);

  registerPart(4, labelFor(4), makeKinMats(mats), at(0, 0.3), at(0, 0.3, 1.5), 0.75);

  registerPart(5, labelFor(5), makeNgadhuRow(mats), at(0, -1.75), at(0, -2.6, 1.0), 0.65);

  const jars = makeWaterTurnJars(mats);
  jars.rotation.y = 0.45;
  registerPart(6, labelFor(6), jars, at(1.5, 1.2), at(2.4, 1.9, 0.9), 0.62);
}
