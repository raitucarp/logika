import * as THREE from "three";
import { times } from "lodash-es";
import { grainOf } from "./surface-textures";
import type { SharedSurfacePack } from "./types";

export interface SpicesContext {
  teakSurface: SharedSurfacePack["teakPBR"];
  darkTeakSurface: SharedSurfacePack["darkTeakPBR"];
}

export const createSpices = ({ teakSurface, darkTeakSurface }: SpicesContext) => {
  const cinMaterial = new THREE.MeshStandardMaterial({
    ...grainOf(teakSurface),
    bumpScale: 0.05,
    color: 0xa65028,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });

  const createQuill = (index: number) => {
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.32, 18, 1, true), cinMaterial);
    quill.position.set(-0.68 + index * 0.2, 0.14 + index * 0.1, 0.3 - index * 0.22);
    quill.rotation.set(0.32 + index * 0.18, 0.4, 1.15 - index * 0.18);
    quill.castShadow = true;
    return quill;
  };

  const quills = times(3, createQuill);

  const aniseMaterial = new THREE.MeshStandardMaterial({ color: 0x5c2812, roughness: 0.6 });

  const createStar = ([axis, starY, starZ]: number[]) => {
    const star = new THREE.Group();
    const createPod = (index: number) => {
      const angle = (index / 8) * Math.PI * 2;
      const pod = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), aniseMaterial);
      pod.rotation.set(0, angle, -Math.PI / 2);
      pod.position.set(Math.cos(angle) * 0.16, 0, Math.sin(angle) * 0.16);
      return pod;
    };
    const pods = times(8, createPod);
    star.add(...pods);
    star.position.set(axis, starY, starZ);
    return star;
  };

  const stars = [
    [0.05, 0.16, -0.32],
    [-0.2, 0.26, 0.42],
  ].map(createStar);

  const nutMaterial = new THREE.MeshStandardMaterial({
    ...grainOf(darkTeakSurface),
    bumpScale: 0.055,
    color: 0x9b5d38,
    roughness: 0.6,
  });

  const createNut = ([nutX, nutY, nutZ]: number[]) => {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), nutMaterial);
    nut.scale.set(1.25, 0.88, 0.92);
    nut.position.set(nutX, nutY, nutZ);
    nut.castShadow = true;
    return nut;
  };

  const nuts = [
    [0.55, 0.14, 0.22],
    [0.3, 0.22, -0.18],
    [0.8, 0.12, -0.3],
  ].map(createNut);

  return { quills, stars, nuts };
};
