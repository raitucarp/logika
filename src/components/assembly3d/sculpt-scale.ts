import * as THREE from "three";
import { times } from "lodash-es";
import { grainOf } from "./pbr-surface";
import type { PartRegistrar, SharedPBRPack } from "./types";

function makeSpicePan(
  brassMat: THREE.MeshStandardMaterial,
  spiceMat: THREE.MeshStandardMaterial,
  seedMat: THREE.MeshStandardMaterial
) {
  const panGroup = new THREE.Group();
  const panPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.32, 0.1),
    new THREE.Vector2(0.29, 0.11),
    new THREE.Vector2(0.21, 0.04),
    new THREE.Vector2(0, 0.03),
  ];
  const pan = new THREE.Mesh(new THREE.LatheGeometry(panPts, 28), brassMat);
  pan.castShadow = true;
  panGroup.add(pan);

  const cords = times(3, (i) => {
    const angle = (i / 3) * Math.PI * 2;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.56, 8), brassMat);
    cord.position.set(Math.cos(angle) * 0.14, 0.34, Math.sin(angle) * 0.14);
    cord.rotation.z = Math.cos(angle) * 0.42;
    cord.rotation.x = -Math.sin(angle) * 0.42;
    return cord;
  });
  panGroup.add(...cords);

  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.28, 12), spiceMat);
  quill.rotation.set(0.3, 0.4, 1.35);
  quill.position.set(-0.04, 0.07, 0.02);
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), seedMat);
  nut.scale.set(1.2, 0.88, 0.92);
  nut.position.set(0.09, 0.08, -0.04);
  panGroup.add(quill, nut);
  return panGroup;
}

export function createBrassBalanceScale(pbr: SharedPBRPack) {
  const { darkTeakPBR, teakPBR } = pbr;
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.1, 0.48),
    new THREE.MeshStandardMaterial({
      ...grainOf(darkTeakPBR),
      bumpScale: 0.04,
      roughness: 0.58,
    })
  );
  base.position.y = 0.05;
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad4e,
    roughness: 0.24,
    metalness: 0.85,
  });
  const spiceMat = new THREE.MeshStandardMaterial({
    map: teakPBR.map,
    color: 0xa65028,
    roughness: 0.68,
  });
  const seedMat = new THREE.MeshStandardMaterial({
    map: darkTeakPBR.map,
    color: 0x8d4f2c,
    roughness: 0.58,
  });

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.062, 1.05, 18), brassMat);
  pillar.position.y = 0.62;
  pillar.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), brassMat);
  finial.position.y = 1.18;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 16), brassMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 1.1;
  beam.castShadow = true;
  group.add(pillar, finial, beam);

  const leftPan = makeSpicePan(brassMat, spiceMat, seedMat);
  leftPan.position.set(-0.54, 0.5, 0);
  const rightPan = makeSpicePan(brassMat, spiceMat, seedMat);
  rightPan.position.set(0.54, 0.5, 0);
  group.add(leftPan, rightPan);

  return group;
}

export type ScalePartBuilder = (pbr: SharedPBRPack, registerPart: PartRegistrar) => void;
