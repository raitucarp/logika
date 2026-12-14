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
  const geo = {
    tuft: new THREE.ConeGeometry(0.06, 0.34, 5),
    stalk: new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6),
    tassel: new THREE.ConeGeometry(0.07, 0.2, 6),
    mound: new THREE.IcosahedronGeometry(0.12, 0),
    bush: new THREE.IcosahedronGeometry(0.17, 0),
    chili: new THREE.ConeGeometry(0.035, 0.14, 5),
    pier: new THREE.BoxGeometry(0.17, 0.42, 0.34),
    crown: new THREE.ConeGeometry(0.13, 0.22, 4),
  };
  const mat = {
    rice: makeRisoMaterial({ color: "#c9a640", halftone: 0.35 }),
    leaf: makeRisoMaterial({ color: palette.sage, halftone: 0.4 }),
    dark: makeRisoMaterial({ color: "#3d6447", halftone: 0.45 }),
    corn: makeRisoMaterial({ color: palette.gold, halftone: 0.35 }),
    red: makeRisoMaterial({ color: palette.soga, halftone: 0.3 }),
    stone: makeRisoMaterial({ color: "#c98a5e", halftone: 0.4 }),
    roof: makeRisoMaterial({ color: palette.inkSoft, halftone: 0.45 }),
  };
  const piece = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    return mesh;
  };

  const build = (kind: CropKind) =>
    match(kind)
      .with("padi", () =>
        times(5, (i) => {
          const a = (i / 5) * Math.PI * 2;
          const tuft = piece(geo.tuft, i % 2 ? mat.rice : mat.leaf, Math.cos(a) * 0.22, 0.17, Math.sin(a) * 0.22);
          tuft.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
          return tuft;
        })
      )
      .with("jagung", () => [
        piece(geo.stalk, mat.leaf, -0.12, 0.25, 0.06),
        piece(geo.tassel, mat.corn, -0.12, 0.56, 0.06),
        piece(geo.stalk, mat.leaf, 0.13, 0.25, -0.08),
        piece(geo.tassel, mat.corn, 0.13, 0.56, -0.08),
      ])
      .with("kacang", () => [
        piece(geo.mound, mat.dark, -0.15, 0.08, 0.1),
        piece(geo.mound, mat.leaf, 0.14, 0.08, 0.12),
        piece(geo.mound, mat.dark, 0, 0.09, -0.15),
      ])
      .with("cabai", () => [
        piece(geo.bush, mat.leaf, 0, 0.16, 0),
        ...times(3, (i) => {
          const a = (i / 3) * Math.PI * 2 + 0.4;
          const chili = piece(geo.chili, mat.red, Math.cos(a) * 0.16, 0.13, Math.sin(a) * 0.16);
          chili.rotation.x = Math.PI;
          return chili;
        }),
      ])
      .with("pura", () => [
        piece(geo.pier, mat.stone, -0.17, 0.21, 0),
        piece(geo.crown, mat.roof, -0.17, 0.53, 0),
        piece(geo.pier, mat.stone, 0.17, 0.21, 0),
        piece(geo.crown, mat.roof, 0.17, 0.53, 0),
      ])
      .exhaustive();

  return (kind: CropKind) => {
    const group = new THREE.Group();
    addAll(group, ...build(kind));
    group.rotation.y = kind === "pura" ? -Math.PI / 4 : 0;
    return shadowed(group);
  };
}
