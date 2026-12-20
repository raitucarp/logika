import * as THREE from "three";
import { createBloomingLotus } from "./sculpt-lotus";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { CreateMiniInput } from "./diorama-twin-ponds-types";
import { makeCeramicPond } from "./sculpt-ceramic-pond";

export function buildTwinPondsDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const {
    teakPBR: teakSurface,
    darkTeakPBR: darkTeakSurface,
    rattanPBR: rattanSurface,
    amberCeramicPBR: amberCeramicSurface,
    tealCeramicPBR: tealCeramicSurface,
    amberWaterPBR: amberWaterSurface,
    tealWaterPBR: tealWaterSurface,
    goldPetalPBR: goldPetalSurface,
  } = surface;
  const labels = assembly3dCopy.parts["twin-ponds"];

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.48, 0.34, 56),
    new THREE.MeshStandardMaterial({
      ...darkTeakSurface,
      bumpScale: 0.045,
      roughness: 0.62,
    })
  );
  deck.position.y = -0.78;
  deck.receiveShadow = deck.castShadow = true;
  root.add(deck);

  const deckRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.12, 16, 56),
    new THREE.MeshStandardMaterial({ ...grainOf(rattanSurface), bumpScale: 0.06, roughness: 0.68 })
  );
  deckRim.rotation.x = Math.PI / 2;
  deckRim.position.y = -0.62;
  root.add(deckRim);

  registerPart(
    1,
    labels["1"],
    makeCeramicPond(amberCeramicSurface, amberWaterSurface, -0.04),
    new THREE.Vector3(-0.78, -0.44, 0),
    new THREE.Vector3(-1.55, 0.18, 0.25),
    1.2
  );
  registerPart(
    2,
    labels["2"],
    makeCeramicPond(tealCeramicSurface, tealWaterSurface, -0.02),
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
      color: 0xf4cc64,
      roughness: 0.08,
      clearcoat: 1.0,
      emissive: 0x805a14,
      emissiveIntensity: 0.28,
    })
  );
  const goldLotus = createBloomingLotus(0.56, true, goldPetalSurface);
  goldLotus.position.y = 0.12;
  centerLens.add(lensRing, lensWater, goldLotus);
  registerPart(3, labels["3"], centerLens, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(0, 1.05, 0.35), 0.75);

  const familyGroup = new THREE.Group();
  const basinSpecifications = [
    { x: -0.66, y: 0.02, z: 0.08, ceramic: amberCeramicSurface, water: amberWaterSurface },
    { x: 0, y: 0.11, z: 0.22, ceramic: tealCeramicSurface, water: tealWaterSurface },
    { x: 0.66, y: 0.2, z: 0.08, ceramic: amberCeramicSurface, water: tealWaterSurface },
  ];
  const createMini = ({ ceramic: color, water: width, x, y, z }: CreateMiniInput) => {
    const mini = makeCeramicPond(color, width, -0.02);
    mini.scale.setScalar(0.32);
    mini.position.set(x, y, z);
    return mini;
  };
  familyGroup.add(...basinSpecifications.map(createMini));
  const channelMaterial = new THREE.MeshStandardMaterial({ color: 0xe2b652, roughness: 0.25, metalness: 0.78 });
  const channel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.38, 12), channelMaterial);
  channel.rotation.z = Math.PI / 2;
  channel.position.set(0, 0.06, 0.12);
  familyGroup.add(channel);
  registerPart(4, labels["4"], familyGroup, new THREE.Vector3(0, -0.48, 1.52), new THREE.Vector3(0, 1.08, 1.92), 0.95);

  const gateGroup = new THREE.Group();
  const bamMaterial = new THREE.MeshStandardMaterial({
    ...grainOf(rattanSurface),
    bumpScale: 0.045,
    color: 0xc9a35d,
    roughness: 0.52,
  });
  const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1.65, 16), bamMaterial);
  leftPost.position.set(-0.62, 0.72, 0);
  leftPost.castShadow = true;
  const rightPost = leftPost.clone();
  rightPost.position.x = 0.62;
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.68, 16), bamMaterial);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, 1.46, 0);
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(1.14, 0.58, 0.09),
    new THREE.MeshStandardMaterial({ ...grainOf(teakSurface), bumpScale: 0.045, roughness: 0.56 })
  );
  panel.position.set(0, 0.92, 0);
  panel.castShadow = true;
  gateGroup.add(leftPost, rightPost, topBar, panel);
  registerPart(5, labels["5"], gateGroup, new THREE.Vector3(0, -0.52, -1.05), new THREE.Vector3(0, 1.15, -1.45), 0.9);
}
