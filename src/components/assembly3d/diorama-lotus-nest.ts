import * as THREE from "three";
import { createBloomingLotus, createScallopedPadGeometry } from "./sculpt-lotus";
import type { PartRegistrar, SharedPBRPack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";

export function buildLotusNestDiorama(
  root: THREE.Group,
  pbr: SharedPBRPack,
  registerPart: PartRegistrar
) {
  const { teakPBR, rattanPBR, jadeWaterPBR, leafOuterPBR, leafInnerPBR, coralPetalPBR } = pbr;
  const labels = assembly3dCopy.parts["lotus-nest"];

  const pedPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(2.38, 0),
    new THREE.Vector2(2.44, 0.14),
    new THREE.Vector2(2.28, 0.42),
    new THREE.Vector2(2.12, 0.48),
    new THREE.Vector2(0, 0.48),
  ];
  const pedBase = new THREE.Mesh(
    new THREE.LatheGeometry(pedPts, 56),
    new THREE.MeshStandardMaterial({
      map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.04,
      roughnessMap: teakPBR.roughnessMap, roughness: 0.52,
    })
  );
  pedBase.position.y = -0.94;
  pedBase.castShadow = pedBase.receiveShadow = true;
  root.add(pedBase);

  const rattanBand = new THREE.Mesh(
    new THREE.CylinderGeometry(2.36, 2.4, 0.2, 56, 1, true),
    new THREE.MeshStandardMaterial({
      map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.06, roughness: 0.7,
    })
  );
  rattanBand.position.y = -0.72;
  root.add(rattanBand);

  const waterDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(2.06, 2.06, 0.22, 56),
    new THREE.MeshPhysicalMaterial({
      map: jadeWaterPBR.map, bumpMap: jadeWaterPBR.bumpMap, bumpScale: 0.035,
      roughnessMap: jadeWaterPBR.roughnessMap, roughness: 0.1,
      transmission: 0.38, clearcoat: 1.0, clearcoatRoughness: 0.06,
    })
  );
  waterDisk.position.y = -0.45;
  waterDisk.receiveShadow = true;
  root.add(waterDisk);

  const pad1Group = new THREE.Group();
  const pad1 = new THREE.Mesh(
    createScallopedPadGeometry(1.78, 12, 0.075),
    new THREE.MeshStandardMaterial({
      map: leafOuterPBR.map, bumpMap: leafOuterPBR.bumpMap, bumpScale: 0.055,
      roughnessMap: leafOuterPBR.roughnessMap, roughness: 0.55,
    })
  );
  pad1.castShadow = pad1.receiveShadow = true;
  pad1Group.add(pad1);
  registerPart(1, labels["1"], pad1Group, new THREE.Vector3(0, -0.32, 0), new THREE.Vector3(-0.6, 0.38, 0.2), 1.8);

  const pad2Group = new THREE.Group();
  const pad2 = new THREE.Mesh(
    createScallopedPadGeometry(1.16, 10, 0.065),
    new THREE.MeshStandardMaterial({
      map: leafInnerPBR.map, bumpMap: leafInnerPBR.bumpMap, bumpScale: 0.055,
      roughnessMap: leafInnerPBR.roughnessMap, roughness: 0.48,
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

  const seedVsPouch = new THREE.Group();
  const goldSeedMat = new THREE.MeshStandardMaterial({ color: 0xe6bc54, roughness: 0.24, metalness: 0.82 });
  const looseSeed = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 18), goldSeedMat);
  looseSeed.scale.set(1.0, 1.25, 1.0);
  looseSeed.position.set(-0.26, 0.14, 0.04);
  looseSeed.castShadow = true;
  const seedBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.018, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x9c7224, roughness: 0.35, metalness: 0.7 })
  );
  seedBase.rotation.x = Math.PI / 2;
  seedBase.position.set(-0.26, 0.02, 0.04);

  const pouchMat = new THREE.MeshStandardMaterial({
    map: leafInnerPBR.map,
    bumpMap: leafInnerPBR.bumpMap,
    bumpScale: 0.04,
    color: 0x264b6e,
    roughness: 0.45,
  });
  const pouchPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.28, 0.14),
    new THREE.Vector2(0.24, 0.24),
    new THREE.Vector2(0.19, 0.23),
    new THREE.Vector2(0.21, 0.12),
    new THREE.Vector2(0, 0.05),
  ];
  const pouch = new THREE.Mesh(new THREE.LatheGeometry(pouchPts, 28), pouchMat);
  pouch.position.set(0.24, 0, -0.02);
  pouch.castShadow = pouch.receiveShadow = true;
  const pouchSeed = looseSeed.clone();
  pouchSeed.position.set(0.24, 0.17, -0.02);
  seedVsPouch.add(looseSeed, seedBase, pouch, pouchSeed);
  registerPart(
    3,
    labels["3"],
    seedVsPouch,
    new THREE.Vector3(1.14, -0.22, 0.9),
    new THREE.Vector3(1.62, 0.96, 1.12),
    0.65
  );

  const lotusGroup = createBloomingLotus(1.18, false, coralPetalPBR);
  registerPart(4, labels["4"], lotusGroup, new THREE.Vector3(0, -0.05, 0), new THREE.Vector3(0, 1.55, 0), 1.05);
}
