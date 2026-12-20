import * as THREE from "three";
import { createBloomingLotus, createScallopedPadGeometry } from "./sculpt-lotus";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";

export function buildLotusNestDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const {
    teakPBR: teakSurface,
    rattanPBR: rattanSurface,
    jadeWaterPBR: jadeWaterSurface,
    leafOuterPBR: leafOuterSurface,
    leafInnerPBR: leafInnerSurface,
    coralPetalPBR: coralPetalSurface,
  } = surface;
  const labels = assembly3dCopy.parts["lotus-nest"];

  const pedPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(2.38, 0),
    new THREE.Vector2(2.44, 0.14),
    new THREE.Vector2(2.28, 0.42),
    new THREE.Vector2(2.12, 0.48),
    new THREE.Vector2(0, 0.48),
  ];
  const pedBase = new THREE.Mesh(
    new THREE.LatheGeometry(pedPoints, 56),
    new THREE.MeshStandardMaterial({
      ...teakSurface,
      bumpScale: 0.04,
      roughness: 0.52,
    })
  );
  pedBase.position.y = -0.94;
  pedBase.castShadow = pedBase.receiveShadow = true;
  root.add(pedBase);

  const rattanBand = new THREE.Mesh(
    new THREE.CylinderGeometry(2.36, 2.4, 0.2, 56, 1, true),
    new THREE.MeshStandardMaterial({
      ...grainOf(rattanSurface),
      bumpScale: 0.06,
      roughness: 0.7,
    })
  );
  rattanBand.position.y = -0.72;
  root.add(rattanBand);

  const waterDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(2.06, 2.06, 0.22, 56),
    new THREE.MeshPhysicalMaterial({
      ...jadeWaterSurface,
      bumpScale: 0.035,
      roughness: 0.1,
      transmission: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  waterDisk.position.y = -0.45;
  waterDisk.receiveShadow = true;
  root.add(waterDisk);

  const pad1Group = new THREE.Group();
  const pad1 = new THREE.Mesh(
    createScallopedPadGeometry(1.78, 12, 0.075),
    new THREE.MeshStandardMaterial({
      ...leafOuterSurface,
      bumpScale: 0.055,
      roughness: 0.55,
    })
  );
  pad1.castShadow = pad1.receiveShadow = true;
  pad1Group.add(pad1);
  registerPart(1, labels["1"], pad1Group, new THREE.Vector3(0, -0.32, 0), new THREE.Vector3(-0.6, 0.38, 0.2), 1.8);

  const pad2Group = new THREE.Group();
  const pad2 = new THREE.Mesh(
    createScallopedPadGeometry(1.16, 10, 0.065),
    new THREE.MeshStandardMaterial({
      ...leafInnerSurface,
      bumpScale: 0.055,
      roughness: 0.48,
    })
  );
  pad2.castShadow = pad2.receiveShadow = true;
  pad2Group.add(pad2);

  const goldRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.032, 14, 56),
    new THREE.MeshStandardMaterial({ color: 0xe6bc54, roughness: 0.22, metalness: 0.85 })
  );
  goldRim.rotation.x = Math.PI / 2;
  goldRim.position.y = 0.06;
  pad2Group.add(goldRim);
  registerPart(2, labels["2"], pad2Group, new THREE.Vector3(0, -0.18, 0), new THREE.Vector3(0.75, 0.92, -0.25), 1.2);

  const seedVersusPouch = new THREE.Group();
  const goldSeedMaterial = new THREE.MeshStandardMaterial({ color: 0xe6bc54, roughness: 0.24, metalness: 0.82 });
  const looseSeed = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 18), goldSeedMaterial);
  looseSeed.scale.set(1.0, 1.25, 1.0);
  looseSeed.position.set(-0.26, 0.14, 0.04);
  looseSeed.castShadow = true;
  const seedBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.018, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x9c7224, roughness: 0.35, metalness: 0.7 })
  );
  seedBase.rotation.x = Math.PI / 2;
  seedBase.position.set(-0.26, 0.02, 0.04);

  const pouchMaterial = new THREE.MeshStandardMaterial({
    ...grainOf(leafInnerSurface),
    bumpScale: 0.04,
    color: 0x264b6e,
    roughness: 0.45,
  });
  const pouchPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.28, 0.14),
    new THREE.Vector2(0.24, 0.24),
    new THREE.Vector2(0.19, 0.23),
    new THREE.Vector2(0.21, 0.12),
    new THREE.Vector2(0, 0.05),
  ];
  const pouch = new THREE.Mesh(new THREE.LatheGeometry(pouchPoints, 28), pouchMaterial);
  pouch.position.set(0.24, 0, -0.02);
  pouch.castShadow = pouch.receiveShadow = true;
  const pouchSeed = looseSeed.clone();
  pouchSeed.position.set(0.24, 0.17, -0.02);
  seedVersusPouch.add(looseSeed, seedBase, pouch, pouchSeed);
  registerPart(
    3,
    labels["3"],
    seedVersusPouch,
    new THREE.Vector3(1.14, -0.22, 0.9),
    new THREE.Vector3(1.62, 0.96, 1.12),
    0.65
  );

  const lotusGroup = createBloomingLotus(1.18, false, coralPetalSurface);
  registerPart(4, labels["4"], lotusGroup, new THREE.Vector3(0, -0.05, 0), new THREE.Vector3(0, 1.55, 0), 1.05);
}
