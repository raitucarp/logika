import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import { hitBox } from "./sprites";

/**
 * A Saman dancer kneeling in the saf: folded legs, a black shirt with a
 * kerawang waistband, a bulang teleng headband in the dancer's own colour
 * (the colour of the sash), and two hands that meet on every clap. The body
 * sways with the chant; a selected dancer rises a little.
 */

const SHIRT = "#1f1d22";
const SKIN = "#c99a74";

const part = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone })));
  mesh.position.y = y;
  return mesh;
};

export function makeDancer(id: string, color: string, gold: string) {
  const group = pickable(new THREE.Group(), { dancer: id });
  const body = new THREE.Group();
  const legs = makeBlock(0.52, 0.16, 0.44, { color: SHIRT, halftone: 0.35 }, 0.06);
  legs.position.z = -0.04;
  const torso = part(new THREE.CapsuleGeometry(0.18, 0.28, 6, 12), SHIRT, 0.5, 0.4);
  const waist = part(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 14), gold, 0.33, 0.2);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 0.86, 0.2);
  const band = part(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 16), color, 0.92, 0.2);
  const crest = part(new THREE.BoxGeometry(0.05, 0.13, 0.04), color, 1.0, 0.2);
  crest.position.z = 0.1;
  const handGeometry = new THREE.SphereGeometry(0.06, 10, 8);
  const createHand = (side: number) => {
    const hand = part(handGeometry, SKIN, 0.52, 0.2);
    hand.position.set(side * 0.13, 0.52, 0.2);
    return hand;
  };
  const hands = map([-1, 1], createHand);
  body.add(legs, torso, waist, head, band, crest, ...hands);
  group.add(body, hitBox(0.85, 1.25, 0.8));
  const life = { lift: 0, want: 0 };

  return {
    id,
    group,
    /** Sway (radians), clap (0 apart … 1 together) and whether the dancer is picked up. */
    pose: (lean: number, clap: number, isLifted: boolean, deltaSeconds: number) => {
      life.want = isLifted ? 0.18 : 0;
      life.lift += (life.want - life.lift) * (1 - Math.exp(-deltaSeconds * 12));
      body.rotation.z = lean;
      body.position.y = life.lift;
      const setPositionX = (
        { position }: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>,
        index: number
      ) => (position.x = (index === 0 ? -1 : 1) * (0.04 + 0.1 * (1 - clap)));
      hands.forEach(setPositionX);
    },
  };
}

export type Dancer = ReturnType<typeof makeDancer>;
