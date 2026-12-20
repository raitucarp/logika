import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Mill } from "./layout";
import { WOOD, WOOD_LIGHT } from "./pieces";
import type { Chute } from "./chute-rules";
import type { ChuteSpecification } from "./types";

interface MakeItemInput {
  chute: ChuteSpecification;
  from: THREE.Vector3;
  to: THREE.Vector3;
  tone: ChuteTone;
}

/**
 * The talang: a wooden trough from a bin's mouth on the loft down to a
 * bakul on the floor, one per pair ⟨sack, basket⟩. A chute of the chosen
 * sack glows gold; a sack with two chutes shows both in soga red (it would
 * jam the wheel). Each chute carries a wide invisible grip for clicking.
 */

export const chuteKey = ([sack, basket]: Chute) => JSON.stringify([sack, basket]);

/** Ends of a chute in the site frame. */
export const chuteEnds = (sackX: number, basketX: number, { loft, rowZ }: Mill) => ({
  from: new THREE.Vector3(sackX, loft + 0.02, -rowZ + 0.4),
  to: new THREE.Vector3(basketX, 0.42, rowZ - 0.32),
});

export type ChuteTone = "plain" | "chosen" | "split";

const UP = new THREE.Vector3(0, 0, 1);

const removeFromParentForSet = (child: THREE.Object3D) => child.removeFromParent();

interface Item {
  readonly chute: Chute;
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly tone: ChuteTone;
}

export function createChutes(palette: GamePalette) {
  const { gold, soga } = palette;
  const group = new THREE.Group();
  const trough = new THREE.BoxGeometry(0.24, 0.07, 1);
  const lip = new THREE.BoxGeometry(0.04, 0.08, 1);
  const grip = new THREE.BoxGeometry(0.5, 0.36, 1);
  const gripMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
  });
  const materials = {
    plain: makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.35 }),
    chosen: makeRisoMaterial({ color: gold, halftone: 0.3 }),
    split: makeRisoMaterial({ color: soga, halftone: 0.3 }),
  };
  const lipMaterial = makeRisoMaterial({ color: WOOD });

  /** One chute between two points, as a child of the site. */
  const make = (chute: Chute, from: THREE.Vector3, to: THREE.Vector3, tone: ChuteTone) => {
    const direction = to.clone().sub(from);
    const holder = pickable(new THREE.Group(), { chute: chuteKey(chute) });
    holder.position.copy(from).add(to).multiplyScalar(0.5);
    holder.quaternion.setFromUnitVectors(UP, direction.clone().normalize());
    const length = direction.length();
    const base = shadowed(new THREE.Mesh(trough, materials[tone]));
    const createLip = (x: number) => {
      const mesh = shadowed(new THREE.Mesh(lip, lipMaterial));
      mesh.position.set(x, 0.05, 0);
      return mesh;
    };
    const lips = map([-0.12, 0.12], createLip);
    const hit = new THREE.Mesh(grip, gripMaterial);
    hit.userData.noFrame = true;
    const addChutePart = (
      entry:
        | THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
        | THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>
    ) => {
      entry.scale.z = entry === hit ? length * 0.7 : length;
      holder.add(entry);
    };
    // The grip leaves both ends free, so the bin and the bakul still answer clicks there.
    forEach([base, ...lips, hit], addChutePart);
    return holder;
  };

  /** Lays the chutes afresh (the shared geometries and materials stay). */
  const set = (items: Item[]) => {
    [...group.children].forEach(removeFromParentForSet);
    if (items.length) {
      const makeItem = ({ chute, from, to, tone }: MakeItemInput) => make(chute, from, to, tone);
      group.add(...map(items, makeItem));
    }
  };

  return { group, set };
}

export type Chutes = ReturnType<typeof createChutes>;
