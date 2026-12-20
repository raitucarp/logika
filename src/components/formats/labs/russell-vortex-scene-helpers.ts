import * as THREE from "three";
import { flatMap, times } from "lodash-es";
import { addAll } from "@/lib/three-add";

export function addEchoes(root: THREE.Group, ringGeometry: THREE.TorusGeometry) {
  const createEchoe = (side: number) => {
    const createMesh = (index: number) => {
      const mesh = new THREE.Mesh(
        ringGeometry,
        new THREE.MeshStandardMaterial({
          color: 0xe6be5c,
          emissive: 0x6b4a10,
          metalness: 0.7,
          roughness: 0.25,
          transparent: true,
          opacity: 0.62 * Math.pow(0.7, index),
        })
      );
      mesh.position.set(side * (3.45 + index * 0.4 - index * index * 0.025), 0, -index * 0.05);
      mesh.rotation.y = side * 0.9;
      mesh.scale.setScalar(0.78 * Math.pow(0.8, index));
      return mesh;
    };
    return times(6, createMesh);
  };
  const echoes = flatMap([-1, 1], createEchoe);
  addAll(root, ...echoes);
}
