import * as THREE from "three";
import { grainOf } from "./surface-textures";
import type { SurfaceTextureSet } from "./types";

export function makeCeramicPond(ceramicSurface: SurfaceTextureSet, waterSurface: SurfaceTextureSet, waterY: number) {
  const pond = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.145, 20, 56),
    new THREE.MeshPhysicalMaterial({
      ...ceramicSurface,
      bumpScale: 0.025,
      roughness: 0.2,
      clearcoat: 0.92,
    })
  );
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(1.14, 1.14, 0.16, 48),
    new THREE.MeshPhysicalMaterial({
      ...grainOf(waterSurface),
      bumpScale: 0.035,
      roughness: 0.08,
      transmission: 0.32,
      clearcoat: 1.0,
    })
  );
  water.position.y = waterY;
  pond.add(rim, water);
  return pond;
}
