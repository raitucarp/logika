import * as THREE from "three";
import type { SurfaceTextureSet } from "./types";

/** Colours shared by the coordinate-bridge pieces: first coordinates warm, second coordinates cool. */
export const FIRST_COLORS = [0xe8673f, 0xe0a930];

export const SECOND_COLORS = [0x14a39a, 0x2f8fc0, 0x5ec9b4];

export const woodMaterial = ({ map, bumpMap, roughnessMap }: SurfaceTextureSet, color = 0xffffff) =>
  new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.04,
    roughnessMap,
    roughness: 0.6,
    color,
  });

export const ceramicMaterial = ({ map, bumpMap, roughnessMap }: SurfaceTextureSet) =>
  new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.02,
    roughnessMap,
    roughness: 0.2,
    clearcoat: 0.9,
  });

export const glazeMaterial = (color: number) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, clearcoat: 1.0, metalness: 0.05 });

export const brassMaterial = () =>
  new THREE.MeshStandardMaterial({ color: 0xe2b652, roughness: 0.24, metalness: 0.82 });
