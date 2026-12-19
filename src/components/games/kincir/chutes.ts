import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Mill } from "./layout";
import { WOOD, WOOD_LIGHT } from "./pieces";
import type { Chute } from "./rules";

/**
 * The talang: a wooden trough from a bin's mouth on the loft down to a
 * bakul on the floor, one per pair ⟨sack, basket⟩. A chute of the chosen
 * sack glows gold; a sack with two chutes shows both in soga red (it would
 * jam the wheel). Each chute carries a wide invisible grip for clicking.
 */

export const chuteKey = ([s, b]: Chute) => JSON.stringify([s, b]);

/** Ends of a chute in the site frame. */
export const chuteEnds = (xs: number, xb: number, { loft, rowZ }: Mill) => ({
  from: new THREE.Vector3(xs, loft + 0.02, -rowZ + 0.4),
  to: new THREE.Vector3(xb, 0.42, rowZ - 0.32),
});

export type ChuteTone = "plain" | "chosen" | "split";

const UP = new THREE.Vector3(0, 0, 1);

export function createChutes(palette: GamePalette) {
  const { gold, soga } = palette;
  const group = new THREE.Group();
  const trough = new THREE.BoxGeometry(0.24, 0.07, 1);
  const lip = new THREE.BoxGeometry(0.04, 0.08, 1);
  const grip = new THREE.BoxGeometry(0.5, 0.36, 1);
  const gripMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
  const mats = {
    plain: makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.35 }),
    chosen: makeRisoMaterial({ color: gold, halftone: 0.3 }),
    split: makeRisoMaterial({ color: soga, halftone: 0.3 }),
  };
  const lipMat = makeRisoMaterial({ color: WOOD });

  /** One chute between two points, as a child of the site. */
  const make = (chute: Chute, from: THREE.Vector3, to: THREE.Vector3, tone: ChuteTone) => {
    const direction = to.clone().sub(from);
    const holder = pickable(new THREE.Group(), { chute: chuteKey(chute) });
    holder.position.copy(from).add(to).multiplyScalar(0.5);
    holder.quaternion.setFromUnitVectors(UP, direction.clone().normalize());
    const length = direction.length();
    const base = shadowed(new THREE.Mesh(trough, mats[tone]));
    const lips = map([-0.12, 0.12], (x) => {
      const mesh = shadowed(new THREE.Mesh(lip, lipMat));
      mesh.position.set(x, 0.05, 0);
      return mesh;
    });
    const hit = new THREE.Mesh(grip, gripMat);
    hit.userData.noFrame = true;
    // The grip leaves both ends free, so the bin and the bakul still answer clicks there.
    forEach([base, ...lips, hit], (entry) => {
      entry.scale.z = entry === hit ? length * 0.7 : length;
      holder.add(entry);
    });
    return holder;
  };

  /** Lays the chutes afresh (the shared geometries and materials stay). */
  const set = (items: { readonly chute: Chute; readonly from: THREE.Vector3; readonly to: THREE.Vector3; readonly tone: ChuteTone }[]) => {
    [...group.children].forEach((child) => child.removeFromParent());
    if (items.length) group.add(...map(items, ({ chute, from, to, tone }) => make(chute, from, to, tone)));
  };

  return { group, set };
}

export type Chutes = ReturnType<typeof createChutes>;
