import * as THREE from "three";
import { times } from "lodash-es";
import { createBrassBalanceScale } from "./sculpt-scale";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import { createSpices } from "./spice-tray-spices";

export function buildSpiceTrayDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const {
    teakPBR: teakSurface,
    darkTeakPBR: darkTeakSurface,
    rattanPBR: rattanSurface,
    clayPBR: claySurface,
  } = surface;
  const labels = assembly3dCopy.parts["spice-tray"];

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.14, 5.1),
    new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.85 })
  );
  plinth.position.y = -0.89;
  plinth.receiveShadow = true;
  root.add(plinth);

  const tray = new THREE.Group();
  const octagonBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.02, 1.88, 0.28, 8),
    new THREE.MeshStandardMaterial({
      ...darkTeakSurface,
      bumpScale: 0.045,
      roughness: 0.65,
    })
  );
  octagonBase.castShadow = octagonBase.receiveShadow = true;
  tray.add(octagonBase);

  const octagonInset = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.72, 0.06, 8),
    new THREE.MeshStandardMaterial({
      ...grainOf(teakSurface),
      bumpScale: 0.035,
      roughness: 0.55,
    })
  );
  octagonInset.position.y = 0.14;
  octagonInset.receiveShadow = true;
  tray.add(octagonInset);

  const rimMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.94, 0.135, 16, 8),
    new THREE.MeshStandardMaterial({
      ...rattanSurface,
      bumpScale: 0.06,
      roughness: 0.75,
    })
  );
  rimMesh.rotation.set(Math.PI / 2, 0, Math.PI / 8);
  rimMesh.position.y = 0.2;
  rimMesh.castShadow = true;
  tray.add(rimMesh);

  const brassMaterial = new THREE.MeshStandardMaterial({ color: 0xd9ad4e, roughness: 0.26, metalness: 0.82 });
  const createClasp = (index: number) => {
    const angle = (index / 8) * Math.PI * 2 + Math.PI / 8;
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), brassMaterial);
    clasp.position.set(Math.cos(angle) * 1.97, 0, Math.sin(angle) * 1.97);
    clasp.rotation.y = -angle + Math.PI / 2;
    return clasp;
  };
  const clasps = times(8, createClasp);
  tray.add(...clasps);
  registerPart(1, labels["1"], tray, new THREE.Vector3(0, -0.62, 0), new THREE.Vector3(0, -0.35, 0), 1.9);

  const spices = new THREE.Group();
  const { quills, stars, nuts } = createSpices({ teakSurface, darkTeakSurface });
  spices.add(...quills);
  spices.add(...stars);
  spices.add(...nuts);
  registerPart(2, labels["2"], spices, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(-0.35, 0.85, 0.2), 1.3);

  const sifter = new THREE.Group();
  const sifterRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.085, 16, 48),
    new THREE.MeshStandardMaterial({ ...grainOf(rattanSurface), bumpScale: 0.05, roughness: 0.68 })
  );
  sifterRim.rotation.x = Math.PI / 2;
  sifterRim.castShadow = true;
  const sifterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.0, 0.025, 36),
    new THREE.MeshStandardMaterial({
      ...grainOf(rattanSurface),
      bumpScale: 0.04,
      transparent: true,
      opacity: 0.78,
      roughness: 0.72,
    })
  );
  sifter.add(sifterRim, sifterMesh);
  registerPart(3, labels["3"], sifter, new THREE.Vector3(0, 0.38, 0), new THREE.Vector3(0.45, 1.75, -0.4), 1.15);

  const bowlGroup = new THREE.Group();
  const bowlPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.36, 0.02),
    new THREE.Vector2(0.68, 0.22),
    new THREE.Vector2(0.76, 0.52),
    new THREE.Vector2(0.68, 0.54),
    new THREE.Vector2(0.58, 0.24),
    new THREE.Vector2(0, 0.08),
  ];
  const clayBowl = new THREE.Mesh(
    new THREE.LatheGeometry(bowlPoints, 40),
    new THREE.MeshPhysicalMaterial({
      ...claySurface,
      bumpScale: 0.025,
      roughness: 0.22,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    })
  );
  clayBowl.castShadow = clayBowl.receiveShadow = true;
  bowlGroup.add(clayBowl);
  const scale = createBrassBalanceScale(surface);
  registerPart(
    4,
    labels["4"],
    scale,
    new THREE.Vector3(-1.62, -0.82, 1.48),
    new THREE.Vector3(-2.15, 0.72, 1.72),
    0.85
  );
  registerPart(
    5,
    labels["5"],
    bowlGroup,
    new THREE.Vector3(1.68, -0.68, 0.25),
    new THREE.Vector3(2.25, 0.75, 0.4),
    0.85
  );
}
