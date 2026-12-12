import * as THREE from "three";
import { times } from "lodash-es";
import { createBrassBalanceScale } from "./sculpt-scale";
import type { PartRegistrar, SharedPBRPack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";

export function buildSpiceTrayDiorama(
  root: THREE.Group,
  pbr: SharedPBRPack,
  registerPart: PartRegistrar
) {
  const { teakPBR, darkTeakPBR, rattanPBR, clayPBR } = pbr;
  const labels = assembly3dCopy.parts["spice-tray"];

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.14, 5.1),
    new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.85 })
  );
  plinth.position.y = -0.89;
  plinth.receiveShadow = true;
  root.add(plinth);

  const tray = new THREE.Group();
  const octBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.02, 1.88, 0.28, 8),
    new THREE.MeshStandardMaterial({
      map: darkTeakPBR.map, bumpMap: darkTeakPBR.bumpMap, bumpScale: 0.045,
      roughnessMap: darkTeakPBR.roughnessMap, roughness: 0.65,
    })
  );
  octBase.castShadow = octBase.receiveShadow = true;
  tray.add(octBase);

  const octInset = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.72, 0.06, 8),
    new THREE.MeshStandardMaterial({
      map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.035, roughness: 0.55,
    })
  );
  octInset.position.y = 0.14;
  octInset.receiveShadow = true;
  tray.add(octInset);

  const rimMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.94, 0.135, 16, 8),
    new THREE.MeshStandardMaterial({
      map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.06,
      roughnessMap: rattanPBR.roughnessMap, roughness: 0.75,
    })
  );
  rimMesh.rotation.set(Math.PI / 2, 0, Math.PI / 8);
  rimMesh.position.y = 0.2;
  rimMesh.castShadow = true;
  tray.add(rimMesh);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9ad4e, roughness: 0.26, metalness: 0.82 });
  const clasps = times(8, (i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), brassMat);
    clasp.position.set(Math.cos(a) * 1.97, 0, Math.sin(a) * 1.97);
    clasp.rotation.y = -a + Math.PI / 2;
    return clasp;
  });
  tray.add(...clasps);
  registerPart(1, labels["1"], tray, new THREE.Vector3(0, -0.62, 0), new THREE.Vector3(0, -0.35, 0), 1.9);

  const spices = new THREE.Group();
  const cinMat = new THREE.MeshStandardMaterial({
    map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.05,
    color: 0xa65028, roughness: 0.72, side: THREE.DoubleSide,
  });
  const quills = times(3, (i) => {
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.32, 18, 1, true), cinMat);
    quill.position.set(-0.68 + i * 0.2, 0.14 + i * 0.1, 0.3 - i * 0.22);
    quill.rotation.set(0.32 + i * 0.18, 0.4, 1.15 - i * 0.18);
    quill.castShadow = true;
    return quill;
  });
  spices.add(...quills);

  const aniseMat = new THREE.MeshStandardMaterial({ color: 0x5c2812, roughness: 0.6 });
  const stars = [[0.05, 0.16, -0.32], [-0.2, 0.26, 0.42]].map(([ax, ay, az]) => {
    const star = new THREE.Group();
    const pods = times(8, (p) => {
      const a = (p / 8) * Math.PI * 2;
      const pod = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), aniseMat);
      pod.rotation.set(0, a, -Math.PI / 2);
      pod.position.set(Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16);
      return pod;
    });
    star.add(...pods);
    star.position.set(ax, ay, az);
    return star;
  });
  spices.add(...stars);

  const nutMat = new THREE.MeshStandardMaterial({
    map: darkTeakPBR.map, bumpMap: darkTeakPBR.bumpMap, bumpScale: 0.055, color: 0x9b5d38, roughness: 0.6,
  });
  const nuts = [[0.55, 0.14, 0.22], [0.3, 0.22, -0.18], [0.8, 0.12, -0.3]].map(([nx, ny, nz]) => {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), nutMat);
    nut.scale.set(1.25, 0.88, 0.92);
    nut.position.set(nx, ny, nz);
    nut.castShadow = true;
    return nut;
  });
  spices.add(...nuts);
  registerPart(2, labels["2"], spices, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(-0.35, 0.85, 0.2), 1.3);

  const sifter = new THREE.Group();
  const sRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.085, 16, 48),
    new THREE.MeshStandardMaterial({ map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.05, roughness: 0.68 })
  );
  sRim.rotation.x = Math.PI / 2;
  sRim.castShadow = true;
  const sMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.0, 0.025, 36),
    new THREE.MeshStandardMaterial({
      map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.04, transparent: true, opacity: 0.78, roughness: 0.72,
    })
  );
  sifter.add(sRim, sMesh);
  registerPart(3, labels["3"], sifter, new THREE.Vector3(0, 0.38, 0), new THREE.Vector3(0.45, 1.75, -0.4), 1.15);

  const bowlGroup = new THREE.Group();
  const bowlPts = [
    new THREE.Vector2(0, 0), new THREE.Vector2(0.36, 0.02), new THREE.Vector2(0.68, 0.22),
    new THREE.Vector2(0.76, 0.52), new THREE.Vector2(0.68, 0.54), new THREE.Vector2(0.58, 0.24),
    new THREE.Vector2(0, 0.08),
  ];
  const clayBowl = new THREE.Mesh(
    new THREE.LatheGeometry(bowlPts, 40),
    new THREE.MeshPhysicalMaterial({
      map: clayPBR.map, bumpMap: clayPBR.bumpMap, bumpScale: 0.025,
      roughnessMap: clayPBR.roughnessMap, roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.12,
    })
  );
  clayBowl.castShadow = clayBowl.receiveShadow = true;
  bowlGroup.add(clayBowl);
  const scale = createBrassBalanceScale(pbr);
  registerPart(4, labels["4"], scale, new THREE.Vector3(-1.62, -0.82, 1.48), new THREE.Vector3(-2.15, 0.72, 1.72), 0.85);
  registerPart(5, labels["5"], bowlGroup, new THREE.Vector3(1.68, -0.68, 0.25), new THREE.Vector3(2.25, 0.75, 0.4), 0.85);
}
