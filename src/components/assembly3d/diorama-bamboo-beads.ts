import * as THREE from "three";
import { times } from "lodash-es";
import { createScallopedPadGeometry } from "./sculpt-lotus";
import type { PartRegistrar, SharedPBRPack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";

export function buildBambooBeadsDiorama(
  root: THREE.Group,
  pbr: SharedPBRPack,
  registerPart: PartRegistrar
) {
  const { teakPBR, rattanPBR, jadeWaterPBR, leafOuterPBR } = pbr;
  const labels = assembly3dCopy.parts["bamboo-beads"];

  const plinthWater = new THREE.Mesh(
    new THREE.BoxGeometry(4.3, 0.36, 4.3),
    new THREE.MeshPhysicalMaterial({
      map: jadeWaterPBR.map, bumpMap: jadeWaterPBR.bumpMap, bumpScale: 0.03,
      roughness: 0.12, transmission: 0.42, clearcoat: 1.0,
    })
  );
  plinthWater.position.y = -0.76;
  plinthWater.receiveShadow = true;
  root.add(plinthWater);

  const tierSpecs = [
    { step: 1, label: labels["1"], r: 1.65, y: -0.48, ex: new THREE.Vector3(-0.6, 0.25, 0.3), col: 0x5c8964 },
    { step: 2, label: labels["2"], r: 1.2, y: -0.08, ex: new THREE.Vector3(0.7, 0.78, -0.2), col: 0x6f9b60 },
    { step: 3, label: labels["3"], r: 0.8, y: 0.32, ex: new THREE.Vector3(-0.35, 1.28, -0.35), col: 0x84ad5c },
  ];

  tierSpecs.forEach((spec, idx) => {
    const g = new THREE.Group();
    const rock = new THREE.Mesh(
      createScallopedPadGeometry(spec.r, 5 + idx, 0.24),
      new THREE.MeshStandardMaterial({
        map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.05, color: 0x9aa896, roughness: 0.78,
      })
    );
    rock.castShadow = rock.receiveShadow = true;
    g.add(rock);

    const moss = new THREE.Mesh(
      createScallopedPadGeometry(spec.r * 0.9, 5 + idx, 0.08),
      new THREE.MeshStandardMaterial({
        map: leafOuterPBR.map, bumpMap: leafOuterPBR.bumpMap, bumpScale: 0.04, color: spec.col, roughness: 0.82,
      })
    );
    moss.position.y = 0.22;
    moss.receiveShadow = true;
    g.add(moss);

    if (idx === 0 || idx === 2) {
      const pav = new THREE.Group();
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(idx === 2 ? 0.42 : 0.34, 0.36, 4),
        new THREE.MeshStandardMaterial({ map: teakPBR.map, bumpMap: teakPBR.bumpMap, bumpScale: 0.03, roughness: 0.55 })
      );
      roof.position.y = 0.44;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.28, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x766452, roughness: 0.78 })
      );
      base.position.y = 0.16;
      pav.add(roof, base);
      pav.position.set(idx === 2 ? 0 : -0.95, 0.26, idx === 2 ? 0 : 0.42);
      g.add(pav);
    }

    registerPart(spec.step, spec.label, g, new THREE.Vector3(0, spec.y, 0), spec.ex, spec.r * 0.95);
  });

  const beadGroup = new THREE.Group();
  const cordCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.05, 0.42, 0.3),
      new THREE.Vector3(-1.3, 1.38, -1.05),
      new THREE.Vector3(0.0, 1.75, -1.25),
      new THREE.Vector3(1.45, 1.4, -0.68),
      new THREE.Vector3(2.05, 0.52, 0.58),
      new THREE.Vector3(0.9, 0.15, 1.58),
      new THREE.Vector3(-1.18, 0.24, 1.5),
    ],
    true
  );
  const cordMesh = new THREE.Mesh(
    new THREE.TubeGeometry(cordCurve, 96, 0.048, 12, true),
    new THREE.MeshStandardMaterial({
      map: rattanPBR.map, bumpMap: rattanPBR.bumpMap, bumpScale: 0.055, roughness: 0.65,
    })
  );
  cordMesh.castShadow = true;
  beadGroup.add(cordMesh);

  const beadColors = [0xc95230, 0xf8f0e2, 0xdda942];
  const beads = times(15, (i) => {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 22, 22),
      new THREE.MeshPhysicalMaterial({
        color: beadColors[i % 3], roughness: 0.14, clearcoat: 0.95, metalness: i % 3 === 2 ? 0.72 : 0.04,
      })
    );
    bead.position.copy(cordCurve.getPoint(i / 15));
    bead.castShadow = true;
    return bead;
  });
  beadGroup.add(...beads);
  registerPart(4, labels["4"], beadGroup, new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(0, 1.15, 0), 1.85);
}
