import * as THREE from "three";
import { forEach } from "lodash-es";
import { grainOf } from "./pbr-surface";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { makeNestedChest, makePairPosts, place, woodMat } from "./sculpt-coordinate-bridge";
import { makeAxisPiers, makeGridFloor, makeLanternTower } from "./sculpt-coordinate-grid";
import assembly3dCopy from "@/data/copy/assembly3d.json";

/** Water surface height; every piece rests on it (its local y = 0 sits here). */
const WATER_Y = -0.62;
const HALF_W = 2.5;
const HALF_D = 2.4;

/** Harbour basin: a jade water slab framed by a dark-teak boardwalk with corner posts. */
function buildBasin(root: THREE.Group, pbr: SharedPBRPack) {
  const water = new THREE.Mesh(
    new THREE.BoxGeometry(HALF_W * 2, 0.34, HALF_D * 2),
    new THREE.MeshPhysicalMaterial({
      ...grainOf(pbr.jadeWaterPBR), bumpScale: 0.03,
      roughness: 0.12, transmission: 0.42, clearcoat: 1.0,
    })
  );
  water.position.y = WATER_Y - 0.17;
  water.receiveShadow = true;
  root.add(water);

  const rimMat = woodMat(pbr.darkTeakPBR);
  forEach([-1, 1], (side) => {
    place(root, new THREE.Mesh(new THREE.BoxGeometry(HALF_W * 2 + 0.2, 0.14, 0.2), rimMat), 0, WATER_Y + 0.02, side * HALF_D);
    place(root, new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, HALF_D * 2), rimMat), side * HALF_W, WATER_Y + 0.02, 0);
  });
  const postMat = woodMat(pbr.teakPBR);
  forEach([-1, 1], (sx) =>
    forEach([-1, 1], (sz) => {
      place(root, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.56, 14), postMat), sx * HALF_W, WATER_Y + 0.22, sz * HALF_D);
      place(
        root,
        new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe2b652, roughness: 0.24, metalness: 0.82 })),
        sx * HALF_W, WATER_Y + 0.54, sz * HALF_D
      );
    })
  );
}

/**
 * "Jembatan Koordinat": a floating-market harbour where every plank of the bridge floor is an
 * ordered pair. Steps: ⟨a, b⟩ posts → Wiener–Kuratowski chest → axis piers A and B → floor A × B →
 * lantern tower A³.
 */
export function buildCoordinateBridgeDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const labels = assembly3dCopy.parts["coordinate-bridge"];
  buildBasin(root, pbr);

  registerPart(
    1, labels["1"], makePairPosts(pbr),
    new THREE.Vector3(1.35, WATER_Y, 1.62), new THREE.Vector3(2.0, 0.45, 2.35), 0.75
  );
  registerPart(
    2, labels["2"], makeNestedChest(pbr),
    new THREE.Vector3(-1.2, WATER_Y, 1.62), new THREE.Vector3(-1.95, 0.55, 2.3), 0.8
  );
  registerPart(
    3, labels["3"], makeAxisPiers(pbr),
    new THREE.Vector3(0, WATER_Y, 0), new THREE.Vector3(-0.35, 0.5, -0.85), 1.3
  );
  registerPart(
    4, labels["4"], makeGridFloor(pbr),
    new THREE.Vector3(0.02, WATER_Y, -0.02), new THREE.Vector3(0.2, 1.2, 0.35), 1.1
  );
  registerPart(
    5, labels["5"], makeLanternTower(pbr),
    new THREE.Vector3(1.98, WATER_Y, -0.45), new THREE.Vector3(2.45, 0.85, -1.35), 0.6
  );
}
