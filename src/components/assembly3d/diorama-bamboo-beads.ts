import * as THREE from "three";
import { times } from "lodash-es";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import { createScallopedTierBuilder } from "./bamboo-beads-tier";

export function buildBambooBeadsDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const {
    teakPBR: teakSurface,
    rattanPBR: rattanSurface,
    jadeWaterPBR: jadeWaterSurface,
    leafOuterPBR: leafOuterSurface,
  } = surface;
  const labels = assembly3dCopy.parts["bamboo-beads"];

  const plinthWater = new THREE.Mesh(
    new THREE.BoxGeometry(4.3, 0.36, 4.3),
    new THREE.MeshPhysicalMaterial({
      ...grainOf(jadeWaterSurface),
      bumpScale: 0.03,
      roughness: 0.12,
      transmission: 0.42,
      clearcoat: 1.0,
    })
  );
  plinthWater.position.y = -0.76;
  plinthWater.receiveShadow = true;
  root.add(plinthWater);

  const tierSpecifications = [
    {
      step: 1,
      label: labels["1"],
      radius: 1.65,
      y: -0.48,
      position: new THREE.Vector3(-0.6, 0.25, 0.3),
      column: 0x5c8964,
    },
    {
      step: 2,
      label: labels["2"],
      radius: 1.2,
      y: -0.08,
      position: new THREE.Vector3(0.7, 0.78, -0.2),
      column: 0x6f9b60,
    },
    {
      step: 3,
      label: labels["3"],
      radius: 0.8,
      y: 0.32,
      position: new THREE.Vector3(-0.35, 1.28, -0.35),
      column: 0x84ad5c,
    },
  ];
  const { buildScallopedTier } = createScallopedTierBuilder({ teakSurface, leafOuterSurface, registerPart });

  tierSpecifications.forEach(buildScallopedTier);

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
      ...grainOf(rattanSurface),
      bumpScale: 0.055,
      roughness: 0.65,
    })
  );
  cordMesh.castShadow = true;
  beadGroup.add(cordMesh);

  const beadColors = [0xc95230, 0xf8f0e2, 0xdda942];
  const createBead = (index: number) => {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 22, 22),
      new THREE.MeshPhysicalMaterial({
        color: beadColors[index % 3],
        roughness: 0.14,
        clearcoat: 0.95,
        metalness: index % 3 === 2 ? 0.72 : 0.04,
      })
    );
    bead.position.copy(cordCurve.getPoint(index / 15));
    bead.castShadow = true;
    return bead;
  };
  const beads = times(15, createBead);
  beadGroup.add(...beads);
  registerPart(4, labels["4"], beadGroup, new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(0, 1.15, 0), 1.85);
}
