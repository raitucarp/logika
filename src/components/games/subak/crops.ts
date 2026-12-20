import * as THREE from "three";
import { times } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { CropKind } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Low-poly crops with distinct silhouettes (tufts, stalks, mounds, bushes,
 * split gate), sharing geometry and materials within one level.
 */
export function createCropFactory(palette: GamePalette) {
  const { sage, gold, soga, inkSoft } = palette;
  const geometry = {
    tuft: new THREE.ConeGeometry(0.06, 0.34, 5),
    stalk: new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6),
    tassel: new THREE.ConeGeometry(0.07, 0.2, 6),
    mound: new THREE.IcosahedronGeometry(0.12, 0),
    bush: new THREE.IcosahedronGeometry(0.17, 0),
    chili: new THREE.ConeGeometry(0.035, 0.14, 5),
    pier: new THREE.BoxGeometry(0.17, 0.42, 0.34),
    crown: new THREE.ConeGeometry(0.13, 0.22, 4),
  };
  const material = {
    rice: makeRisoMaterial({ color: "#c9a640", halftone: 0.35 }),
    leaf: makeRisoMaterial({ color: sage, halftone: 0.4 }),
    dark: makeRisoMaterial({ color: "#3d6447", halftone: 0.45 }),
    corn: makeRisoMaterial({ color: gold, halftone: 0.35 }),
    red: makeRisoMaterial({ color: soga, halftone: 0.3 }),
    stone: makeRisoMaterial({ color: "#c98a5e", halftone: 0.4 }),
    roof: makeRisoMaterial({ color: inkSoft, halftone: 0.45 }),
  };
  const piece = (
    otherGeometry: THREE.BufferGeometry,
    otherMaterial: THREE.Material,
    x: number,
    y: number,
    z: number
  ) => {
    const mesh = new THREE.Mesh(otherGeometry, otherMaterial);
    mesh.position.set(x, y, z);
    return mesh;
  };

  const build = (kind: CropKind) => {
    const whenPadi = () => {
      const createTuft = (index: number) => {
        const angle = (index / 5) * Math.PI * 2;
        const tuft = piece(
          geometry.tuft,
          index % 2 ? material.rice : material.leaf,
          Math.cos(angle) * 0.22,
          0.17,
          Math.sin(angle) * 0.22
        );
        tuft.rotation.set(Math.sin(angle) * 0.25, 0, -Math.cos(angle) * 0.25);
        return tuft;
      };
      return times(5, createTuft);
    };
    const whenJagung = () => [
      piece(geometry.stalk, material.leaf, -0.12, 0.25, 0.06),
      piece(geometry.tassel, material.corn, -0.12, 0.56, 0.06),
      piece(geometry.stalk, material.leaf, 0.13, 0.25, -0.08),
      piece(geometry.tassel, material.corn, 0.13, 0.56, -0.08),
    ];
    const whenKacang = () => [
      piece(geometry.mound, material.dark, -0.15, 0.08, 0.1),
      piece(geometry.mound, material.leaf, 0.14, 0.08, 0.12),
      piece(geometry.mound, material.dark, 0, 0.09, -0.15),
    ];
    const whenCabai = () => {
      const createChili = (index: number) => {
        const angle = (index / 3) * Math.PI * 2 + 0.4;
        const chili = piece(geometry.chili, material.red, Math.cos(angle) * 0.16, 0.13, Math.sin(angle) * 0.16);
        chili.rotation.x = Math.PI;
        return chili;
      };
      return [piece(geometry.bush, material.leaf, 0, 0.16, 0), ...times(3, createChili)];
    };
    const whenPura = () => [
      piece(geometry.pier, material.stone, -0.17, 0.21, 0),
      piece(geometry.crown, material.roof, -0.17, 0.53, 0),
      piece(geometry.pier, material.stone, 0.17, 0.21, 0),
      piece(geometry.crown, material.roof, 0.17, 0.53, 0),
    ];
    return match(kind)
      .with("padi", whenPadi)
      .with("jagung", whenJagung)
      .with("kacang", whenKacang)
      .with("cabai", whenCabai)
      .with("pura", whenPura)
      .exhaustive();
  };

  return (kind: CropKind) => {
    const group = new THREE.Group();
    addAll(group, ...build(kind));
    group.rotation.y = kind === "pura" ? -Math.PI / 4 : 0;
    return shadowed(group);
  };
}
