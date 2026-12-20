import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { DIORAMA_SCALE as OTHER_DIORAMA_SCALE, createSaltMaterials, type SaltMaterials } from "./sculpt-salt-materials";
import { makeRowColumnStakes, makeSaltField } from "./sculpt-salt-pans";
import { makeRowRope, makeZigzagCord } from "./sculpt-salt-tools";
import { makeHeapsAndTally } from "./sculpt-salt-tally";
import { makeTriplesRack } from "./sculpt-salt-rack";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "salt-pans";
const GROUND = -0.6;
/** Radius of the round coast, in the diorama's own (unscaled) units; everything, exploded parts included, stays inside. */
const COAST_RADIUS = 2.85;

/** Labels live in `copy/assembly3d.json` under `parts["salt-pans"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/**
 * The diorama is turned to face the stage camera (which looks from the front right, azimuth ≈ 0.73 rad), so that the
 * rows run straight across the screen and the pair tags along them have room.
 */
const YAW = Math.atan2(5.2, 5.8);
const UP = new THREE.Vector3(0, 1, 0);

/** A point given in the diorama's own units, turned and scaled into the stage. */
const at = (x: number, z: number, lift = 0) =>
  new THREE.Vector3(x * OTHER_DIORAMA_SCALE, lift * OTHER_DIORAMA_SCALE, z * OTHER_DIORAMA_SCALE)
    .applyAxisAngle(UP, YAW)
    .setY(GROUND + lift * OTHER_DIORAMA_SCALE);
const own = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Where the field lies, and where the warehouse rack stands (by the corner pan ⟨0, 0⟩, front left). */
const FIELD = own(0.35, 0, -0.05);
const RACK = own(-1.6, 0, 0.6);

/** The flat round coast of Kalianget: sun-baked earth, a strip of sea along the back, a white salt-crust shore. */
function buildCoast(root: THREE.Group, materials: SaltMaterials) {
  const { earth, sea, salt } = materials;
  const coast = new THREE.Group();
  coast.add(place(new THREE.CylinderGeometry(COAST_RADIUS, COAST_RADIUS, 0.2, 64), earth, 0, -0.1, 0));
  coast.add(
    place(new THREE.BoxGeometry(COAST_RADIUS * 0.78, 0.04, COAST_RADIUS * 0.22), sea, 0, 0.02, -COAST_RADIUS * 0.8)
  );
  coast.add(place(new THREE.BoxGeometry(COAST_RADIUS * 0.9, 0.05, 0.06), salt, 0, 0.02, -COAST_RADIUS * 0.67));
  coast.scale.setScalar(OTHER_DIORAMA_SCALE);
  coast.position.y = GROUND;
  coast.rotation.y = YAW;
  root.add(coast);
}

/**
 * "Garu Garam Kalianget": the salt pans of Kalianget, Sumenep, rows and columns without end. Steps: the field
 * of pans with its wind pump (ℕ × ℕ) → the row and column address boards (pan ⟨n, m⟩ is row n, column m)
 * → Mas Hasan's red rope, row by row, which never leaves row 0 → Pak Rasyid's gold zig-zag cord and garu →
 * the fifteen heaps and Nurul's tally board (0, 1, 3, 6, 10 …) → the warehouse rack of triples ⟨⟨n, m⟩, k⟩.
 */
export function buildSaltPansDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createSaltMaterials(surface);
  buildCoast(root, materials);
  /** Every part is built at full size, then scaled by K; `home` and `out` are in the diorama's own units. */
  const register = (
    step: number,
    group: THREE.Group,
    { x, z, y }: THREE.Vector3,
    out: THREE.Vector3,
    radius: number
  ) => {
    group.scale.setScalar(OTHER_DIORAMA_SCALE);
    group.rotation.y += YAW;
    registerPart(
      step,
      labelFor(step),
      group,
      at(x, z, y),
      at(x + out.x, z + out.z, y + out.y),
      radius * OTHER_DIORAMA_SCALE
    );
  };
  /** A part built in the field's frame gets its own socket at `anchor` (field frame). */
  const socket = (step: number, group: THREE.Group, anchor: THREE.Vector3, out: THREE.Vector3, radius: number) => {
    const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
    forEach(group.children, recenterChild);
    register(step, group, FIELD.clone().add(anchor), out, radius);
  };

  register(1, makeSaltField(materials), FIELD, own(0, 0.9, 0), 1.1);
  socket(2, makeRowColumnStakes(materials), own(-1.1, 0, 1.1), own(-0.3, 1.3, 0.5), 0.35);
  socket(3, makeRowRope(materials), own(0.5, 0, 0.8), own(0, 1.2, 0.5), 0.4);
  socket(4, makeZigzagCord(materials), own(-0.4, 0, 0.4), own(-0.3, 1.5, -0.8), 0.45);
  socket(5, makeHeapsAndTally(materials, own(1.75, 0, 1.15)), own(0.5, 0, 0.5), own(-0.3, 1.2, 0.3), 0.45);
  const rack = makeTriplesRack(materials);
  rack.rotation.y = 0.15;
  register(6, rack, RACK, own(0.4, 1.0, 0.2), 0.6);
}
