import * as THREE from "three";
import { map } from "lodash-es";
import { makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

type Index = 0 | 1 | 2;

const VORTEX_AT: [number, number, number] = [-0.72, 2.35, -0.72];

export const MIRROR = "#cfe0e0";

/** The "pusaran": a round liquid mirror ringed by slowly counter-turning hoops. */
export function buildVortex(palette: GamePalette) {
  const { nila, soga, gold } = palette;
  const group = new THREE.Group();
  group.position.set(...VORTEX_AT);
  group.lookAt(new THREE.Vector3(VORTEX_AT[0] + 1, VORTEX_AT[1], VORTEX_AT[2] + 1));
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.5, 36), makeWaterMaterial(nila, MIRROR, 1));
  const createHoop = (radius: number, index: Index) => {
    const hoop = shadowed(
      new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.035, 8, 48, Math.PI * (1.2 + index * 0.3)),
        makeRisoMaterial({ color: index === 1 ? soga : gold, halftone: 0.2 })
      )
    );
    group.add(hoop);
    return hoop;
  };
  const hoops = map([0.56, 0.66, 0.76], createHoop);
  group.add(pool);
  return {
    group,
    tick: (elapsed: number) => {
      const setRotationZ = ({ rotation }: THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>, index: number) =>
        (rotation.z = elapsed * (index % 2 === 0 ? 0.5 : -0.7) + index);
      return hoops.forEach(setRotationZ);
    },
  };
}
