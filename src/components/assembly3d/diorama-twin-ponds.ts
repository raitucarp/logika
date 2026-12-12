import * as THREE from "three";
import { createBloomingLotus } from "./sculpt-lotus";
import type { PBRTextureSet, PartRegistrar, SharedPBRPack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";

function makeCeramicPond(ceramicPBR: PBRTextureSet, waterPBR: PBRTextureSet, waterY: number) {
  const pond = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.145, 20, 56),
    new THREE.MeshPhysicalMaterial({
      map: ceramicPBR.map, bumpMap: ceramicPBR.bumpMap, bumpScale: 0.025,
      roughnessMap: ceramicPBR.roughnessMap, roughness: 0.2, clearcoat: 0.92,
    })
  );
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(1.14, 1.14, 0.16, 48),
    new THREE.MeshPhysicalMaterial({
      map: waterPBR.map, bumpMap: waterPBR.bumpMap, bumpScale: 0.035,
      roughness: 0.08, transmission: 0.32, clearcoat: 1.0,
    })
  );
  water.position.y = waterY;
  pond.add(rim, water);
  return pond;
}

export function buildTwinPondsDiorama(
  root: THREE.Group,
  pbr: SharedPBRPack,
  registerPart: PartRegistrar
) {
  const { teakPBR, darkTeakPBR, rattanPBR, amberCeramicPBR, tealCeramicPBR, amberWaterPBR, tealWaterPBR, goldPetalPBR } = pbr;
  const labels = assembly3dCopy.parts["twin-ponds"];

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.48, 0.34, 56),
    new THREE.MeshStandardMaterial({
      map: darkTeakPBR.map, bumpMap: darkTeakPBR.bumpMap, bumpScale: 0.045,
      roughnessMap: darkTeakPBR.roughnessMap, roughness: 0.62,
    })
  );
  deck.position.y = -0.78;
  deck.receiveShadow = deck.castShadow = true;
  root.add(deck);

  const deckRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.12, 16, 56),
    new THREE.MeshStandardMaterial({ map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.06, roughness: 0.68 })
  );
  deckRim.rotation.x = Math.PI / 2;
  deckRim.position.y = -0.62;
  root.add(deckRim);

  registerPart(
    1,
    labels["1"],
    makeCeramicPond(amberCeramicPBR, amberWaterPBR, -0.04),
    new THREE.Vector3(-0.78, -0.44, 0),
    new THREE.Vector3(-1.55, 0.18, 0.25),
    1.2
  );
  registerPart(
    2,
    labels["2"],
    makeCeramicPond(tealCeramicPBR, tealWaterPBR, -0.02),
    new THREE.Vector3(0.78, -0.42, 0),
    new THREE.Vector3(1.55, 0.25, -0.25),
    1.2
  );

  const centerLens = new THREE.Group();
  const lensRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.068, 18, 48),
    new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.2, metalness: 0.85 })
  );
  lensRing.rotation.x = Math.PI / 2;
  const lensWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.66, 0.18, 40),
    new THREE.MeshPhysicalMaterial({
      color: 0xf4cc64, roughness: 0.08, clearcoat: 1.0, emissive: 0x805a14, emissiveIntensity: 0.28,
    })
  );
  const goldLotus = createBloomingLotus(0.56, true, goldPetalPBR);
  goldLotus.position.y = 0.12;
  centerLens.add(lensRing, lensWater, goldLotus);
  registerPart(3, labels["3"], centerLens, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(0, 1.05, 0.35), 0.75);

  const familyGroup = new THREE.Group();
  const basinSpecs = [
    { x: -0.66, y: 0.02, z: 0.08, c: amberCeramicPBR, w: amberWaterPBR },
    { x: 0, y: 0.11, z: 0.22, c: tealCeramicPBR, w: tealWaterPBR },
    { x: 0.66, y: 0.2, z: 0.08, c: amberCeramicPBR, w: tealWaterPBR },
  ];
  familyGroup.add(
    ...basinSpecs.map((b) => {
      const mini = makeCeramicPond(b.c, b.w, -0.02);
      mini.scale.setScalar(0.32);
      mini.position.set(b.x, b.y, b.z);
      return mini;
    })
  );
  const channelMat = new THREE.MeshStandardMaterial({ color: 0xe2b652, roughness: 0.25, metalness: 0.78 });
  const channel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.38, 12), channelMat);
  channel.rotation.z = Math.PI / 2;
  channel.position.set(0, 0.06, 0.12);
  familyGroup.add(channel);
  registerPart(
    4,
    labels["4"],
    familyGroup,
    new THREE.Vector3(0, -0.48, 1.52),
    new THREE.Vector3(0, 1.08, 1.92),
    0.95
  );

  const gateGroup = new THREE.Group();
  const bamMat = new THREE.MeshStandardMaterial({
    map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.045, color: 0xc9a35d, roughness: 0.52,
  });
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1.65, 16), bamMat);
  postL.position.set(-0.62, 0.72, 0);
  postL.castShadow = true;
  const postR = postL.clone();
  postR.position.x = 0.62;
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.68, 16), bamMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, 1.46, 0);
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(1.14, 0.58, 0.09),
    new THREE.MeshStandardMaterial({ map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.045, roughness: 0.56 })
  );
  panel.position.set(0, 0.92, 0);
  panel.castShadow = true;
  gateGroup.add(postL, postR, topBar, panel);
  registerPart(5, labels["5"], gateGroup, new THREE.Vector3(0, -0.52, -1.05), new THREE.Vector3(0, 1.15, -1.45), 0.9);
}
