import * as THREE from "three";
import { times } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial } from "./shaders/riso-material";
import { shadowed } from "./meshes";
import { addAll } from "@/lib/three-add";

/**
 * Nusantara items used as set elements across the games. Every kind has a
 * distinct silhouette *and* colour so players can tell them apart at a glance
 * (and colour-blind players can rely on shape).
 */
export const TOKEN_KINDS = [
  "pala",
  "cengkih",
  "kayumanis",
  "lada",
  "bunga-lawang",
  "kunyit",
  "belimbing",
  "manggis",
  "rambutan",
  "mangga",
] as const;

export type TokenKind = (typeof TOKEN_KINDS)[number];

const mat = (color: string, roughness = 0.7) => makeRisoMaterial({ color, roughness, halftone: 0.3 });

function starGeometry(points: number, outer: number, inner: number, depth: number) {
  const shape = new THREE.Shape();
  times(points * 2, (i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  });
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
  geo.center();
  return geo;
}

const meshOf = (geo: THREE.BufferGeometry, color: string, y: number) => {
  const mesh = new THREE.Mesh(geo, mat(color));
  mesh.position.y = y;
  return mesh;
};

function buildToken(kind: TokenKind): THREE.Object3D[] {
  return match(kind)
    .with("pala", () => [meshOf(new THREE.SphereGeometry(0.2, 18, 14), "#8a5a36", 0.2)])
    .with("cengkih", () => [
      meshOf(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 8), "#5b3524", 0.17),
      meshOf(new THREE.SphereGeometry(0.09, 10, 8), "#7a4630", 0.38),
    ])
    .with("kayumanis", () => {
      const roll = meshOf(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 12, 1, true), "#a0613a", 0.1);
      roll.rotation.z = Math.PI / 2;
      roll.material.side = THREE.DoubleSide;
      return [roll];
    })
    .with("lada", () =>
      times(4, (i) => {
        const berry = meshOf(new THREE.SphereGeometry(0.08, 10, 8), "#2d2a26", i === 3 ? 0.21 : 0.09);
        if (i < 3) berry.position.set(Math.cos(i * 2.1) * 0.1, berry.position.y, Math.sin(i * 2.1) * 0.1);
        return berry;
      })
    )
    .with("bunga-lawang", () => {
      const star = meshOf(starGeometry(8, 0.24, 0.1, 0.06), "#6b3a26", 0.06);
      star.rotation.x = -Math.PI / 2;
      return [star];
    })
    .with("kunyit", () => {
      const root = meshOf(new THREE.CapsuleGeometry(0.07, 0.3, 6, 10), "#e09a2b", 0.09);
      root.rotation.z = Math.PI / 2.4;
      return [root];
    })
    .with("belimbing", () => {
      const star = meshOf(starGeometry(5, 0.26, 0.13, 0.16), "#e8c43a", 0.26);
      star.rotation.y = Math.PI / 5;
      return [star];
    })
    .with("manggis", () => [
      meshOf(new THREE.SphereGeometry(0.21, 18, 14), "#5a2a4a", 0.21),
      meshOf(new THREE.ConeGeometry(0.1, 0.08, 6), "#4a7c59", 0.43),
    ])
    .with("rambutan", () => [meshOf(new THREE.IcosahedronGeometry(0.21, 1), "#c43a32", 0.21)])
    .with("mangga", () => {
      const fruit = meshOf(new THREE.SphereGeometry(0.2, 18, 14), "#e0a63a", 0.2);
      fruit.scale.set(1, 0.85, 1.35);
      return [fruit];
    })
    .exhaustive();
}

/** A single item token, origin at its base, ready to place on a tile. */
export function makeToken(kind: TokenKind) {
  const group = new THREE.Group();
  addAll(group, ...buildToken(kind));
  group.userData.kind = kind;
  return shadowed(group);
}

/** Simple stylised figure (body, head, conical hat) for player avatars. */
export function makeFigure(body: string, hat: string, skin = "#c99a74") {
  const group = new THREE.Group();
  const torso = meshOf(new THREE.CapsuleGeometry(0.2, 0.36, 6, 12), body, 0.42);
  const head = meshOf(new THREE.SphereGeometry(0.16, 16, 12), skin, 0.9);
  const caping = meshOf(new THREE.ConeGeometry(0.34, 0.18, 18), hat, 1.08);
  group.add(torso, head, caping);
  return shadowed(group);
}
