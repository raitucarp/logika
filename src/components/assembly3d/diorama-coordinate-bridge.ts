import * as THREE from "three";
import { forEach } from "lodash-es";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { makeNestedChest, makePairPosts, place } from "./sculpt-coordinate-bridge";
import { woodMaterial } from "./sculpt-coordinate-materials";
import { makeAxisPiers, makeGridFloor } from "./sculpt-coordinate-grid";
import { makeLanternTower } from "./sculpt-coordinate-lantern";
import assembly3dCopy from "@/data/copy/assembly3d.json";

/** Water surface height; every piece rests on it (its local y = 0 sits here). */
const WATER_Y = -0.62;
const HALF_WIDTH = 2.5;
const HALF_DEPTH = 2.4;

/** Harbour basin: a jade water slab framed by a dark-teak boardwalk with corner posts. */
function buildBasin(root: THREE.Group, surface: SharedSurfacePack) {
  const water = new THREE.Mesh(
    new THREE.BoxGeometry(HALF_WIDTH * 2, 0.34, HALF_DEPTH * 2),
    new THREE.MeshPhysicalMaterial({
      ...grainOf(surface.jadeWaterPBR),
      bumpScale: 0.03,
      roughness: 0.12,
      transmission: 0.42,
      clearcoat: 1.0,
    })
  );
  water.position.y = WATER_Y - 0.17;
  water.receiveShadow = true;
  root.add(water);

  const rimMaterial = woodMaterial(surface.darkTeakPBR);
  const placeBoardwalkEdge = (side: number) => {
    place(
      root,
      new THREE.Mesh(new THREE.BoxGeometry(HALF_WIDTH * 2 + 0.2, 0.14, 0.2), rimMaterial),
      0,
      WATER_Y + 0.02,
      side * HALF_DEPTH
    );
    place(
      root,
      new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, HALF_DEPTH * 2), rimMaterial),
      side * HALF_WIDTH,
      WATER_Y + 0.02,
      0
    );
  };
  forEach([-1, 1], placeBoardwalkEdge);
  const postMaterial = woodMaterial(surface.teakPBR);
  const placeCornerPostPair = (side: number) => {
    const placeCornerPost = (otherSide: number) => {
      place(
        root,
        new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.56, 14), postMaterial),
        side * HALF_WIDTH,
        WATER_Y + 0.22,
        otherSide * HALF_DEPTH
      );
      place(
        root,
        new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0xe2b652, roughness: 0.24, metalness: 0.82 })
        ),
        side * HALF_WIDTH,
        WATER_Y + 0.54,
        otherSide * HALF_DEPTH
      );
    };
    return forEach([-1, 1], placeCornerPost);
  };
  forEach([-1, 1], placeCornerPostPair);
}

/**
 * "Jembatan Koordinat": a floating-market harbour where every plank of the bridge floor is an
 * ordered pair. Steps: ⟨a, b⟩ posts → Wiener–Kuratowski chest → axis piers A and B → floor A × B →
 * lantern tower A³.
 */
export function buildCoordinateBridgeDiorama(
  root: THREE.Group,
  surface: SharedSurfacePack,
  registerPart: PartRegistrar
) {
  const labels = assembly3dCopy.parts["coordinate-bridge"];
  buildBasin(root, surface);

  registerPart(
    1,
    labels["1"],
    makePairPosts(surface),
    new THREE.Vector3(1.35, WATER_Y, 1.62),
    new THREE.Vector3(2.0, 0.45, 2.35),
    0.75
  );
  registerPart(
    2,
    labels["2"],
    makeNestedChest(surface),
    new THREE.Vector3(-1.2, WATER_Y, 1.62),
    new THREE.Vector3(-1.95, 0.55, 2.3),
    0.8
  );
  registerPart(
    3,
    labels["3"],
    makeAxisPiers(surface),
    new THREE.Vector3(0, WATER_Y, 0),
    new THREE.Vector3(-0.35, 0.5, -0.85),
    1.3
  );
  registerPart(
    4,
    labels["4"],
    makeGridFloor(surface),
    new THREE.Vector3(0.02, WATER_Y, -0.02),
    new THREE.Vector3(0.2, 1.2, 0.35),
    1.1
  );
  registerPart(
    5,
    labels["5"],
    makeLanternTower(surface),
    new THREE.Vector3(1.98, WATER_Y, -0.45),
    new THREE.Vector3(2.45, 0.85, -1.35),
    0.6
  );
}
