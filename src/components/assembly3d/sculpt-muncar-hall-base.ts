import * as THREE from "three";
import { forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { type MuncarMaterials } from "./sculpt-muncar-materials";

/** The floor slab of the hall, from back (−z, the harbour) to front. */
const FLOOR = { x0: -2.6, x1: 3.4, z0: -3.0, z1: 2.4 };

/** A slerek purse-seine boat of Muncar: a long bright hull with high painted posts at bow and stern. */
function slerek(materials: MuncarMaterials, hull: THREE.Material, trim: THREE.Material) {
  const group = new THREE.Group();
  const body = place(new THREE.CapsuleGeometry(0.11, 1.0, 4, 12), hull, 0, 0.05, 0);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1, 0.55);
  group.add(body, place(new THREE.BoxGeometry(1.1, 0.03, 0.11), trim, 0, 0.14, 0));
  const placePaintedPost = (side: number) => {
    const post = place(new THREE.BoxGeometry(0.05, 0.32, 0.09), trim, side * 0.6, 0.22, 0);
    post.rotation.z = -side * 0.35;
    group.add(post);
  };
  forEach([-1, 1], placePaintedPost);
  group.add(place(new THREE.BoxGeometry(0.28, 0.16, 0.12), materials.darkTeak, 0.1, 0.2, 0));
  return group;
}

/** The ground of the scene (not a part): the washed-concrete floor, the harbour water behind it, two slerek boats. */
export function buildHallBase(root: THREE.Group, materials: MuncarMaterials, floorY: number) {
  const { concrete, sea, crateOut, gold, ribbonTeal, shirtWhite } = materials;
  const width = FLOOR.x1 - FLOOR.x0;
  const depth = FLOOR.z1 - FLOOR.z0;
  root.add(
    place(
      new THREE.BoxGeometry(width, 0.12, depth),
      concrete,
      (FLOOR.x0 + FLOOR.x1) / 2,
      floorY - 0.06,
      (FLOOR.z0 + FLOOR.z1) / 2
    )
  );
  const water = place(
    new THREE.BoxGeometry(width, 0.06, 0.9),
    sea,
    (FLOOR.x0 + FLOOR.x1) / 2,
    floorY - 0.1,
    FLOOR.z0 - 0.45
  );
  water.castShadow = false;
  root.add(water);
  const firstGroup = slerek(materials, crateOut, gold);
  firstGroup.position.set(-1.3, floorY - 0.06, FLOOR.z0 - 0.4);
  const secondGroup = slerek(materials, ribbonTeal, shirtWhite);
  secondGroup.position.set(1.5, floorY - 0.06, FLOOR.z0 - 0.55);
  root.add(firstGroup, secondGroup);
}
