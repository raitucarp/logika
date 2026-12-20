import * as THREE from "three";
import { createScallopedPadGeometry } from "./sculpt-lotus";
import { grainOf } from "./surface-textures";
import type { PartRegistrar, SharedSurfacePack } from "./types";

interface BuildScallopedTierInput {
  radius: number;
  column: number;
  step: number;
  label: string;
  y: number;
  position: THREE.Vector3;
}

export interface ScallopedTierBuilderContext {
  teakSurface: SharedSurfacePack["teakPBR"];
  leafOuterSurface: SharedSurfacePack["leafOuterPBR"];
  registerPart: PartRegistrar;
}

export const createScallopedTierBuilder = ({
  teakSurface,
  leafOuterSurface,
  registerPart,
}: ScallopedTierBuilderContext) => {
  const buildScallopedTier = ({ radius, column, step, label, y, position }: BuildScallopedTierInput, index: number) => {
    const group = new THREE.Group();
    const rock = new THREE.Mesh(
      createScallopedPadGeometry(radius, 5 + index, 0.24),
      new THREE.MeshStandardMaterial({
        ...grainOf(teakSurface),
        bumpScale: 0.05,
        color: 0x9aa896,
        roughness: 0.78,
      })
    );
    rock.castShadow = rock.receiveShadow = true;
    group.add(rock);

    const moss = new THREE.Mesh(
      createScallopedPadGeometry(radius * 0.9, 5 + index, 0.08),
      new THREE.MeshStandardMaterial({
        ...grainOf(leafOuterSurface),
        bumpScale: 0.04,
        color: column,
        roughness: 0.82,
      })
    );
    moss.position.y = 0.22;
    moss.receiveShadow = true;
    group.add(moss);

    const isTopTier = index === 2;
    if (index === 0 || isTopTier) {
      const pav = new THREE.Group();
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(isTopTier ? 0.42 : 0.34, 0.36, 4),
        new THREE.MeshStandardMaterial({ ...grainOf(teakSurface), bumpScale: 0.03, roughness: 0.55 })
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
      if (isTopTier) pav.position.set(0, 0.26, 0);
      else pav.position.set(-0.95, 0.26, 0.42);
      group.add(pav);
    }

    registerPart(step, label, group, new THREE.Vector3(0, y, 0), position, radius * 0.95);
  };

  return { buildScallopedTier };
};
