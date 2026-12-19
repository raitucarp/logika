import * as THREE from "three";
import { get, times } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { createHarborMats, type HarborMats } from "./sculpt-harbor-mats";
import { makeIsletCluster, makeLonelyIslet } from "./sculpt-harbor-islands";
import { makeOneWayLane, makeRoundTrip } from "./sculpt-harbor-lanes";
import { makeMapScroll, makePairBoard } from "./sculpt-harbor-board";
import { place } from "./sculpt-mirror-shelf";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "spice-harbor";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["spice-harbor"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The harbour basin: a round teak rim holding a sheet of sea, with mooring posts around it. */
function buildBasin(root: THREE.Group, mats: HarborMats) {
  const { darkTeak, teak, sea: seaMat, gold, rattan } = mats;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.6, 0.34, 48), [darkTeak, teak, darkTeak]);
  rim.position.y = -0.78;
  rim.castShadow = rim.receiveShadow = true;
  root.add(rim);

  const sea = new THREE.Mesh(new THREE.CircleGeometry(2.5, 64), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = DECK_TOP + 0.005;
  sea.receiveShadow = true;
  root.add(sea);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.045, 10, 64), gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = DECK_TOP + 0.02;
  root.add(trim);

  const postGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.22, 10);
  root.add(
    ...times(8, (i) => {
      const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
      return place(postGeo, rattan, Math.cos(angle) * 2.6, DECK_TOP + 0.1, Math.sin(angle) * 2.6);
    })
  );
}

/**
 * "Jaring Pelabuhan Rempah": a harbour basin where spice islands are vertices and one-way sea lanes are
 * edges. Steps: islets V → one lane ⟨v₁, v₂⟩ → loop ⟨v, v⟩ → isolated islet → peg board E ⊆ V² →
 * map scroll G = ⟨V, E⟩ on two rollers.
 */
export function buildSpiceHarborDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createHarborMats(pbr);
  buildBasin(root, mats);

  const cluster = makeIsletCluster(mats);
  cluster.rotation.y = 0.45;
  registerPart(1, labelFor(1), cluster, at(-1.3, -1.0), at(-2.3, -1.6, 1.0), 0.8);

  const lane = makeOneWayLane(mats);
  lane.rotation.y = -0.45;
  registerPart(2, labelFor(2), lane, at(1.3, -1.0), at(2.3, -1.6, 1.0), 0.8);

  registerPart(3, labelFor(3), makeRoundTrip(mats), at(-1.55, 0.75), at(-2.6, 1.3, 0.9), 0.7);

  registerPart(4, labelFor(4), makeLonelyIslet(mats), at(1.55, 0.75), at(2.6, 1.3, 0.9), 0.6);

  registerPart(5, labelFor(5), makePairBoard(mats), at(0, -0.3), at(0, -0.3, 1.6), 0.7);

  registerPart(6, labelFor(6), makeMapScroll(mats), at(0, 1.5), at(0, 2.6, 1.0), 0.7);
}
