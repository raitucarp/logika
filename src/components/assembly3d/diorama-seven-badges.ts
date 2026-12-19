import * as THREE from "three";
import { get, times } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { makeLoopStalls, makeTwoWayBridge } from "./sculpt-badge-stalls";
import { makeChainShortcut, makeOneWayGate } from "./sculpt-badge-gates";
import { makeBadgeBoard, makeLanternWeb } from "./sculpt-badge-board";
import { place } from "./sculpt-mirror-shelf";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "seven-badges";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["seven-badges"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The market square: a heptagonal teak plinth (one side per badge) paved with clay tiles. */
function buildSquare(root: THREE.Group, mats: BadgeMats) {
  const { darkTeak, teak, gold, clay } = mats;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.55, 0.34, 7), [darkTeak, teak, darkTeak]);
  plinth.position.y = -0.78;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.045, 10, 7), gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = DECK_TOP + 0.02;
  root.add(trim);

  const tileGeo = new THREE.BoxGeometry(0.34, 0.02, 0.34);
  root.add(
    ...times(7, (i) => {
      const angle = (i / 7) * Math.PI * 2 + Math.PI / 14;
      const tile = place(tileGeo, clay, Math.cos(angle) * 2.05, DECK_TOP + 0.01, Math.sin(angle) * 2.05);
      tile.rotation.y = -angle;
      return tile;
    })
  );
}

/**
 * "Pasar Tujuh Tanda": a market square where relations wear badges. Steps: looped vs. plain warung
 * (reflexive / irreflexive) → two-way bridge (symmetric) → one-way gate (anti-symmetric, asymmetric)
 * → chain with shortcut (transitive) → lantern web (connected) → board of seven badges.
 */
export function buildSevenBadgesDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createBadgeMats(pbr);
  buildSquare(root, mats);

  const loops = makeLoopStalls(mats);
  loops.rotation.y = 0.5;
  registerPart(1, labelFor(1), loops, at(-1.35, -1.0), at(-2.3, -1.6, 1.0), 0.75);

  const bridge = makeTwoWayBridge(mats);
  bridge.rotation.y = -0.5;
  registerPart(2, labelFor(2), bridge, at(1.35, -1.0), at(2.3, -1.6, 1.0), 0.8);

  registerPart(3, labelFor(3), makeOneWayGate(mats), at(0, 1.5), at(0, 2.6, 1.0), 0.8);

  registerPart(4, labelFor(4), makeChainShortcut(mats), at(-1.55, 0.7), at(-2.6, 1.3, 0.9), 0.7);

  registerPart(5, labelFor(5), makeLanternWeb(mats), at(1.55, 0.7), at(2.6, 1.3, 0.9), 0.7);

  registerPart(6, labelFor(6), makeBadgeBoard(mats), at(0, -0.25), at(0, -0.25, 1.6), 0.75);
}
