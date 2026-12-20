import * as THREE from "three";
import { times } from "lodash-es";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";

function makeSpicePan(
  brassMaterial: THREE.MeshStandardMaterial,
  spiceMaterial: THREE.MeshStandardMaterial,
  seedMaterial: THREE.MeshStandardMaterial
) {
  const panGroup = new THREE.Group();
  const panPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.32, 0.1),
    new THREE.Vector2(0.29, 0.11),
    new THREE.Vector2(0.21, 0.04),
    new THREE.Vector2(0, 0.03),
  ];
  const pan = new THREE.Mesh(new THREE.LatheGeometry(panPoints, 28), brassMaterial);
  pan.castShadow = true;
  panGroup.add(pan);
  const createCord = (index: number) => {
    const angle = (index / 3) * Math.PI * 2;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.56, 8), brassMaterial);
    cord.position.set(Math.cos(angle) * 0.14, 0.34, Math.sin(angle) * 0.14);
    cord.rotation.z = Math.cos(angle) * 0.42;
    cord.rotation.x = -Math.sin(angle) * 0.42;
    return cord;
  };

  const cords = times(3, createCord);
  panGroup.add(...cords);

  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.28, 12), spiceMaterial);
  quill.rotation.set(0.3, 0.4, 1.35);
  quill.position.set(-0.04, 0.07, 0.02);
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), seedMaterial);
  nut.scale.set(1.2, 0.88, 0.92);
  nut.position.set(0.09, 0.08, -0.04);
  panGroup.add(quill, nut);
  return panGroup;
}

export function createBrassBalanceScale(surface: SharedSurfacePack) {
  const { darkTeakPBR: darkTeakSurface, teakPBR: teakSurface } = surface;
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.1, 0.48),
    new THREE.MeshStandardMaterial({
      ...grainOf(darkTeakSurface),
      bumpScale: 0.04,
      roughness: 0.58,
    })
  );
  base.position.y = 0.05;
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  const brassMaterial = new THREE.MeshStandardMaterial({
    color: 0xd9ad4e,
    roughness: 0.24,
    metalness: 0.85,
  });
  const spiceMaterial = new THREE.MeshStandardMaterial({
    map: teakSurface.map,
    color: 0xa65028,
    roughness: 0.68,
  });
  const seedMaterial = new THREE.MeshStandardMaterial({
    map: darkTeakSurface.map,
    color: 0x8d4f2c,
    roughness: 0.58,
  });

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.062, 1.05, 18), brassMaterial);
  pillar.position.y = 0.62;
  pillar.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), brassMaterial);
  finial.position.y = 1.18;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 16), brassMaterial);
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 1.1;
  beam.castShadow = true;
  group.add(pillar, finial, beam);

  const leftPan = makeSpicePan(brassMaterial, spiceMaterial, seedMaterial);
  leftPan.position.set(-0.54, 0.5, 0);
  const rightPan = makeSpicePan(brassMaterial, spiceMaterial, seedMaterial);
  rightPan.position.set(0.54, 0.5, 0);
  group.add(leftPan, rightPan);

  return group;
}

export type ScalePartBuilder = (surface: SharedSurfacePack, registerPart: PartRegistrar) => void;
